import asyncio
import json
import time
from datetime import UTC, datetime
from decimal import ROUND_CEILING, Decimal

from .i18n import tr
from . import contract, memory
from .discovery import discover, exact, fixtures, query_key, query_text, run_queries
from .domain import (READING_FIELDS, Paper, PlannerQuery, StateDraft, TopicDraft)
from .matrix import build as build_matrix
from .planner import plan_run, rank, tokens as plan_tokens
from .research import abstract_card, compare, investigate, reserve, triage
from .storage import (Checkpointer, current_questions, depth_rank, dump,
                      new_id, now_iso, paper_key, pick_best, question_key,
                      reading_level)
from .tools import Auth, Gateway, Limit, Model, ToolError


class Busy(Exception):
    pass


class Application:
    def __init__(self, store):
        self.store = store
        self.tasks = {}
        self.stops = {}
        self.reconciled = store.reconcile()

    def start(self, topic_id, mode, target=None, revision=None, use_fixture=None):
        if revision is None:
            revision, topic = self.store.topic(topic_id)
        else:
            topic = self.store.revision(topic_id, revision)
        warnings = contract.soft_conflicts(topic)
        active = self.store.rows("SELECT id,topic,mode,revision FROM runs WHERE status='running'")
        if active:
            if active[0]["mode"] == "topic_qa":
                raise Busy(tr("课题问答进行中"))
            if active[0]["mode"] == "document_analysis":
                raise Busy(tr("笔记分析进行中"))
            if active[0]["topic"] != topic_id:
                raise Busy(tr("另一个课题正在运行，请稍后重试"))
            if mode != "retry" and active[0]["mode"] == mode and active[0]["revision"] == revision:
                return active[0]["id"]
            raise Busy(tr("已有调查进行中，请等待完成或停止后再试"))
        model = Model.from_store(self.store)
        run = new_id()
        self.store.execute(
            "INSERT INTO runs(id,topic,revision,mode,status,started) VALUES(?,?,?,?,?,?)",
            (run, topic_id, revision, mode, "running", now_iso()))
        if warnings:
            self.store.event(run, "contract_warning", warnings=warnings)
        self.tasks[run] = asyncio.create_task(self.run(run, topic_id, revision, topic, mode,
                                                      target, model,
                                                      use_fixture=use_fixture))
        self.tasks[run].add_done_callback(lambda _: self.tasks.pop(run, None))
        return run

    def stop(self, run):
        self.store.execute("UPDATE runs SET cancel=1 WHERE id=? AND status='running'", (run,))
        task = self.tasks.get(run)
        if task and not task.done() and run not in self.stops:
            self.stops[run] = time.monotonic()
            self.store.event(run, "cancel_requested")
            # Schedule cancellation after a just-created task has entered its cleanup scope.
            asyncio.get_running_loop().call_soon(task.cancel)

    async def draft(self, intent, budget, background=""):
        from .domain import Topic
        model = Model.from_store(self.store)
        draft_id = new_id()
        # A draft is its own attributable run (mode='draft'). Status must not be
        # 'running': the runs table holds a unique partial index on status='running'
        # for the single active investigation. 'draft' keeps its ledger queryable
        # without colliding with that constraint.
        self.store.execute(
            "INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
            (draft_id, None, None, "draft", "draft"))
        limits = Topic.model_construct(max_seconds=40, max_http=0, max_requests=2, max_cost=budget)
        gateway = Gateway(self.store, draft_id, limits, model)
        status = "error"
        try:
            result = await gateway.ask("topic_draft", "Draft research questions and arXiv queries. "
            "Assign distinct rq_id values such as rq1 and use those IDs in query rq_ids. "
            "Give English search phrases in term_groups (AND between groups, OR within). "
            "Both term_groups and central_terms allow only ASCII letters, digits, spaces and "
            "hyphens, starting with a letter or digit. If the user's input mentions a "
            "metric containing punctuation, preserve it in question text and spell it out "
            "in search fields. Do not introduce an unrequested metric or research constraint. "
            "Use at most 3 questions and 3 queries. Each query has 1–3 groups, each with "
            "at most 4 phrases. Keep requirements and priority to at most 4 entries per RQ. "
            "Use one RQ for one research goal; split only when the user asks distinct questions. "
            "Requirements are hard gates. Include only conditions the user explicitly makes "
            "mandatory, with each condition stated once. Treat 'prefer' and requests for "
            "explanatory detail as priority, never as requirements. In exploratory mode "
            "leave requirements empty unless the user states a hard gate. Describe "
            "substantively related adjacent work in relevance_criteria. Move tentative "
            "preferences to pending_confirmations. Also return scope_contracts: one entry per "
            "RQ with rq_id, a narrow central_concept (the one capability that distinguishes a "
            "core paper from adjacent work), allowed_adjacent families, excluded_families, and "
            "central_rules naming the decisive requirement IDs for that RQ (for example R1.2). "
            "Use only bare IDs of existing requirements. If requirements is empty, central_rules "
            "must be empty. When there are no hard requirements use exploratory mode. "
            "Keep central_concept short and consistent with relevance_criteria and requirements. "
            "Use exclusions only for explicit exclusions that apply to the entire topic. "
            "Also propose a short topic name (name); 1-4 arXiv category codes that best fit "
            "the field (suggested_categories, e.g. cs.AI, math.OC, q-fin.ST; leave empty if "
            "arXiv has no matching category); and a lookback window in days from 1 to 30 suited "
            "to how fast the field moves (suggested_lookback_days). These are suggestions the "
            "user must confirm. Do not set budget, run frequency, category authorization, or any "
            "other authority setting.",
            {"intent": intent, "background": background}, TopicDraft)
            status = "completed"
            return result, {"draft_id": draft_id, "cost": str(gateway.cost),
                            "requests": gateway.requests,
                            "warnings": contract.soft_conflicts(result)}
        finally:
            self.store.execute(
                "UPDATE runs SET status=?, ended=CURRENT_TIMESTAMP WHERE id=?",
                (status, draft_id))

    async def run(self, run, topic_id, revision, topic, mode, target, model,
                  abstract_only=False, use_fixture=None):
        # Protect the whole lifecycle, including setup before the main loop's
        # own cleanup scope. A failed estimate must not occupy the single slot.
        try:
            await self._run(run, topic_id, revision, topic, mode, target, model,
                            abstract_only=abstract_only, use_fixture=use_fixture)
        except asyncio.CancelledError:
            self._settle_unexpected_exit(run, "cancelled", "CancelledError")
        except Exception as exc:
            self._settle_unexpected_exit(run, "error", type(exc).__name__)

    def _settle_unexpected_exit(self, run, status, reason):
        self.stops.pop(run, None)
        rows = self.store.rows("SELECT status,cancel FROM runs WHERE id=?", (run,))
        if not rows or rows[0]["status"] != "running":
            return
        if rows[0]["cancel"]:
            status = "cancelled"
        self.store.defer_active(run)
        self.store.backlog_release(run)
        self.store.release_tasks(run)
        if status == "error":
            self.store.event(run, "run_error", reason=reason)
        self.store.event(run, "run_terminated", reason=status, detail=reason)
        self.store.execute("UPDATE runs SET status=?,ended=? WHERE id=? AND status='running'",
                           (status, now_iso(), run))

    async def _run(self, run, topic_id, revision, topic, mode, target, model,
                   abstract_only=False, use_fixture=None):
        store = self.store
        gateway = Gateway(store, run, topic, model)
        gateway.use_fixture = ((mode == "fixture") if use_fixture is None
                               else use_fixture)
        if mode == "live":
            gateway.final_reserve = 3
        fixed_source = fixtures if gateway.use_fixture else exact
        start = datetime.now(UTC)
        status = "completed"
        version_results = {}
        sources = {}
        questions_map = current_questions(topic)
        survey_key = question_key(questions_map)
        scope_key = contract.scope_key(topic)
        scope_contracts = [item.model_dump() for item in topic.scope_contracts]
        cycle = None
        if mode == "live":
            cycle = store.open_cycle(topic_id, survey_key, topic.cycle_cost)
            store.attach_cycle(run, cycle["id"])
            gateway.cycle = cycle["id"]
        flags = {"screened": 0, "capacity": False, "limited": None, "terminated": False}
        units = {"triage": None, "deep": None,
                 "search": str(model.price(12_000, 2_000))}
        if mode == "live":
            units.update(estimate(store, topic_id, survey_key, topic)["unit"])
        task_read, task_verify, task_expand = {}, [], []

        def save(paper, state, details):
            version_results[paper.version] = state
            return store.item(run, paper.version, state, {
                "paper": paper.model_dump(), "questions": questions_map, **details,
                "scope_key": scope_key, "scope_contracts": scope_contracts,
                "discovery_sources": sources.get(paper.version, []),
            })

        def queue_done(paper):
            if mode == "live":
                store.backlog_settle(topic_id, survey_key, paper.version, "done", "verified")
                task_id = task_read.get(paper.version)
                if task_id:
                    store.update_task(task_id, state="done")
            elif mode == "retry":
                # A successful manual retry resolves the matching waiting entry.
                # Do not overwrite a newer version, an active claim or exclusion.
                store.execute("UPDATE backlog SET state='done', reason='verified by retry', "
                              "next_attempt=NULL, claimed=NULL, last_touched=? "
                              "WHERE topic=? AND question_key=? AND version=? "
                              "AND state IN ('new','queued','aged')",
                              (now_iso(), topic_id, survey_key, paper.version))

        def queue_retry(paper, reason, error=False):
            if mode == "live":
                if error:
                    store.backlog_retry(topic_id, survey_key, paper.version, reason,
                                        count_attempt=True)
                else:
                    store.backlog_retry(topic_id, survey_key, paper.version, reason)

        def reserve_gap(requests, seconds, http=0):
            """Why `reserve` would refuse; None when the batch fits."""
            if gateway.request_room() < requests:
                return "requests"
            if gateway.remaining() < seconds:
                return "deadline"
            if gateway.http_count + http > topic.max_http:
                return "http"
            if not gateway.can_reserve(requests):
                if gateway.cycle and gateway.cycle_budget is not None:
                    unit = model.price(12_000, 2_000)
                    if (store.cycle_spend(gateway.cycle) + requests * unit
                            > gateway.cycle_budget):
                        return "cycle"
                return "cost"
            return None

        def terminate(reason, detail=None):
            if flags["terminated"]:
                return
            flags["terminated"] = True
            data = {"reason": reason}
            if detail:
                data["detail"] = detail
            if mode == "live":
                counts = store.backlog_counts(topic_id, survey_key)
                spent = store.cycle_spend(cycle["id"]) if cycle else None
                data.update({"backlog": counts,
                             "eligible": counts.get("new", 0) + counts.get("queued", 0),
                             "screened": flags["screened"],
                             "tasks": {row["state"]: row["n"] for row in store.rows(
                                 "SELECT state,COUNT(*) AS n FROM tasks WHERE topic=? "
                                 "AND question_key=? GROUP BY state",
                                 (topic_id, survey_key))},
                             "cycle": ({"id": cycle["id"], "budget": cycle.get("budget"),
                                        "spent": str(spent)} if cycle else None)})
                if reason in {"drained", "gap_resolved"}:
                    store.close_cycle(cycle["id"], "closed")
                elif reason == "budget" and detail == "cycle":
                    store.close_cycle(cycle["id"], "exhausted")
            gateway.event("run_terminated", **data)

        def mark_active(paper, origin):
            # Durable in-flight marker: a crash before the terminal save leaves
            # this item recoverable instead of silently lost.
            store.item(run, paper.version, "active", {
                "paper": paper.model_dump(), "questions": questions_map, "origin": origin,
                "discovery_sources": sources.get(paper.version, []),
                "reason": "Processing not completed",
            })

        async def process(paper, initial, deep, snapshot, seed=False):
            try:
                prior_facts, checkpointer = None, None
                if mode == "live" and not seed:
                    prior_facts = store.prior_facts(topic_id, survey_key, paper.version,
                                                    exclude_run=run,
                                                    questions=questions_map,
                                                    scope_key=scope_key)
                    checkpointer = Checkpointer(
                        store, topic_id, survey_key,
                        gateway.model.name if gateway.model else model.name)
                result, repair_used = await investigate(
                    gateway, paper, initial, deep, checkpoints=checkpointer,
                    prior_facts=prior_facts)
                if not seed and not abstract_only:
                    result["comparison"] = await compare(gateway, paper, result, snapshot, repair_used)
                reading = result.get("reading") or {}
                if reading:
                    gateway.event("reading_card", version=paper.version,
                                  level=reading.get("level"),
                                  verified=reading.get("verified"),
                                  degraded=bool(deep and reading.get("level") == "abstract"),
                                  missing=reading.get("missing", []),
                                  fields={key: value.get("status")
                                          for key, value in (reading.get("fields") or {}).items()})
                if save(paper, "verified", {**result, "origin": "seed" if seed else mode}):
                    queue_done(paper)
                return result
            except Auth:
                raise
            except Limit as exc:
                flags["limited"] = gateway.limit_reason or "limit"
                if save(paper, "deferred", {"reason": str(exc)}):
                    queue_retry(paper, "limit")
            except ToolError as exc:
                if save(paper, "error", {"reason": str(exc)}):
                    queue_retry(paper, "error", error=True)

        async def screen(paper):
            try:
                gateway.event("screen_candidate", version=paper.version,
                              sources=sources.get(paper.version, []))
                return await triage(gateway, paper)
            except Auth:
                raise
            except Limit as exc:
                flags["limited"] = gateway.limit_reason or "limit"
                if save(paper, "deferred", {"reason": str(exc)}):
                    queue_retry(paper, "limit")
            except ToolError as exc:
                if save(paper, "error", {"reason": str(exc)}):
                    queue_retry(paper, "error", error=True)

        try:
            gateway.event("run_started", mode=mode, revision=revision, model=model.name,
                          scope=scope_key,
                          input_rate=str(model.input_rate), output_rate=str(model.output_rate))
            available = {f["version"] for f in store.history(topic_id, topic)}
            seed_ids = list(dict.fromkeys(s for s in topic.seeds if s not in available))
            if mode != "retry" and seed_ids and reserve(gateway, 9, 60, 3):
                try:
                    seeds = await fixed_source(gateway, seed_ids)
                except ToolError:
                    gateway.event("seed_source_unavailable")
                    seeds = []
                for paper in seeds:
                    if not reserve(gateway, 9, 55, 2):
                        break
                    mark_active(paper, "seed")
                    initial = await screen(paper)
                    if initial:
                        await process(paper, initial, True, [], seed=True)
            elif mode != "retry" and seed_ids:
                gateway.event("seeds_deferred", versions=seed_ids,
                              reason="Reserved resources for candidate investigation")
            snapshot = store.history(topic_id, topic)
            store.execute("UPDATE runs SET snapshot=? WHERE id=?", (dump(snapshot), run))
            gateway.event("snapshot", members=len(snapshot))
            coverage_gaps = {question.rq_id for question in topic.questions
                             if not any(question.rq_id in fact.get("rq_ids", [])
                                        for fact in snapshot)}
            final_stop = None
            executed = []
            seen_keys = {query_key(question) for question in topic.queries}
            base, expanded, pending_papers = {}, {}, {}
            if mode == "live":
                for row in store.tasks(topic_id, survey_key, "pending", limit=20):
                    store.update_task(row["id"], state="active", run=run)
                    if row["kind"] == "read":
                        task_read.setdefault(row["target"], row["id"])
                    elif row["kind"] == "verify":
                        task_verify.append(row)
                    elif row["kind"] == "expand":
                        task_expand.append(row)
                    elif row["kind"] == "note":
                        store.add_note(topic_id, survey_key, row.get("rq_id"), "task",
                                       row["target"], run)
                        store.update_task(row["id"], state="done")
                if not task_verify:
                    for question in store.open_questions(topic_id, survey_key, limit=2):
                        identifier = store.add_task(topic_id, survey_key, "verify",
                                                    question["question"],
                                                    rq_id=question["rq_id"],
                                                    reason="open question", run=run)
                        store.update_task(identifier, state="active", run=run)
                        task_verify.append({"id": identifier, "kind": "verify",
                                            "target": question["question"],
                                            "rq_id": question["rq_id"]})
            checkpoints = []
            if mode == "live":
                async def start_planner(base_map, source_map, seen):
                    outcome = await plan_run(
                        gateway, store, run, topic, topic_id, survey_key, "start",
                        wave=1, units=units, base=base_map, sources=source_map,
                        coverage_gaps=coverage_gaps, seen_keys=seen, executed=executed)
                    if outcome.get("limit"):
                        flags["limited"] = flags["limited"] or outcome["limit"]
                    queries = outcome.get("queries") or []
                    executed.extend(query_text(query, topic.categories) for query in queries)
                    for query in queries:
                        seen_keys.add(query_key(query))
                    return queries

                base, expanded, checkpoints, sources = await discover(
                    gateway, revision, start, start_planner)
                for row in task_expand:
                    try:
                        query = PlannerQuery.model_validate(row.get("payload") or {})
                    except ValueError:
                        store.update_task(row["id"], state="dropped",
                                          reason="invalid query")
                        continue
                    additions_task, accepted = await run_queries(
                        gateway, revision, start, [query], sources, seen_keys)
                    if not accepted:
                        store.update_task(row["id"], state="dropped",
                                          reason="duplicate or denied")
                        continue
                    store.update_task(row["id"], state="done")
                    executed.append(query_text(query, topic.categories))
                    for version, paper_obj in additions_task.items():
                        if version not in base:
                            expanded[version] = paper_obj
                # Recover work deferred by earlier runs of the same survey
                # (identical question set), regardless of configuration revision.
                pending = store.rows("""
                    SELECT version,result,meta_key FROM (
                        SELECT i.version,i.status,i.result,m.question_key AS meta_key,
                        ROW_NUMBER() OVER (PARTITION BY i.version ORDER BY i.rowid DESC) AS seq
                        FROM items i JOIN runs r ON r.id=i.run
                        LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version
                        WHERE r.topic=? AND r.mode='live' AND r.id<>?
                          AND (m.question_key=? OR m.question_key IS NULL)
                    ) WHERE seq=1 AND status='deferred' ORDER BY version
                """, (topic_id, run, question_key(questions_map)))
                pending_papers = {}
                for row in pending:
                    prior = json.loads(row["result"])
                    if row["meta_key"] is None and prior.get("questions") != questions_map:
                        continue
                    version = row["version"]
                    pending_papers[version] = Paper.model_validate(prior["paper"])
                    if version not in sources:
                        sources[version] = prior.get("discovery_sources", [])
                candidates = {**pending_papers, **base, **expanded}
            else:
                versions = [target] if mode == "retry" else topic.fixture_versions
                papers = await fixed_source(gateway, versions)
                candidates = {p.version: p for p in papers}
            if not candidates:
                gateway.event("no_candidates")
            def reuse_candidate(paper):
                prior = store.rows("""
                    SELECT i.result,i.run,m.question_key AS meta_key,
                           i.rowid AS rowid,ir.level AS level FROM items i
                    JOIN runs r ON r.id=i.run
                    LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version
                    LEFT JOIN item_reading ir ON ir.run=i.run AND ir.version=i.version
                    WHERE i.version=? AND r.topic=? AND r.mode=?
                    AND i.status='verified' AND (m.question_key=? OR m.question_key IS NULL)
                    ORDER BY i.rowid DESC
                """, (paper.version, topic_id, mode, question_key(questions_map))) \
                    if mode != "retry" else []
                candidates = []
                for row in prior:
                    cached = json.loads(row["result"])
                    # Reuse only results from the same survey and the same model.
                    if row["meta_key"] is None and cached.get("questions") != questions_map:
                        continue
                    if cached.get("paper") != paper.model_dump():
                        continue
                    if cached.get("scope_key") != scope_key:
                        continue
                    started = store.rows("SELECT data FROM events WHERE run=? AND "
                                         "stage='run_started' ORDER BY id LIMIT 1",
                                         (row["run"],))
                    prior_model = json.loads(started[0]["data"]).get("model") if started else None
                    if prior_model == model.name:
                        candidates.append({"version": paper.version, "result": cached,
                                           "level": row["level"], "rowid": row["rowid"]})
                best = pick_best(candidates, key=lambda entry: entry["version"])
                return best[paper.version]["result"] if paper.version in best else None

            ranked, reused = [], []
            fresh = {}
            for paper in candidates.values():
                if paper.version in version_results:
                    continue
                reused_prior = reuse_candidate(paper)
                if reused_prior is not None:
                    reused.append((paper, reused_prior))
                    continue
                fresh[paper.version] = paper

            def emit_posture():
                gateway.event("run_posture", mode=mode, fresh=len(fresh),
                              reused=len(reused),
                              new_base=sum(1 for version in fresh if version in base),
                              new_expanded=sum(1 for version in fresh if version in expanded),
                              task_read=len(task_read), pending=len(pending_papers))

            if mode != "live":
                emit_posture()
            if mode == "live":
                papers_by_version = {**pending_papers, **base, **expanded}
                task_papers = {}
                for version in task_read:
                    if version in papers_by_version or version in fresh:
                        continue
                    prior = store.prior_result(topic_id, survey_key, paper_key(version),
                                               exclude_run=run, questions=questions_map,
                                               scope_key=scope_key)
                    if not prior or not isinstance(prior["result"].get("paper"), dict):
                        continue
                    try:
                        task_papers[version] = Paper.model_validate(
                            prior["result"]["paper"])
                    except ValueError:
                        continue
                papers_by_version.update(task_papers)
                fresh.update(task_papers)
                emit_posture()
                ingest = {}
                for index, version in enumerate(expanded):
                    if version in fresh:
                        ingest[version] = {"paper": fresh[version],
                                           "sources": sources.get(version, []),
                                           "origin": "expanded", "priority": index}
                for index, version in enumerate(base):
                    if version in fresh:
                        ingest[version] = {"paper": fresh[version],
                                           "sources": sources.get(version, []),
                                           "origin": "base", "priority": index}
                for version in pending_papers:
                    if version in fresh and version not in ingest:
                        ingest[version] = {"paper": fresh[version],
                                           "sources": sources.get(version, []),
                                           "origin": "pending", "priority": None}
                for version, paper_obj in task_papers.items():
                    ingest[version] = {"paper": paper_obj,
                                       "sources": sources.get(version, []),
                                       "origin": "pending", "priority": None}
                store.backlog_ingest(topic_id, survey_key, ingest, revive_done=True)
                store.backlog_sync_deferred(topic_id, survey_key, questions_map)
                seen_versions = set(base) | set(expanded)
                store.backlog_mark_pending(topic_id, survey_key, seen_versions)
                expanded_budget = 2
                claimed_rows = {}
                plan_state = {}
                all_expanded = set(expanded)

                async def run_wave(wave, fresh_wave):
                    nonlocal expanded_budget, plan_state
                    admitted_rows = store.backlog_admit(
                        topic_id, survey_key, topic.max_candidates, now=now_iso(),
                        run=run, expanded_slots=expanded_budget,
                        preferred=task_read, carry_before=start.isoformat())
                    order = []
                    for row in admitted_rows:
                        paper = (papers_by_version.get(row["version"])
                                 or fresh.get(row["version"]))
                        if paper is None:
                            try:
                                paper = Paper.model_validate(row["paper"])
                            except ValueError:
                                continue
                        if row.get("origin") == "expanded":
                            expanded_budget = max(0, expanded_budget - 1)
                        claimed_rows[paper.version] = row
                        order.append(paper)
                    wave_ranked = []
                    for paper in order:
                        if not reserve(gateway, 4, 15):
                            flags["capacity"] = True
                            reason = reserve_gap(4, 15)
                            if reason:
                                flags["limited"] = flags["limited"] or reason
                            if save(paper, "deferred",
                                    {"reason": "Initial screening capacity"}):
                                queue_retry(paper, "capacity")
                            continue
                        mark_active(paper, mode)
                        initial = await screen(paper)
                        if initial:
                            flags["screened"] += 1
                            wave_ranked.append((paper, initial))
                    admitted_versions = {paper.version for paper in order}
                    leftover = [paper for version, paper in fresh_wave.items()
                                if version not in admitted_versions]
                    if leftover:
                        flags["capacity"] = True
                    for paper in leftover:
                        if save(paper, "deferred",
                                {"reason": "Initial screening capacity"}):
                            queue_retry(paper, "capacity")
                    ordered = []
                    if wave == 1 and not abstract_only:
                        outcome = await plan_run(
                            gateway, store, run, topic, topic_id, survey_key,
                            "after_screen", wave=wave, units=units,
                            ranked=wave_ranked, claimed=claimed_rows, sources=sources,
                            coverage_gaps=coverage_gaps, seen_keys=seen_keys,
                            executed=executed)
                        if outcome.get("limit"):
                            flags["limited"] = flags["limited"] or outcome["limit"]
                        if outcome.get("plan"):
                            plan_state = outcome["plan"]
                        ordered = outcome.get("ranked") or []
                    task_probes = [row["target"] for row in task_verify]
                    if task_probes:
                        plan_state = dict(plan_state or {})
                        plan_state["probes"] = list(dict.fromkeys(
                            (plan_state.get("probes") or []) + task_probes))
                    if not ordered:
                        ordered, _entries = rank(
                            wave_ranked, plan_state or {}, units,
                            claimed=claimed_rows, sources=sources,
                            coverage_gaps=coverage_gaps,
                            yields={row["query"]: row for row in
                                    store.query_yields(topic_id, survey_key, 50)},
                            questions=topic.questions)
                    deep_results, deep_used = [], 0
                    for paper, initial in ordered:
                        if not reserve(gateway, 1, 2):
                            flags["capacity"] = True
                            reason = reserve_gap(1, 2)
                            if reason:
                                flags["limited"] = flags["limited"] or reason
                            reading = abstract_card(initial.proposal)
                            details = {"reason": "Verification capacity"}
                            if any(field["text"] for field in reading["fields"].values()):
                                details["reading"] = reading
                                gateway.event("reading_card", version=paper.version,
                                              level="abstract", verified=False,
                                              degraded=bool(initial.depth_needed),
                                              deferred=True, missing=reading["missing"],
                                              fields={key: value["status"] for key, value
                                                      in reading["fields"].items()})
                            if save(paper, "deferred", details):
                                queue_retry(paper, "capacity")
                            continue
                        deep = (not abstract_only
                                and initial.signal != "clear_negative"
                                and initial.depth_needed
                                and deep_used < topic.max_deep
                                and reserve(gateway, 2, 12, 1))
                        if (deep and not (initial.proposal.search or "").strip()
                                and (plan_state or {}).get("probes")):
                            gap_text = initial.proposal.gap or ""
                            probe = max(plan_state["probes"],
                                        key=lambda value: len(plan_tokens(gap_text)
                                                              & plan_tokens(value)))
                            initial = initial.model_copy(update={
                                "proposal": initial.proposal.model_copy(
                                    update={"search": probe})})
                            gateway.event("plan_probe", version=paper.version,
                                          probe=probe, wave=wave)
                        deep_used += int(deep)
                        if deep:
                            gateway.event("deep_read", version=paper.version, wave=wave)
                        outcome = await process(paper, initial, deep, snapshot)
                        if deep and outcome:
                            deep_results.append((paper, outcome))
                    if deep_results:
                        focused = {focus["rq_id"] for focus in
                                   (plan_state or {}).get("focuses", [])}
                        for paper, result in deep_results:
                            if not focused:
                                continue
                            verdicts = {match.get("id"): match.get("verdict")
                                        for match in result.get("relevance", [])}
                            resolved = all(verdicts.get(rq_id)
                                           in {"supported", "contradicted"}
                                           for rq_id in focused)
                            gateway.event("gap_status", version=paper.version,
                                          focus_rqs=sorted(focused),
                                          status="resolved" if resolved else "unknown")
                            if resolved:
                                for task_row in task_verify:
                                    if task_row.get("rq_id") in focused:
                                        store.update_task(task_row["id"], state="done")
                    return deep_results

                deep_results = await run_wave(1, fresh)
                if not abstract_only:
                    outcome = await plan_run(
                        gateway, store, run, topic, topic_id, survey_key, "after_deep",
                        wave=1, units=units, deep=deep_results, sources=sources,
                        coverage_gaps=coverage_gaps, seen_keys=seen_keys,
                        executed=executed)
                    if outcome.get("limit"):
                        flags["limited"] = flags["limited"] or outcome["limit"]
                    if outcome.get("plan"):
                        plan_state = outcome["plan"]
                    final_stop = (outcome.get("plan") or {}).get("stop")
                    wave_queries = outcome.get("queries") or []
                    executed_wave = False
                    if final_stop == "continue" and reserve(gateway, 4, 20, 2):
                        if wave_queries:
                            additions, _ = await run_queries(
                                gateway, revision, start, wave_queries, sources, seen_keys)
                            executed_wave = True
                            executed.extend(query_text(query, topic.categories)
                                            for query in wave_queries)
                            all_expanded.update(version for version in additions
                                                if version not in base)
                            fresh2 = {}
                            for paper in additions.values():
                                if paper.version in version_results:
                                    continue
                                reused_prior = reuse_candidate(paper)
                                if reused_prior is not None:
                                    reused.append((paper, reused_prior))
                                    continue
                                fresh2[paper.version] = paper
                            ingest2 = {}
                            for index, (version, paper) in enumerate(fresh2.items()):
                                ingest2[version] = {
                                    "paper": paper, "sources": sources.get(version, []),
                                    "origin": "expanded", "priority": index}
                            store.backlog_ingest(topic_id, survey_key, ingest2,
                                                 revive_done=True)
                            seen_versions |= set(additions)
                            store.backlog_mark_pending(topic_id, survey_key,
                                                       seen_versions)
                            papers_by_version.update(fresh2)
                            fresh.update(fresh2)
                            gateway.event("wave", wave=2, candidates=len(fresh2),
                                          queries=len(wave_queries),
                                          additions=len(additions))
                            await run_wave(2, fresh2)
                    if wave_queries and not executed_wave and final_stop == "continue":
                        for query in wave_queries:
                            store.add_task(topic_id, survey_key, "expand",
                                           query_text(query, topic.categories),
                                           payload=query.model_dump(),
                                           reason="unexecuted wave 2", run=run)
                gateway.event("discovery_totals", base=len(base),
                              expanded_unique=list(all_expanded))
            else:
                papers = list(fresh.values())
                order, leftover = (papers[:topic.max_candidates],
                                   papers[topic.max_candidates:])
                for paper in order:
                    if not reserve(gateway, 4, 15):
                        flags["capacity"] = True
                        reason = reserve_gap(4, 15)
                        if reason:
                            flags["limited"] = flags["limited"] or reason
                        if save(paper, "deferred",
                                {"reason": "Initial screening capacity"}):
                            queue_retry(paper, "capacity")
                        continue
                    mark_active(paper, mode)
                    initial = await screen(paper)
                    if initial:
                        flags["screened"] += 1
                        ranked.append((paper, initial))
                if leftover:
                    flags["capacity"] = True
                for paper in leftover:
                    if save(paper, "deferred",
                            {"reason": "Initial screening capacity"}):
                        queue_retry(paper, "capacity")
                ranked.sort(key=lambda pair: (
                    pair[1].signal == "clear_negative",
                    not pair[1].depth_needed, not pair[1].high_priority))
                deep_used = 0
                for paper, initial in ranked:
                    if not reserve(gateway, 1, 2):
                        flags["capacity"] = True
                        reason = reserve_gap(1, 2)
                        if reason:
                            flags["limited"] = flags["limited"] or reason
                        reading = abstract_card(initial.proposal)
                        details = {"reason": "Verification capacity"}
                        if any(field["text"] for field in reading["fields"].values()):
                            details["reading"] = reading
                            gateway.event("reading_card", version=paper.version,
                                          level="abstract", verified=False,
                                          degraded=bool(initial.depth_needed),
                                          deferred=True, missing=reading["missing"],
                                          fields={key: value["status"] for key, value
                                                  in reading["fields"].items()})
                        if save(paper, "deferred", details):
                            queue_retry(paper, "capacity")
                        continue
                    deep = (not abstract_only
                            and initial.signal != "clear_negative"
                            and initial.depth_needed
                            and deep_used < topic.max_deep
                            and reserve(gateway, 2, 12, 1))
                    deep_used += int(deep)
                    await process(paper, initial, deep, snapshot)
            for paper, cached in reused:
                if not abstract_only:
                    cached["comparison"] = await compare(gateway, paper, cached, snapshot, False)
                if save(paper, "verified", cached):
                    queue_done(paper)
                gateway.event("facts_reused", version=paper.version)
            matrix_data = None
            cancel = store.rows("SELECT cancel FROM runs WHERE id=?", (run,))
            if not (cancel and cancel[0]["cancel"]):
                try:
                    matrix_data = await build_matrix(
                        gateway, store, run, topic, topic_id, snapshot,
                        abstract_only=abstract_only, scope_key=scope_key)
                except Auth:
                    raise
                except asyncio.CancelledError:
                    raise
                except Exception as exc:
                    gateway.event("matrix_dropped", reason=type(exc).__name__)
                    matrix_data = None
            if matrix_data and (matrix_data["summary"]["rows"]
                                or matrix_data["summary"]["abstract"]):
                cancel = store.rows("SELECT cancel FROM runs WHERE id=?", (run,))
                if not (cancel and cancel[0]["cancel"]):
                    store.save_matrix(run, question_key(questions_map), matrix_data)
            if mode == "live":
                cancel = store.rows("SELECT cancel FROM runs WHERE id=?", (run,))
                if not (cancel and cancel[0]["cancel"]):
                    try:
                        record_yields(store, gateway, run, topic_id, survey_key)
                    except Exception as exc:
                        gateway.event("query_yield_dropped",
                                      reason=type(exc).__name__)
                try:
                    record_corrections(store, gateway, run, topic, topic_id, survey_key)
                except Exception as exc:
                    gateway.event("corrections_dropped", reason=type(exc).__name__)
                try:
                    await build_state(store, gateway, run, topic, topic_id, survey_key,
                                      store.corrections(run))
                except Auth:
                    raise
                except asyncio.CancelledError:
                    raise
                except Exception as exc:
                    gateway.event("state_dropped", reason=type(exc).__name__)
                try:
                    store.finish_tasks(run)
                except Exception as exc:
                    gateway.event("tasks_dropped", reason=type(exc).__name__)
            incomplete_discovery = (any(checkpoint[3] for checkpoint in checkpoints)
                or any(json.loads(event["data"]).get("coverage") == "partial"
                       for event in store.rows("SELECT data FROM events WHERE run=? AND stage='discovery'",
                                               (run,))))
            pending_tasks = bool(mode == "live" and store.rows(
                "SELECT 1 FROM tasks WHERE topic=? AND question_key=? "
                "AND state IN ('pending','active') LIMIT 1", (topic_id, survey_key)))
            if (any(state != "verified" for state in version_results.values())
                    or incomplete_discovery or pending_tasks):
                status = "partial"
            if mode == "live":
                counts = store.backlog_counts(topic_id, survey_key)
                positives = 0
                for row in store.rows("SELECT result FROM items WHERE run=? "
                                      "AND status='verified'", (run,)):
                    try:
                        result = json.loads(row["result"])
                    except (TypeError, ValueError):
                        continue
                    if (result.get("origin") != "seed"
                            and result.get("decision") in {"include", "review"}):
                        positives += 1
                eligible = counts.get("new", 0) + counts.get("queued", 0)
                if flags["limited"]:
                    terminate("budget", detail=flags["limited"])
                elif incomplete_discovery:
                    # An empty queue says nothing about the unobserved source window.
                    # Keep the cycle open so a later attempt shares its budget.
                    terminate("discovery_incomplete")
                elif pending_tasks and eligible == 0:
                    terminate("tasks_pending")
                elif eligible == 0 and final_stop == "gap_resolved":
                    terminate("gap_resolved")
                elif eligible == 0:
                    terminate("drained")
                elif final_stop == "coverage_sufficient":
                    terminate("coverage_sufficient")
                elif flags["capacity"]:
                    terminate("capacity")
                elif flags["screened"] and positives == 0:
                    terminate("low_yield")
                else:
                    terminate("completed")
            else:
                terminate("completed")
            with store.transaction() as db:
                db.execute("BEGIN IMMEDIATE")
                cancelled = db.execute("SELECT cancel FROM runs WHERE id=?", (run,)).fetchone()[0]
                if not cancelled:
                    db.executemany("INSERT OR REPLACE INTO scans VALUES (?,?,?,?)", checkpoints)
        except asyncio.CancelledError:
            status = "cancelled"
        except Limit as exc:
            status = "partial"
            gateway.event("run_limited", reason=str(exc))
            terminate("budget", detail=gateway.limit_reason or "limit")
        except (Auth, ToolError) as exc:
            status = "error"
            gateway.event("run_error", reason=str(exc))
            terminate("error", detail=type(exc).__name__)
        except Exception as exc:
            status = "error"
            gateway.event("run_error", reason=type(exc).__name__)
            terminate("error", detail=type(exc).__name__)
        finally:
            requested = self.stops.pop(run, None)
            if requested is not None:
                gateway.event("stopped", elapsed_ms=round((time.monotonic() - requested) * 1000))
            store.defer_active(run)
            store.backlog_release(run)
            store.release_tasks(run)
            if not flags["terminated"]:
                terminate("cancelled")
            store.execute("UPDATE runs SET status=CASE WHEN cancel=1 THEN 'cancelled' ELSE ? END,"
                          "ended=? WHERE id=?", (status, now_iso(), run))


STATE_INSTRUCTION = (
    "Summarize the current research understanding for each configured RQ using only the "
    "provided verified results and prior state. Do not add facts, papers, requirements or "
    "new questions. resolved_questions may only repeat open questions listed in "
    "prior_state for that RQ; leave it empty when uncertain. For every resolved question, "
    "set resolved_fact_ids to fact ids copied exactly from supported_facts for that RQ; if "
    "you cannot cite a supported fact, do not claim the resolution. Never resolve an RQ "
    "whose current coverage has no papers or facts. changes must be short statements about "
    "new, refuted or converged understanding. confidence is a judgment of how well the "
    "verified evidence covers the RQ.")


def _run_supported_facts(store, run):
    """This run's decision-basis facts, grouped by RQ (seeds excluded)."""
    facts = {}
    for row in store.results(run):
        if row["status"] != "verified":
            continue
        result = row["result"]
        if result.get("origin") == "seed":
            continue
        version = (result.get("paper") or {}).get("version")
        if not version:
            continue
        for fact in result.get("facts") or []:
            fact_id = fact.get("id")
            if not fact_id or not fact.get("decision_basis"):
                continue
            for rq_id in fact.get("rq_ids") or []:
                facts.setdefault(rq_id, {})[fact_id] = {
                    "id": fact_id, "version": version,
                    "statement": (fact.get("statement") or "")[:200],
                    "decision_basis": bool(fact.get("decision_basis")),
                }
    return facts


def _latest_results(store, topic, topic_id, survey_key):
    questions = current_questions(topic)
    excluded = store.excluded_papers(topic_id, topic)
    entries = []
    for row in store.rows("""
        SELECT i.run,i.version,i.result,i.rowid AS rowid,ir.level AS level,
               m.question_key AS meta_key FROM items i
        JOIN runs r ON r.id=i.run
        LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version
        LEFT JOIN item_reading ir ON ir.run=i.run AND ir.version=i.version
        WHERE r.topic=? AND i.status='verified'
          AND (m.question_key=? OR m.question_key IS NULL)
    """, (topic_id, survey_key)):
        try:
            result = json.loads(row["result"])
        except (TypeError, ValueError):
            continue
        if not isinstance(result, dict):
            continue
        if row["meta_key"] is None and result.get("questions") != questions:
            continue
        key = paper_key(row["version"])
        if key in excluded:
            continue
        entries.append({"run": row["run"], "version": row["version"],
                        "result": result, "level": row["level"],
                        "rowid": row["rowid"]})
    return pick_best(entries, key=lambda entry: paper_key(entry["version"]))


def record_corrections(store, gateway, run, topic, topic_id, survey_key):
    """Deterministic same-paper belief changes plus model-declared supersedes."""
    questions = current_questions(topic)
    scope_key = contract.scope_key(topic)
    reused = {json.loads(row["data"]).get("version") for row in store.rows(
        "SELECT data FROM events WHERE run=? AND stage='facts_reused'", (run,))}
    queued = []
    order = 0
    for row in store.results(run):
        if row["status"] != "verified":
            continue
        result = row["result"]
        if result.get("origin") == "seed":
            continue
        paper = result.get("paper") or {}
        version = paper.get("version")
        if not version:
            continue
        prior = store.prior_result(topic_id, survey_key, paper_key(version),
                                   exclude_run=run, questions=questions,
                                   scope_key=scope_key)
        if not prior:
            continue
        before = prior["result"]
        entries = memory.candidates(before, result, version,
                                    reused=version in reused)
        prior_facts = {fact.get("id"): fact for fact in before.get("facts", [])}
        if version not in reused:
            same = memory.evidence_key(before) == memory.evidence_key(result)
            regressed = depth_rank(before) > depth_rank(result)
            for fact_id in result.get("supersedes", []) or []:
                fact = prior_facts.get(fact_id)
                if not fact:
                    continue
                kind = "drift" if (same or regressed) else "fact"
                entries.append({
                    "kind": kind,
                    "field": "supersedes" if kind == "fact" else "fact.supersedes",
                    "before": fact.get("statement"),
                    "after": "; ".join(fact.get("statement", "")
                                       for fact in result.get("facts", [])[:2]),
                    "fact_ids": [fact_id], "original": "fact",
                    "version": version, "regressed": regressed,
                    "same_evidence": same})
        if any(entry.get("regressed") for entry in entries):
            gateway.event("depth_regression", version=version,
                          before=reading_level(before), after=reading_level(result))
        for entry in entries:
            entry["order"] = order
            order += 1
            queued.append(entry)
    rank = {"genuine": 0, "drift": 1, "wording": 2}
    queued.sort(key=lambda entry: (
        rank.get("genuine" if entry["kind"] in memory.GENUINE_KINDS else entry["kind"], 3),
        entry.get("original") or "", entry["order"]))
    count = 0
    for entry in queued[:40]:
        store.add_correction(run, topic_id, survey_key, entry["version"],
                             entry["kind"], entry["field"],
                             "" if entry["before"] is None else str(entry["before"])[:300],
                             "" if entry["after"] is None else str(entry["after"])[:300],
                             entry.get("fact_ids") or [])
        gateway.event("correction", version=entry["version"], kind=entry["kind"],
                      field=entry["field"], signal=entry["kind"])
        count += 1
    return count


async def build_state_impl(store, gateway, run, topic, topic_id, survey_key, corrections):
    latest = _latest_results(store, topic, topic_id, survey_key)
    prior_state = {entry["rq_id"]: entry["state"]
                   for entry in store.latest_state(topic_id, survey_key)}
    matrix = store.latest_matrix(survey_key) or {}
    statuses = {entry.get("rq_id"): entry.get("status")
                for entry in matrix.get("questions", [])}
    version_rqs = {}
    for entry in latest.values():
        relatedness = entry["result"].get("relatedness") or {}
        relevant = {match.get("id") for match in entry["result"].get("relevance", [])
                    if match.get("verdict") == "supported"}
        if relatedness:
            version_rqs[entry["version"]] = [
                rq_id for rq_id, relation in relatedness.items()
                if relation == "core" or (relation == "legacy" and rq_id in relevant)]
        else:
            version_rqs[entry["version"]] = sorted(relevant)
    all_keys = sorted({paper_key(entry["version"]) for entry in latest.values()})
    base = {}
    for index, question in enumerate(topic.questions, 1):
        rq_id = question.rq_id
        papers = facts = fulltext = 0
        decisions = {key: 0 for key in ("include", "review", "skip")}
        gaps = set()
        answered_rules, relevance_answered = set(), False
        for entry in latest.values():
            result = entry["result"]
            relatedness = result.get("relatedness") or {}
            match = next((item for item in result.get("relevance", [])
                          if item.get("id") == rq_id), None)
            if relatedness:
                relation = relatedness.get(rq_id)
                if (relation == "core" or (relation == "legacy" and match
                                           and match.get("verdict") == "supported")):
                    papers += 1
                    decision = result.get("decision")
                    if decision in decisions:
                        decisions[decision] += 1
                    if (result.get("reading") or {}).get("level") == "fulltext":
                        fulltext += 1
                if relation == "legacy":
                    if match and match.get("verdict") in {"supported", "contradicted"}:
                        relevance_answered = True
                elif relation != "insufficient":
                    relevance_answered = True
            elif match and match.get("verdict") == "supported":
                papers += 1
                decision = result.get("decision")
                if decision in decisions:
                    decisions[decision] += 1
                if (result.get("reading") or {}).get("level") == "fulltext":
                    fulltext += 1
                if match.get("verdict") in {"supported", "contradicted"}:
                    relevance_answered = True
            elif match and match.get("verdict") in {"supported", "contradicted"}:
                relevance_answered = True
            for fact in result.get("facts", []):
                if fact.get("decision_basis") and rq_id in fact.get("rq_ids", []):
                    facts += 1
            rules = result.get("rules", {})
            for position in range(1, len(question.requirements) + 1):
                if rules.get(f"R{index}.{position}") in {"satisfied", "violated"}:
                    answered_rules.add(position)
        if not relevance_answered:
            gaps.add(question.text)
        for position, requirement in enumerate(question.requirements, 1):
            if position not in answered_rules:
                gaps.add(requirement)
        for row in store.open_questions(topic_id, survey_key, rq_id=rq_id, limit=10):
            gaps.add(row["question"])
        prior = prior_state.get(rq_id) or {}
        prior_keys = set((prior.get("coverage") or {}).get("paper_keys", []))
        changes = []
        for entry in latest.values():
            if entry["run"] != run:
                continue
            if paper_key(entry["version"]) in prior_keys:
                continue
            result = entry["result"]
            if rq_id in version_rqs.get(entry["version"], []):
                changes.append({"kind": "new",
                                "text": tr("新增核查 {0}（{1}）", entry['version'], result.get('decision') or '—')})
        for correction in corrections:
            kind = correction["kind"]
            if kind not in memory.GENUINE_KINDS:
                continue
            rqs = ([correction["field"]] if kind == "relevance"
                   else version_rqs.get(correction["version"], []))
            if kind == "rule":
                rqs = [q.rq_id for pos, q in enumerate(topic.questions, 1)
                       if correction["field"].startswith(f"R{pos}.")] or rqs
            if rq_id in rqs:
                changes.append({
                    "kind": ("corrected" if kind in {"fact", "priority"}
                             else "refuted"),
                    "text": (f"{correction['version']} · {kind}/"
                             f"{correction['field']}：{correction['before']} → "
                             f"{correction['after']}")[:300]})
        base[rq_id] = {
            "rq_id": rq_id,
            "status": (statuses.get(rq_id)
                       if statuses.get(rq_id) not in {None, "no_papers"} or not papers
                       else ("abstract_only" if fulltext == 0 else "single")),
            "confidence": "high" if facts >= 5 else "medium" if facts else "low",
            "coverage": {"papers": papers, "facts": facts, **decisions,
                         "fulltext": fulltext, "verified": len(latest),
                         "paper_keys": all_keys,
                         "matrix_rows": sum(len(entry.get("rows", []))
                                            for entry in matrix.get("questions", [])
                                            if entry.get("rq_id") == rq_id),
                         "queued": store.backlog_counts(topic_id, survey_key).get("queued", 0)},
            "open_questions": sorted(gaps)[:6],
            "changes": changes[:3],
            "summary": None, "run": run, "model": None,
        }
    model_name = gateway.model.name if gateway.model else None
    run_facts = _run_supported_facts(store, run)
    draft = None
    if not (gateway.requests + 1 <= topic.max_requests and gateway.remaining() >= 5
            and gateway.can_reserve(1)):
        gateway.event("state_unavailable", reason="capacity")
    if (gateway.requests + 1 <= topic.max_requests and gateway.remaining() >= 5
            and gateway.can_reserve(1)):
        context = {
            "questions": [question.model_dump() for question in topic.questions],
            "prior_state": [{"rq_id": rq_id, "summary": state.get("summary"),
                             "open_questions": state.get("open_questions", [])[:6],
                             "confidence": state.get("confidence")}
                            for rq_id, state in prior_state.items()],
            "current": [{"rq_id": rq_id, "status": state["status"],
                         "coverage": state["coverage"],
                         "open_questions": state["open_questions"]}
                        for rq_id, state in base.items()],
            "verified": [
                {"version": entry["version"],
                 "title": ((entry["result"].get("paper") or {}).get("title") or "")[:200],
                 "decision": entry["result"].get("decision"),
                 "relevance": [{"id": match.get("id"), "verdict": match.get("verdict")}
                               for match in entry["result"].get("relevance", [])],
                 "method": ((((entry["result"].get("reading") or {}).get("fields") or {})
                             .get("method") or {}).get("text") or "")[:200],
                 "limitation": ((((entry["result"].get("reading") or {}).get("fields") or {})
                                 .get("limitation") or {}).get("text") or "")[:200],
                 "unresolved_gaps": (entry["result"].get("unresolved_gaps") or [])[:4]}
                for entry in latest.values() if entry["run"] == run][:8],
            "supported_facts": {
                rq_id: list(facts.values())[:8]
                for rq_id, facts in run_facts.items()},
            "corrections": [{"version": row["version"], "kind": row["kind"],
                             "field": row["field"], "before": row["before"],
                             "after": row["after"]} for row in corrections[:12]],
            "matrix": {"status": statuses,
                       "boundaries": [boundary.get("text", "")[:200]
                                      for boundary in matrix.get("boundaries", [])][:4]},
        }
        try:
            draft = await gateway.ask("state", STATE_INSTRUCTION, context, StateDraft,
                                      reserve_followup=1)
        except Auth:
            raise
        except Limit:
            gateway.event("state_unavailable", reason=gateway.limit_reason or "limit")
            draft, model_name = None, None
        except ToolError as exc:
            gateway.event("state_unavailable", reason=type(exc).__name__)
            draft, model_name = None, None
    if draft:
        for item in draft.rqs:
            if item.rq_id not in base:
                continue
            rq_id = item.rq_id
            prior_open_list = list((prior_state.get(rq_id) or {}).get("open_questions") or [])
            prior_open = {" ".join(str(text).split()): text for text in prior_open_list}
            coverage = base[rq_id]["coverage"]
            reported = set(item.resolved_fact_ids or [])
            valid = {fid for fid in reported if fid in run_facts.get(rq_id, {})}
            reasons, resolved = {}, []
            for raw in item.resolved_questions:
                text = " ".join(str(raw).split())
                original = prior_open.get(text)
                if original is None:
                    reasons["not_in_prior_state"] = reasons.get("not_in_prior_state", 0) + 1
                elif not reported:
                    reasons["no_resolution_evidence"] = reasons.get(
                        "no_resolution_evidence", 0) + 1
                elif reported - valid:
                    reasons["invalid_fact"] = reasons.get("invalid_fact", 0) + 1
                elif coverage.get("papers", 0) == 0 or coverage.get("facts", 0) == 0:
                    reasons["zero_coverage"] = reasons.get("zero_coverage", 0) + 1
                else:
                    evidence = dump({
                        "run": run, "fact_ids": sorted(valid),
                        "level": "fulltext" if coverage.get("fulltext") else "abstract"})
                    if store.resolve_question(topic_id, survey_key, rq_id,
                                              original, run, evidence=evidence):
                        resolved.append(original)
                    else:
                        reasons["not_open"] = reasons.get("not_open", 0) + 1
            if reasons:
                gateway.event("state_rejected", rq_id=rq_id,
                              count=sum(reasons.values()), reasons=reasons)
            if resolved:
                gateway.event("state_resolved", rq_id=rq_id,
                              count=len(resolved), fact_ids=sorted(valid))
            state = base[rq_id]
            state["summary"] = item.summary
            state["confidence"] = item.confidence
            carry = [text for text in prior_open_list if text not in resolved]
            current = [text for text in state["open_questions"] if text not in resolved]
            merged = list(dict.fromkeys(carry + current))
            if len(merged) > 6:
                gateway.event("open_questions_truncated", rq_id=rq_id,
                              dropped=len(merged) - 6)
            state["open_questions"] = merged[:6]
            state["changes"] = ([{"kind": "converged", "text": tr("已解决：{0}", text)[:300]}
                                 for text in resolved]
                                + state["changes"]
                                + [{"kind": change.kind, "text": change.text}
                                   for change in item.changes])[:5]
            state["resolved_questions"] = resolved
            state["resolved_fact_ids"] = sorted(valid) if resolved else []
            state["resolved_evidence"] = {
                text: {"fact_ids": sorted(valid), "run": run} for text in resolved}
            state["model"] = model_name
    for rq_id, state in base.items():
        store.save_state(run, topic_id, survey_key, rq_id, state, state.get("model"))
        store.upsert_open_questions(topic_id, survey_key, rq_id,
                                    state["open_questions"], run)
    gateway.event("state", rqs=len(base), model=model_name)
    return list(base.values())


build_state = build_state_impl


def record_yields(store, gateway, run, topic_id, survey_key):
    """Attribute this run's discovery exposure and outcomes to queries."""
    discovery = [json.loads(row["data"]) for row in store.rows(
        "SELECT data FROM events WHERE run=? AND stage='discovery' ORDER BY id", (run,))]
    if not discovery:
        return {}
    sources = {}
    for entry in discovery:
        query = entry.get("query")
        for version in entry.get("versions", []):
            sources.setdefault(version, []).append(
                {"query": query, "origin": entry.get("origin")})
    screened = {json.loads(row["data"]).get("version") for row in store.rows(
        "SELECT data FROM events WHERE run=? AND stage='screen_candidate'", (run,))}
    deep = {json.loads(row["data"]).get("version") for row in store.rows(
        "SELECT data FROM events WHERE run=? AND stage='deep_read'", (run,))}
    positive = set()
    for row in store.results(run):
        result = row["result"]
        if (row["status"] == "verified" and result.get("origin") != "seed"
                and result.get("decision") in {"include", "review"}):
            positive.add(result["paper"]["version"])
    families = {}
    for plan in store.plans(run):
        for item in plan["plan"].get("queries", []):
            if item.get("query"):
                families[item["query"]] = item.get("family")
    rows = {}
    for version, entries in sources.items():
        for index, entry in enumerate(entries):
            query = entry.get("query")
            if not query:
                continue
            row = rows.setdefault(query, {
                "query": query, "family": families.get(query),
                "origin": entry.get("origin"), "candidates": 0,
                "unique_candidates": 0, "screened": 0, "deep": 0, "positive": 0})
            row["candidates"] += 1
            if len(entries) == 1:
                row["unique_candidates"] += 1
            if index == 0:
                row["screened"] += int(version in screened)
                row["deep"] += int(version in deep)
                row["positive"] += int(version in positive)
    store.record_query_yield(run, topic_id, survey_key, list(rows.values()))
    gateway.event("query_yield", queries=len(rows),
                  positive=sum(row["positive"] for row in rows.values()))
    return rows


def estimate(store, topic_id, survey_key, topic):
    """Rolling per-stage costs and a round estimate for the remaining queue."""
    runs = store.rows("""
        SELECT MIN(r.rowid) AS seq,r.id FROM runs r JOIN item_meta m ON m.run=r.id
        WHERE r.topic=? AND m.question_key=? AND r.mode='live'
        GROUP BY r.id ORDER BY seq DESC LIMIT 5
    """, (topic_id, survey_key))
    samples = {}
    run_cost = {row["id"]: Decimal(0) for row in runs}
    if runs:
        marks = ",".join("?" * len(runs))
        for row in store.rows(f"SELECT run,stage,cost,reserved,status FROM requests "
                              f"WHERE run IN ({marks})", tuple(r["id"] for r in runs)):
            value = row["cost"] if row["cost"] is not None else row["reserved"]
            try:
                run_cost[row["run"]] += Decimal(value or "0")
            except (ArithmeticError, TypeError, ValueError):
                continue
            if row["status"] != "ok":
                continue
            try:
                samples.setdefault(row["stage"], []).append(Decimal(row["cost"] or "0"))
            except (ArithmeticError, TypeError, ValueError):
                continue

    average_run = (sum(run_cost.values(), Decimal(0)) / len(run_cost)) if run_cost else None

    def average(*stages):
        values = [value for stage in stages for value in samples.get(stage, [])]
        return sum(values, Decimal(0)) / len(values) if values else None

    triage = average("triage")
    analyze = average("analyze")
    verify = average("verify")
    deep = analyze + verify if analyze is not None and verify is not None else None
    counts = store.backlog_counts(topic_id, survey_key)
    queued = counts.get("new", 0) + counts.get("queued", 0)
    fraction = Decimal(str(min(1.0, topic.max_deep / max(1, topic.max_candidates))))
    remaining = None
    if queued and (triage is not None or deep is not None):
        per = Decimal(0)
        if triage is not None:
            per += triage
        if deep is not None:
            per += deep * fraction
        remaining = per * queued
    cycles = store.rows("SELECT id,budget FROM cycles WHERE topic=? AND question_key=? "
                        "AND status='open' ORDER BY rowid DESC LIMIT 1",
                        (topic_id, survey_key))
    cycle = cycles[0] if cycles else None
    spent = store.cycle_spend(cycle["id"]) if cycle else None
    rounds = None
    if remaining is not None and average_run and average_run > 0:
        rounds = int((remaining / average_run).to_integral_value(rounding=ROUND_CEILING))
    estimated_cycles = None
    if cycle and cycle["budget"] is not None and remaining is not None:
        cap = Decimal(cycle["budget"])
        if cap > 0 and remaining > 0:
            estimated_cycles = int(
                (remaining / cap).to_integral_value(rounding=ROUND_CEILING))
    return {
        "backlog": counts, "queued": queued,
        "unit": {"triage": str(triage) if triage is not None else None,
                 "deep": str(deep) if deep is not None else None},
        "average_run_cost": str(average_run) if average_run is not None else None,
        "cycle": ({"id": cycle["id"], "budget": cycle["budget"], "spent": str(spent)}
                  if cycle else None),
        "remaining_cost": str(remaining) if remaining is not None else None,
        "estimated_rounds": rounds,
        "estimated_cycles": estimated_cycles,
    }


def brief(store, run):
    from html import escape
    from urllib.parse import quote

    from .domain import Topic

    def markdown(text):
        line = escape(" ".join(str(text).split()), quote=False)
        return "".join("\\" + character if character in "\\[]*_!`|~#" else character
                       for character in line)

    state = store.rows("SELECT topic,status,snapshot,revision,started,ended FROM runs WHERE id=?",
                       (run,))[0]
    history = {entry["id"]: entry for entry in json.loads(state["snapshot"] or "[]")}
    config = store.rows("SELECT config FROM revisions WHERE id=?", (state["revision"],))
    topic = Topic.model_validate_json(config[0]["config"]) if config else None
    questions = [q.model_dump() for q in topic.questions] if topic else []
    rows = store.results(run)
    matrix = store.matrix(run)
    plans = store.plans(run)
    states = store.state_for_run(run)
    corrections = store.corrections(run)
    verified = [row for row in rows if row["status"] == "verified"]
    findings = [row for row in verified if row["result"].get("origin") != "seed"]
    seeds = [row for row in verified if row["result"].get("origin") == "seed"]
    pending = [row for row in rows if row["status"] != "verified"]
    if not questions:
        seen = set()
        for row in verified:
            for rq_id, question in row["result"].get("questions", {}).items():
                if rq_id not in seen:
                    seen.add(rq_id)
                    questions.append({"rq_id": rq_id, **question})
    counts = {key: sum(row["result"].get("decision") == key for row in findings)
              for key in ("include", "review", "skip")}
    high = sum(row["result"].get("priority") == "high" for row in findings)
    fulltext_versions = set()
    if topic:
        fulltext_versions = {
            entry["version"] for entry in store.reading_history(
                state["topic"], topic, question_key(current_questions(topic)),
                limit=8, scope_key=contract.scope_key(topic))}
    status_label = {"completed": tr("完成"), "partial": tr("部分完成"), "error": tr("失败"),
                    "cancelled": tr("已停止"), "interrupted": tr("中断"), "running": tr("运行中")}
    decision_label = {"include": tr("推荐阅读"), "review": tr("待复核"), "skip": tr("未推荐")}
    field_label = {"method": tr("方法"), "contribution": tr("贡献"), "baseline": tr("基线"),
                   "metric": tr("指标"), "limitation": tr("局限")}
    reading_label = {"verified": tr("已核实"), "unsupported": tr("未核实（未获支持）"),
                     "uncited": tr("未核实（未引用）"), "abstract_only": tr("摘要级未核实")}
    comparison_label = {"compared": tr("已比较"), "no_baseline": tr("无历史快照"),
                        "no_match": tr("有界检索无有效对照"), "insufficient": tr("证据不足"),
                        "not_applicable": tr("不适用")}
    mode = topic.mode if topic else "unknown"
    requests = store.rows("SELECT cost,status FROM requests WHERE run=?", (run,))
    cost = sum((Decimal(row["cost"]) for row in requests), Decimal(0))
    accounting = store.accounting(run)
    durations = store.rows("SELECT started,ended FROM runs WHERE id=?", (run,))[0]
    snapshot_event = store.rows("SELECT data FROM events WHERE run=? AND stage='snapshot' "
                                "ORDER BY id DESC LIMIT 1", (run,))
    snapshot_size = (json.loads(snapshot_event[0]["data"]).get("members", 0)
                     if snapshot_event else len(history))
    discovery = [json.loads(row["data"]) for row in store.rows(
        "SELECT data FROM events WHERE run=? AND stage='discovery' ORDER BY id", (run,))]
    totals = [json.loads(row["data"]) for row in store.rows(
        "SELECT data FROM events WHERE run=? AND stage='discovery_totals' ORDER BY id", (run,))]
    unique_expanded = totals[-1].get("expanded_unique", []) if totals else []
    base_queries = [item for item in discovery if item["origin"] == "base"]
    expanded_queries = [item for item in discovery if item["origin"] == "expanded"]

    lines = [tr("# PaperWatch 阅读简报"), "",
             tr("研究模式：{0} · 运行状态：{1}", mode, status_label.get(state['status'], state['status'])),
             ""]
    if questions:
        lines.extend([tr("研究问题："), *[f"- {markdown(q['rq_id'])} · {markdown(q['text'])}"
                                     for q in questions], ""])
    lines.extend([
        tr("本轮候选 {0} 篇：已核查 {1} 篇，其中推荐阅读 {2}（高价值 {3}）、待复核 {4}、未推荐 {5}；未核查 {6} 篇，其中延期 {7}、失败 {8}。",
            len(findings) + len(pending),
            len(findings),
            counts['include'],
            high,
            counts['review'],
            counts['skip'],
            len(pending),
            sum((row['status'] == 'deferred' for row in pending)),
            sum((row['status'] == 'error' for row in pending))),
        tr("来源覆盖：固定查询 {0} 条、扩展查询 {1} 条，扩展独有候选 {2} 篇。历史快照 {3} 条事实。",
            len(base_queries),
            len(expanded_queries),
            len(unique_expanded),
            snapshot_size),
        tr("成本 ${0} · 模型请求 {1} 次 · 起止 {2} 至 {3}。",
            cost,
            len(requests),
            durations['started'],
            durations['ended'] or '—'),
    ])
    survey = question_key({q["rq_id"]: q for q in questions}) if questions else None
    task_counts = ({row["state"]: row["n"] for row in store.rows(
        "SELECT state,COUNT(*) AS n FROM tasks WHERE topic=? AND question_key=? "
        "GROUP BY state", (state["topic"], survey))} if survey else {})
    if task_counts.get("pending") or task_counts.get("active"):
        lines.append(tr("待办任务：待执行 {0}、进行中 {1}、已完成 {2}、已放弃 {3}。",
            task_counts.get('pending', 0),
            task_counts.get('active', 0),
            task_counts.get('done', 0),
            task_counts.get('dropped', 0)))

    def card_fields(reading):
        fields = reading.get("fields") if isinstance(reading, dict) else None
        return fields if isinstance(fields, dict) else {}

    cards = []
    for row in findings:
        if any(isinstance(field, dict) and field.get("text")
               for field in card_fields(row["result"].get("reading")).values()):
            cards.append(row)
    if cards:
        fulltext = [row for row in cards
                    if row["result"]["reading"].get("level") == "fulltext"]
        abstract = [row for row in cards
                    if row["result"]["reading"].get("level") == "abstract"]
        complete = sum(bool(row["result"]["reading"].get("verified")) for row in fulltext)
        loose = sum(1 for row in fulltext
                    for field in card_fields(row["result"]["reading"]).values()
                    if isinstance(field, dict) and field.get("text")
                    and field.get("status") in {"unsupported", "uncited"})
        lines.append(tr("阅读卡片：全文 {0} 篇（卡片级已核实 {1}）、摘要级 {2} 篇；全文卡片未核实字段 {3} 个。",
            len(fulltext),
            complete,
            len(abstract),
            loose))
    if matrix:
        summary = matrix.get("summary") or {}
        matrix_counts = summary.get("counts") or {}
        lines.append(
            tr("横向比较：{0} 个 RQ（已比较 {1}、证据不足 {2}、不可用 {3}、单一 {4}、无条目 {5}）；全文 {6} 篇（历史 {7}，矩阵 {8} 行）、仅摘要 {9} 篇。",
                summary.get('questions', 0),
                matrix_counts.get('compared', 0),
                matrix_counts.get('insufficient', 0),
                matrix_counts.get('unavailable', 0),
                matrix_counts.get('single', 0),
                matrix_counts.get('no_papers', 0),
                summary.get('fulltext', 0),
                summary.get('history', 0),
                summary.get('rows', 0),
                summary.get('abstract', 0)))
    lines.extend([
        "",
        tr("结论限于本轮已访问的证据和该课题历史；覆盖只代表观察到的返回窗口。"),
        "",
    ])

    def page_links(fact, version):
        paper = quote(version, safe="/")
        pages = dict.fromkeys(evidence["page_index"] + 1 for evidence in fact["evidence"]
                              if evidence["page_index"] is not None)
        if not pages:
            return tr("[摘要](https://arxiv.org/abs/{0})", paper)
        return ", ".join(tr("[第 {0} 页](https://arxiv.org/pdf/{1}#page={2})", page, paper, page)
                         for page in pages)

    def render_reading(reading, paper_version):
        level = tr("全文") if reading.get("level") == "fulltext" else tr("摘要级")
        lines.append(tr("- 阅读卡片 · {0} · {1}", level, tr('已核实') if reading.get('verified') else tr('未全部核实')))
        fields = card_fields(reading)
        for name, label in field_label.items():
            field = fields.get(name)
            if not isinstance(field, dict) or not field.get("text"):
                lines.append(tr("  - {0} · 未提供", label))
                continue
            line = (f"  - {label} · {markdown(field['text'])} · "
                    f"{reading_label.get(field.get('status'), field.get('status', '—'))}")
            if field.get("status") == "verified" and field.get("evidence"):
                line += " · " + page_links({"evidence": field["evidence"]}, paper_version)
            lines.append(line)

    def truncate(text, cap):
        text = " ".join(str(text).split())
        return text if len(text) <= cap else text[:cap].rstrip() + "…"

    facts_by_id = {}
    for row in verified:
        version = row["result"]["paper"]["version"]
        for fact in row["result"].get("facts", []):
            facts_by_id[fact["id"]] = {**fact, "version": version}
    matrix_facts = (matrix or {}).get("fact_index") or {}

    def matrix_fact_links(fact_ids):
        links = []
        for fact_id in fact_ids or []:
            fact = facts_by_id.get(fact_id)
            if fact:
                links.append(f"{markdown(truncate(fact.get('statement', ''), 120))} · "
                             f"{page_links(fact, fact['version'])}")
                continue
            stored = matrix_facts.get(fact_id)
            if not stored:
                continue
            version = stored.get("version") or ""
            pages = stored.get("pages") or []
            quoted = quote(version, safe="/")
            if pages:
                link = ", ".join(tr("[第 {0} 页](https://arxiv.org/pdf/{1}#page={2})", page, quoted, page)
                                 for page in pages)
            else:
                link = tr("[摘要](https://arxiv.org/abs/{0})", quoted)
            links.append(f"{markdown(truncate(stored.get('statement', ''), 120))} · {link}")
        return links

    def matrix_cell(field, version):
        if not isinstance(field, dict) or not field.get("text"):
            return tr("未提供")
        text = markdown(truncate(field["text"], 90))
        if field.get("status") != "verified":
            return text + tr("〔未核实〕")
        pages = (field.get("pages") or [])[:2]
        if not pages:
            return text
        quoted = quote(version, safe="/")
        return text + " " + ", ".join(
            tr("[第 {0} 页](https://arxiv.org/pdf/{1}#page={2})", page, quoted, page) for page in pages)

    def abstract_cell(field):
        if not isinstance(field, dict) or not field.get("text"):
            return tr("未提供")
        text = markdown(truncate(field["text"], 90))
        return text if field.get("status") == "verified" else text + tr("〔未核实〕")

    def matrix_row(row):
        version = row.get("version") or ""
        quoted = quote(version, safe="/")
        title = markdown(truncate(row.get("title") or version, 60))
        role = {"finding": tr("发现"), "seed": tr("种子"), "history": tr("历史")}.get(row.get("role"), "—")
        conclusion = decision_label.get(row.get("decision"), "—")
        cells_out = [f"[{title}](https://arxiv.org/abs/{quoted})", role, conclusion]
        cells_out += [matrix_cell((row.get("cells") or {}).get(name), version)
                      for name in ("method", "baseline", "metric", "limitation")]
        return "| " + " | ".join(cells_out) + " |"

    def render_matrix_rq(entry):
        status = {"compared": tr("已比较"), "insufficient": tr("证据不足"),
                  "unavailable": tr("综合不可用"), "single": tr("仅 1 篇全文"),
                  "abstract_only": tr("仅摘要条目"),
                  "no_papers": tr("无全文条目")}.get(entry.get("status"), entry.get("status"))
        lines.extend([tr("### 横向比较"), "", tr("- 状态 · {0}", status)])
        if entry.get("rows"):
            lines.append(tr("| 论文 | 角色 | 结论 | 方法 | 基线 | 指标 | 局限 |"))
            lines.append("| --- | --- | --- | --- | --- | --- | --- |")
            for row in entry["rows"]:
                lines.append(matrix_row(row))
        else:
            lines.append(tr("- 本轮无全文核查论文，未生成表格。"))
        synthesis = entry.get("synthesis") or {}
        titles = {row["version"]: row["title"] for row in entry.get("rows", [])}
        judgment = synthesis.get("judgment")
        if judgment:
            order = " → ".join(markdown(titles.get(version, version))
                               for version in judgment.get("reading_order", []))
            lines.append(tr("- 阅读判断 · 顺序：{0} · {1}", order, markdown(judgment['rationale'])))
            for link in matrix_fact_links(judgment.get("fact_ids", [])):
                lines.append(tr("  - 依据 · {0}", link))
        if entry.get("status") == "compared" and not judgment:
            lines.append(tr("- 阅读判断 · 未形成可核查的阅读顺序；仅保留通过核查的差异/建议。"))
        for delta in synthesis.get("deltas", []):
            names = " vs ".join(markdown(titles.get(version, version))
                                for version in delta.get("paper_ids", []))
            lines.append(tr("- 跨论文差异（{0}）· {1} · {2}",
                field_label.get(delta['field'], delta['field']),
                names,
                markdown(delta['rationale'])))
            for link in matrix_fact_links(delta.get("fact_ids", [])):
                lines.append(tr("  - 证据 · {0}", link))
        for advice in synthesis.get("advice", []):
            lines.append(tr("- 阅读建议 · {0} · 适用条件 {1} · 未知 {2}",
                markdown(advice['text']),
                markdown(tr('；').join(advice.get('conditions', []))),
                markdown(tr('；').join(advice.get('unknowns', [])))))
            for link in matrix_fact_links(advice.get("fact_ids", [])):
                lines.append(tr("  - 依据 · {0}", link))
        for boundary in synthesis.get("boundaries", []):
            lines.append(tr("- 结论边界 · {0}", markdown(boundary['text'])))
            for link in matrix_fact_links(boundary.get("fact_ids", [])):
                lines.append(tr("  - 依据 · {0}", link))
        if (synthesis.get("status") in {"unavailable", "insufficient"}
                and not (judgment or synthesis.get("deltas") or synthesis.get("advice"))):
            lines.append(tr("- 综合状态 · 证据不足或模型综合不可用，仅展示确定性表格与边界。"))
        lines.append("")

    def render_matrix_global(matrix_data):
        lines.extend([tr("## 横向比较结论边界"), "", tr("### 运行级边界"), ""])
        for boundary in matrix_data.get("boundaries", []):
            lines.append(f"- {markdown(boundary['text'])}")
        band = matrix_data.get("abstract_band") or []
        if band:
            lines.extend(["", tr("### 仅摘要条目（不参与单元格比较）"), "",
                          tr("| 论文 | 结论 | 方法 | 贡献 |"),
                          "| --- | --- | --- | --- |"])
            for row in band:
                version = row.get("version") or ""
                quoted = quote(version, safe="/")
                title = markdown(truncate(row.get("title") or version, 60))
                conclusion = decision_label.get(row.get("decision"), "—")
                method = abstract_cell((row.get("cells") or {}).get("method"))
                contribution = abstract_cell((row.get("cells") or {}).get("contribution"))
                lines.append(f"| [{title}](https://arxiv.org/abs/{quoted}) | {conclusion} | "
                             f"{method} | {contribution} |")
        lines.append("")

    termination_label = {"drained": tr("队列排空"), "gap_resolved": tr("缺口已解"),
                         "discovery_incomplete": tr("来源检索未完成"),
                         "tasks_pending": tr("仍有研究任务待处理"),
                         "coverage_sufficient": tr("覆盖充分"), "budget": tr("预算/额度"),
                         "capacity": tr("单轮容量"), "low_yield": tr("边际收益低"),
                         "completed": tr("完成"), "cancelled": tr("已停止"), "error": tr("错误")}
    phase_label = {"start": tr("开跑"), "after_screen": tr("初筛后"), "after_deep": tr("深读后")}

    state_label = {"high": tr("高"), "medium": tr("中"), "low": tr("低")}

    def render_states(state_rows):
        lines.extend([tr("## 研究状态"), ""])
        for row in state_rows:
            data = row["state"]
            title = next((question["text"] for question in questions
                          if question["rq_id"] == row["rq_id"]), row["rq_id"])
            lines.append(f"### {markdown(row['rq_id'])} · {markdown(truncate(title, 120))}")
            if data.get("summary"):
                lines.append(tr("- 当前认识 · {0}", markdown(data['summary'])))
            else:
                lines.append(tr("- 当前认识 · 未生成摘要（仅确定性状态）"))
            coverage = data.get("coverage") or {}
            lines.append(
                tr("- 确信度 · {0} · 覆盖 {1} 篇 / {2} 条依据事实 · 推荐 {3}、待复核 {4}、未推荐 {5}",
                    state_label.get(data.get('confidence'), data.get('confidence', '—')),
                    coverage.get('papers', 0),
                    coverage.get('facts', 0),
                    coverage.get('include', 0),
                    coverage.get('review', 0),
                    coverage.get('skip', 0)))
            for question in (data.get("open_questions") or [])[:3]:
                lines.append(tr("- 未解 · {0}", markdown(truncate(question, 160))))
            for change in (data.get("changes") or [])[:3]:
                lines.append(tr("- 本轮变化（{0}）· {1}", markdown(change.get('kind')), markdown(truncate(change.get('text'), 160))))
        lines.append("")

    def render_corrections(correction_rows):
        titles = {row["result"]["paper"]["version"]: row["result"]["paper"]["title"]
                  for row in rows if row["status"] == "verified"}
        groups = (
            (tr("### 认识变化（genuine）"),
             [row for row in correction_rows if row["kind"] in memory.GENUINE_KINDS]),
            (tr("### 措辞更新（wording）"),
             [row for row in correction_rows if row["kind"] == "wording"]),
            (tr("### 重分析漂移（drift）"),
             [row for row in correction_rows if row["kind"] == "drift"]),
        )
        if not any(items for _, items in groups):
            return
        lines.extend([tr("## 本轮修正"), ""])
        for heading, items in groups:
            if not items:
                continue
            lines.append(heading)
            for row in items[:10]:
                title = titles.get(row["version"], row["version"])
                lines.append(f"- {markdown(truncate(title, 60))} · "
                             f"{markdown(row['kind'])}/{markdown(row['field'])} · "
                             f"{markdown(truncate(row['before'] or '—', 120))} → "
                             f"{markdown(truncate(row['after'] or '—', 120))}")
            lines.append("")

    def render_plans(plan_rows):
        lines.extend([tr("## 调查路径"), ""])
        for plan_row in plan_rows:
            plan = plan_row["plan"]
            label = phase_label.get(plan_row["phase"], plan_row["phase"])
            status = {"ok": tr("已规划"), "unavailable": tr("规划不可用"),
                      "skipped": tr("跳过")}.get(plan.get("status"), plan.get("status"))
            line = tr("- 规划 · {0} · {1}", label, status)
            if plan.get("stop"):
                line += tr(" · 决定 {0}", markdown(plan['stop']))
            if plan.get("rationale"):
                line += f" · {markdown(truncate(plan['rationale'], 160))}"
            lines.append(line)
            for query in plan.get("queries", []):
                family = f" · {markdown(query['family'])}" if query.get("family") else ""
                note = tr(" · 〔历史低收益，降权〕") if query.get("downweighted") else ""
                lines.append(tr("  - 扩展查询{0} · {1}{2} · {3}",
                    family,
                    markdown(truncate(query.get('query', ''), 160)),
                    note,
                    markdown(truncate(query.get('rationale') or '', 120))))
        for row in store.rows("SELECT query,candidates,unique_candidates,screened,deep,"
                              "positive FROM run_query_yield WHERE run=? "
                              "ORDER BY positive DESC,candidates DESC", (run,)):
            lines.append(tr("- 查询收益 · {0} · 候选 {1} · 独有 {2} · 初筛 {3} · 深读 {4} · 推荐/复核 {5}",
                markdown(truncate(row['query'], 120)),
                row['candidates'],
                row['unique_candidates'],
                row['screened'],
                row['deep'],
                row['positive']))
        titles = {row["result"]["paper"]["version"]: row["result"]["paper"]["title"]
                  for row in rows if row["status"] == "verified"}
        for plan_row in plan_rows:
            for entry in (plan_row["plan"].get("ranking") or [])[:5]:
                version = entry.get("version") or ""
                quoted = quote(version, safe="/")
                title = markdown(truncate(titles.get(version, version), 60))
                parts = entry.get("parts") or {}
                line = (tr("- 深读排序 · [{0}](https://arxiv.org/abs/{1}) · 增益 {2} / 成本 ${3} · focus {4} · probe {5} · 覆盖 {6}",
                    title,
                    quoted,
                    entry.get('gain'),
                    entry.get('cost'),
                    parts.get('focus', 0),
                    parts.get('probe', 0),
                    parts.get('coverage', 0)))
                if parts.get("yield_penalty"):
                    line += tr(" · 低收益查询降权")
                lines.append(line)
        terminated = store.rows("SELECT data FROM events WHERE run=? "
                                "AND stage='run_terminated' ORDER BY id DESC LIMIT 1", (run,))
        if terminated:
            data = json.loads(terminated[0]["data"])
            reason = data.get("reason")
            line = tr("- 本轮终止 · {0}", termination_label.get(reason, reason))
            if data.get("detail"):
                line += tr("（{0}）", markdown(data["detail"]))
            lines.append(line)
        lines.append("")

    def render(row):
        result = row["result"]
        paper = result["paper"]
        version = paper["version"]
        quoted = quote(version, safe="/")
        title = markdown(paper["title"])
        relatedness = result.get("relatedness") or {}
        relevance_supported = {match.get("id") for match in result.get("relevance", [])
                               if match.get("verdict") == "supported"}
        if relatedness:
            rq_ids = [rq_id for rq_id, relation in relatedness.items()
                      if relation == "core"
                      or (relation == "legacy" and rq_id in relevance_supported)]
        else:
            rq_ids = [match["id"] for match in result.get("relevance", [])
                      if match["verdict"] == "supported"]
        recommendation = result.get("recommendation") or {}
        depth = recommendation.get("depth") or (result.get("reading") or {}).get("level")
        shown_relations = {rq: rel for rq, rel in relatedness.items() if rel != "legacy"}
        relation_text = (tr(" · 关联 ") + ", ".join(
            f"{rq}:{rel}" for rq, rel in shown_relations.items())) if shown_relations else ""
        depth_text = ""
        if depth:
            depth_text = tr(" · 推荐深度 {0}", depth)
            if recommendation.get("abstract_only"):
                depth_text += tr("（仅摘要，未读全文）")
        lines.extend([f"### [{title}](https://arxiv.org/abs/{quoted})", "",
                      tr("{0} · {1} · 优先级 {2} · 证据 {3} · RQ {4}{5}{6}",
                          version,
                          decision_label.get(result.get('decision'), '—'),
                          result.get('priority') or '—',
                          result.get('evidence_status') or '—',
                          ', '.join(rq_ids) or '—',
                          relation_text,
                          depth_text), ""])
        for source in result.get("discovery_sources", []):
            lines.append(tr("- 发现来源 · {0} · {1} · {2}",
                markdown(source['origin']),
                markdown(', '.join(source['rq_ids']) or '—'),
                markdown(source['query'])))
        reading = result.get("reading")
        if isinstance(reading, dict) and any(
                isinstance(field, dict) and field.get("text")
                for field in card_fields(reading).values()):
            render_reading(reading, version)
            lines.append("")
        if ((reading or {}).get("level") == "abstract"
                and version in fulltext_versions):
            lines.append(tr("- 本 run 为摘要级；同版本历史全文卡可用"))
        lines.extend([tr("阅读理由 · {0}", markdown(result.get('reason', ''))), ""])
        if recommendation:
            lines.append(tr("- 推荐详情 · {0} · {1}{2}",
                recommendation.get('action') or '—',
                recommendation.get('depth') or '—',
                tr('（仅摘要）') if recommendation.get('abstract_only') else ''))
        for rq_id, relation in relatedness.items():
            if relation not in {"core", "legacy"}:
                lines.append(tr("- 关联判断 · {0} · {1}", rq_id, relation))
        for counter in result.get("counter_checks", []):
            if counter.get("verdict") in {"counterevidence", "insufficient"}:
                lines.append(tr("- 反证核查 · {0} · {1} · {2}",
                    counter.get('rq_id'),
                    counter.get('verdict'),
                    markdown(counter.get('reason') or '')))
        for downgrade in result.get("scope_downgrades", []):
            lines.append(tr("- 契约降级 · {0} · {1}→{2} · {3}",
                downgrade.get('rule'),
                downgrade.get('before'),
                downgrade.get('after'),
                markdown(downgrade.get('reason') or '')))
        if recommendation or relatedness:
            lines.append("")
        configured = questions or [{"rq_id": key, **value}
                                   for key, value in result.get("questions", {}).items()]
        ordinals = {question["rq_id"]: index
                    for index, question in enumerate(configured, 1)}
        matches = {match["id"]: match for match in result.get("relevance", [])}
        details = {entry["id"]: entry for entry in result.get("rule_details", [])}
        rule_label = {"satisfied": tr("满足"), "violated": tr("未满足"), "unknown": tr("证据不足"),
                      "not_triggered": tr("不适用")}
        relevance_label = {"supported": tr("支持"), "insufficient": tr("证据不足"),
                           "contradicted": tr("相反")}
        for question in configured:
            match = matches.get(question["rq_id"])
            if match and match.get("reason"):
                lines.append(tr("- 关联判断（{0} · {1}）· {2}",
                    question['rq_id'],
                    relevance_label.get(match['verdict'], match['verdict']),
                    markdown(match['reason'])))
            ordinal = ordinals.get(question["rq_id"])
            for position, requirement in enumerate(question.get("requirements", []), 1):
                rule_id = f"R{ordinal}.{position}"
                detail = details.get(rule_id, {})
                verdict = detail.get("verdict") or result.get("rules", {}).get(rule_id, "—")
                line = (tr("- 决定性条件（{0} · {1}）· {2}", rule_id, rule_label.get(verdict, verdict), markdown(requirement)))
                if detail.get("reason"):
                    line += f" · {markdown(detail['reason'])}"
                lines.append(line)
        for position, exclusion in enumerate(result.get("exclusions", []), 1):
            rule_id = f"X{position}"
            detail = details.get(rule_id, {})
            verdict = detail.get("verdict") or result.get("rules", {}).get(rule_id, "—")
            label = {"violated": tr("命中排除"), "not_triggered": tr("明确未命中"),
                     "unknown": tr("待确认")}.get(verdict, verdict)
            line = tr("- 排除规则（{0} · {1}）· {2}", rule_id, label, markdown(exclusion))
            if detail.get("reason"):
                line += f" · {markdown(detail['reason'])}"
            lines.append(line)
        lines.append("")
        for gap in result.get("unresolved_gaps", []):
            lines.append(tr("- 待确认 · {0}", markdown(gap)))
        lines.append("")
        for fact in result.get("facts", []):
            basis = tr("裁决依据") if fact.get("decision_basis") else tr("背景事实")
            rq_ids = ", ".join(fact.get("rq_ids", [])) or "—"
            lines.append(tr("- 原文事实（{0} · {1}）· {2}", basis, markdown(rq_ids), markdown(fact['statement'])))
            for evidence in fact["evidence"]:
                page = evidence["page_index"]
                link = (f"https://arxiv.org/pdf/{quoted}#page={page+1}" if page is not None
                        else f"https://arxiv.org/abs/{quoted}")
                label = tr("PDF 第 {0} 页", page + 1) if page is not None else evidence["field"]
                quote_text = evidence["quote"]
                shown = (quote_text if len(quote_text) <= 700
                         else quote_text[:700].rstrip() + "…")
                lines.append(f"  - [{label}]({link}) [{evidence['start']}, {evidence['end']}) "
                             f"`{evidence['source_hash']}` · {markdown(shown)}")
        lines.append("")
        comparison = result.get("comparison", {})
        lines.append(tr("跨论文分析 · 历史比较 · {0}",
            comparison_label.get(comparison.get('status'), comparison.get('status', '—'))))
        if comparison.get("status") != "compared":
            lines.append(tr("- 对照限制 · 本轮冻结快照 {0} 条历史事实；{1}。",
                snapshot_size,
                comparison_label.get(comparison.get('status'), '—')))
        for delta in comparison.get("deltas", []):
            lines.append(tr("- 研究差异 · {0}", markdown(delta['rationale'])))
            for side, ids, facts in ((tr("当前论文"), delta["current_ids"],
                                      {f["id"]: {**f, "version": version}
                                       for f in result.get("facts", [])}),
                                     (tr("历史论文"), delta["baseline_ids"], history)):
                for fact_id in ids:
                    fact = facts.get(fact_id)
                    if not fact:
                        continue
                    lines.append(f"  - {side} · {markdown(fact['statement'])} · "
                                 f"{page_links(fact, fact['version'])}")
        suggestions = comparison.get("suggestions", [])
        deltas_by_index = {delta["index"]: delta for delta in comparison.get("deltas", [])}
        for suggestion in suggestions:
            baseline = suggestion.get("kind") == "baseline"
            if baseline:
                rq_id = suggestion["rq_id"]
                rq = next((q["text"] for q in questions if q["rq_id"] == rq_id), rq_id)
                lines.append(tr("- **候选基线 · {0}**", markdown(rq)))
                lines.append(tr("  - 对照做法 · {0}", markdown(suggestion['text'])))
                for index in suggestion["delta_indices"]:
                    delta = deltas_by_index.get(index)
                    if not delta:
                        continue
                    lines.append(tr("  - 支持此对照的差异 · {0}", markdown(delta['rationale'])))
                    for side, ids, facts in (
                        (tr("当前论文"), delta["current_ids"],
                         {f["id"]: {**f, "version": version} for f in result.get("facts", [])}),
                        (tr("历史论文"), delta["baseline_ids"], history),
                    ):
                        for fact_id in ids:
                            fact = facts.get(fact_id)
                            if not fact:
                                continue
                            lines.append(f"    - {side} · {markdown(fact['statement'])} · "
                                         f"{page_links(fact, fact['version'])}")
            else:
                lines.append(tr("- 研究建议 · {0}", markdown(suggestion['text'])))
                for fact_id in suggestion["claim_ids"]:
                    fact = history.get(fact_id) or next(
                        (f for f in result.get("facts", []) if f["id"] == fact_id), None)
                    if not fact:
                        continue
                    version_of = fact.get("version", version)
                    lines.append(tr("  - 依据 · {0} · {1}", markdown(fact['statement']), page_links(fact, version_of)))
            for kind, field in (((tr("控制条件") if baseline else tr("适用条件")), "conditions"),
                                ((tr("待验证") if baseline else tr("未知")), "unknowns")):
                if suggestion.get(field):
                    lines.append(f"  - {kind} · {markdown(tr('；').join(suggestion[field]))}")
        lines.append("")

    if states:
        render_states(states)
    if corrections:
        render_corrections(corrections)
    grouped = set()
    matrix_questions = {entry["rq_id"]: entry
                        for entry in (matrix or {}).get("questions", [])}
    for question in questions:
        rq_id = question["rq_id"]
        entry = matrix_questions.get(rq_id)
        matches = [row for row in findings if any(
            match["id"] == rq_id and match["verdict"] == "supported"
            for match in row["result"].get("relevance", [])) and row["version"] not in grouped]
        matches.sort(key=lambda row: (row["result"].get("decision") != "include",
                                      row["result"].get("priority") != "high"))
        if matches or (entry and entry.get("rows")):
            lines.extend([f"## {markdown(rq_id)} · {markdown(question['text'])}", ""])
            if entry:
                render_matrix_rq(entry)
            for row in matches:
                grouped.add(row["version"])
                render(row)
    if matrix:
        render_matrix_global(matrix)
    if plans:
        render_plans(plans)
    if seeds:
        lines.extend([tr("## 种子基线"), "",
                      tr("本轮核查的种子作为历史比较起点，不计入本轮新发现。"), ""])
        for row in seeds:
            result = row["result"]
            version = quote(result["paper"]["version"], safe="/")
            lines.append(tr("- [{0}](https://arxiv.org/abs/{1}) · {2} · {3} · 已核查事实 {4} 条",
                markdown(result['paper']['title']),
                version,
                result['paper']['version'],
                decision_label.get(result.get('decision'), '—'),
                len(result.get('facts', []))))
        lines.append("")
    remainder = [row for row in findings if row["version"] not in grouped]
    if remainder:
        lines.extend([tr("## 其他已核查条目"), "",
                      tr("这些条目与已配置 RQ 没有获支持的研究关联，或仅作为排除结论保留。"), ""])
        for row in remainder:
            render(row)

    lines.extend([tr("## 附录"), "", tr("### 发现查询与覆盖"), ""])
    if not discovery:
        lines.append(tr("- 本轮未执行在线发现（固定候选或重试运行）。"))
    for item in discovery:
        lines.extend([tr("- {0} · {1} · {2} · {3} 至 {4} · {5} 篇 · {6}",
            markdown(item['origin']),
            item['coverage'],
            markdown(item['query']),
            item['start'],
            item['end'],
            len(item['versions']),
            markdown(item['reason']))])
        if item.get("rationale"):
            lines.append(tr("  - 扩展原因 · {0}", markdown(item['rationale'])))
    if store.rows("SELECT 1 FROM events WHERE run=? AND stage='scope_hint' LIMIT 1", (run,)):
        lines.append(tr("- 分类范围提示：固定查询在当前分类范围内 0 候选，分类可能排除本领域；可在配置中放宽分类范围（留空=全 arXiv）。"))
    if unique_expanded:
        lines.extend(["", tr("### 扩展独有发现"), "",
                      "- " + ", ".join(markdown(v) for v in unique_expanded)])
    if pending:
        lines.extend(["", tr("### 未处理项"), ""])
        for row in pending[:30]:
            lines.append(f"- {row['version']} · {row['status']} · "
                         f"{markdown(row['result'].get('reason', ''))}")
        if len(pending) > 30:
            lines.append(tr("- 其余 {0} 篇延期或失败条目保留在运行事件与条目记录中。", len(pending) - 30))
    reviews = store.rows("SELECT version,action,data FROM reviews WHERE topic=? ORDER BY rowid",
                         (state["topic"],))
    run_versions = {row["version"] for row in rows}
    relevant_reviews = [review for review in reviews if review["version"] in run_versions]
    if relevant_reviews:
        lines.extend(["", tr("### 人工复核"), ""])
        labels = {"confirm": tr("确认"), "exclude": tr("排除"), "note": tr("备注"), "restore": tr("恢复")}
        for review in relevant_reviews:
            note = json.loads(review["data"]).get("note")
            lines.append(f"- {review['version']} · {labels.get(review['action'], review['action'])}"
                         + (f" · {markdown(note)}" if note else ""))
    lines.extend(["", tr("### 预算、耗时与停止"), "",
                  tr("- 模型请求 {0} 次，失败 {1} 次，记账 ${2}（已确认 ${3}、估算 ${4}；预留 ${5}，预留未用 ${6}）。",
                      len(requests),
                      sum((row['status'] != 'ok' for row in requests)),
                      cost,
                      accounting['actual'],
                      accounting['estimated'],
                      accounting['reserved'],
                      accounting['unused']),
                  tr("- 运行 {0} 至 {1}，状态 {2}。",
                      durations['started'],
                      durations['ended'] or '—',
                      status_label.get(state['status'], state['status']))])
    for stage in ("cancel_requested", "stopped", "run_limited", "run_error",
                  "startup_reconcile"):
        events = store.rows("SELECT data FROM events WHERE run=? AND stage=? ORDER BY id",
                            (run, stage))
        for event in events:
            lines.append(f"- {stage} · {markdown(json.dumps(json.loads(event['data']),
                                                            ensure_ascii=False))}")
    lines.extend(["", tr("历史比较只使用本轮启动时冻结的快照；本轮新提交的事实只进入下轮快照。"),
                  tr("技术故障、延期和取消不代表研究结论。")])
    return "\n".join(lines)
