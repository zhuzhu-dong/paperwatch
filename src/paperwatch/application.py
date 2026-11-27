import asyncio
import json
import time
from datetime import UTC, datetime

from .discovery import discover, exact, fixtures
from .domain import Paper, TopicDraft
from .research import compare, investigate, reserve, triage
from .storage import dump, new_id
from .tools import Auth, Gateway, Limit, Model, ToolError


class Busy(Exception):
    pass


class Application:
    def __init__(self, store):
        self.store = store
        self.tasks = {}
        self.stops = {}
        store.execute("UPDATE runs SET status='interrupted',ended=CURRENT_TIMESTAMP "
                      "WHERE status='running'")

    def start(self, topic_id, mode, target=None):
        revision, topic = self.store.topic(topic_id)
        active = self.store.rows("SELECT id,topic FROM runs WHERE status='running'")
        if active:
            if active[0]["topic"] != topic_id:
                raise Busy("Another topic is running")
            return active[0]["id"]
        model = Model.from_env()
        run = new_id()
        self.store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                           (run, topic_id, revision, mode, "running"))
        self.tasks[run] = asyncio.create_task(self.run(run, topic_id, revision, topic, mode,
                                                      target, model))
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

    async def draft(self, intent, budget):
        from .domain import Topic
        model = Model.from_env()
        limits = Topic.model_construct(max_seconds=40, max_http=0, max_requests=2, max_cost=budget)
        gateway = Gateway(self.store, new_id(), limits, model)
        return await gateway.ask("topic_draft", "Draft research questions and arXiv queries. "
            "Assign distinct rq_id values such as rq1 and use those IDs in query rq_ids. "
            "Give English search phrases in term_groups (AND between groups, OR within). "
            "Use at most 3 questions and 3 queries. Each query has 1–3 groups, each with "
            "at most 4 phrases. Keep requirements and priority to at most 4 entries per RQ. "
            "Use one RQ for one research goal; split only when the user asks distinct questions. "
            "Requirements are hard gates. Include only conditions the user explicitly makes "
            "mandatory, with each condition stated once. Treat 'prefer' and requests for "
            "explanatory detail as priority, never as requirements. In exploratory mode "
            "leave requirements empty unless the user states a hard gate. Describe "
            "substantively related adjacent work in relevance_criteria. Move tentative "
            "preferences to pending_confirmations. Keep RQ-specific scope in its requirements; "
            "use exclusions only for explicit exclusions that apply to the entire topic.",
            {"intent": intent}, TopicDraft)

    async def run(self, run, topic_id, revision, topic, mode, target, model,
                  abstract_only=False):
        store = self.store
        gateway = Gateway(store, run, topic, model)
        gateway.use_fixture = mode == "fixture"
        fixed_source = fixtures if gateway.use_fixture else exact
        start = datetime.now(UTC)
        status = "completed"
        version_results = {}
        sources = {}

        def save(paper, state, details):
            version_results[paper.version] = state
            store.item(run, paper.version, state, {
                "paper": paper.model_dump(), **details,
                "discovery_sources": sources.get(paper.version, []),
            })

        async def process(paper, initial, deep, snapshot, seed=False):
            try:
                result, repair_used = await investigate(gateway, paper, initial, deep)
                if not seed and not abstract_only:
                    result["comparison"] = await compare(gateway, paper, result, snapshot, repair_used)
                save(paper, "verified", {**result, "origin": "seed" if seed else mode})
            except Auth:
                raise
            except Limit as exc:
                save(paper, "deferred", {"reason": str(exc)})
            except ToolError as exc:
                save(paper, "error", {"reason": str(exc)})

        async def screen(paper):
            try:
                gateway.event("screen_candidate", version=paper.version,
                              sources=sources.get(paper.version, []))
                return await triage(gateway, paper)
            except Auth:
                raise
            except Limit as exc:
                save(paper, "deferred", {"reason": str(exc)})
            except ToolError as exc:
                save(paper, "error", {"reason": str(exc)})

        try:
            gateway.event("run_started", mode=mode, revision=revision, model=model.name,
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
                    initial = await screen(paper)
                    if initial:
                        await process(paper, initial, True, [], seed=True)
            elif mode != "retry" and seed_ids:
                gateway.event("seeds_deferred", versions=seed_ids,
                              reason="Reserved resources for candidate investigation")
            snapshot = store.history(topic_id, topic)
            store.execute("UPDATE runs SET snapshot=? WHERE id=?", (dump(snapshot), run))
            gateway.event("snapshot", members=len(snapshot))
            checkpoints = []
            if mode == "live":
                base, expanded, checkpoints, sources = await discover(gateway, revision, start)
                # Recover work deferred by earlier runs with the same configuration.
                pending = store.rows("""
                    SELECT version,result FROM (
                        SELECT i.version,i.status,i.result,ROW_NUMBER() OVER
                        (PARTITION BY i.version ORDER BY i.rowid DESC) AS seq
                        FROM items i JOIN runs r ON r.id=i.run
                        WHERE r.revision=? AND r.mode='live' AND r.id<>?
                    ) WHERE seq=1 AND status='deferred' ORDER BY version
                """, (revision, run))
                pending_papers = {}
                for row in pending:
                    version = row["version"]
                    prior = json.loads(row["result"])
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
            ranked, reused = [], []
            fresh = {}
            for paper in candidates.values():
                if paper.version in version_results:
                    continue
                prior = store.rows("""
                    SELECT i.result FROM items i JOIN runs r ON r.id=i.run
                    WHERE i.version=? AND r.revision=? AND r.mode=?
                    AND i.status='verified' ORDER BY i.rowid DESC LIMIT 1
                """, (paper.version, revision, mode)) if mode != "retry" else []
                if prior:
                    cached = json.loads(prior[0]["result"])
                    if cached["paper"] == paper.model_dump():
                        reused.append((paper, cached))
                        continue
                fresh[paper.version] = paper
            if mode == "live":
                expanded_slots = [v for v in expanded if v in fresh][:min(2, topic.max_candidates)]
                expanded_only = set(expanded) | {
                    v for v in pending_papers if v not in base and sources.get(v)
                    and all(source["origin"] == "expanded" for source in sources[v])
                }
                pending_slots = [v for v in pending_papers if v in fresh and v not in expanded_only]
                ordered = sorted(fresh, key=lambda v: (v not in expanded_only,
                                 fresh[v].updated or "", v), reverse=True)
                priority = pending_slots[:topic.max_candidates - len(expanded_slots)]
                order = dict.fromkeys(priority + expanded_slots + ordered)
            else:
                order = fresh
            for index, version in enumerate(order):
                paper = fresh[version]
                if index >= topic.max_candidates or not reserve(gateway, 4, 15):
                    save(paper, "deferred", {"reason": "Initial screening capacity"})
                    continue
                initial = await screen(paper)
                if initial:
                    ranked.append((paper, initial))
            ranked.sort(key=lambda pair: (pair[1].signal == "clear_negative",
                                          not pair[1].depth_needed, not pair[1].high_priority))
            deep_used = 0
            for paper, initial in ranked:
                if not reserve(gateway, 1, 2):
                    save(paper, "deferred", {"reason": "Verification capacity"})
                    continue
                deep = (not abstract_only and initial.signal != "clear_negative" and initial.depth_needed
                        and deep_used < topic.max_deep and reserve(gateway, 2, 12, 1))
                deep_used += int(deep)
                await process(paper, initial, deep, snapshot)
            for paper, cached in reused:
                if not abstract_only:
                    cached["comparison"] = await compare(gateway, paper, cached, snapshot, False)
                save(paper, "verified", cached)
                gateway.event("facts_reused", version=paper.version)
            if (any(state != "verified" for state in version_results.values())
                    or any(checkpoint[3] for checkpoint in checkpoints)):
                status = "partial"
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
        except (Auth, ToolError) as exc:
            status = "error"
            gateway.event("run_error", reason=str(exc))
        except Exception as exc:
            status = "error"
            gateway.event("run_error", reason=type(exc).__name__)
        finally:
            requested = self.stops.pop(run, None)
            if requested is not None:
                gateway.event("stopped", elapsed_ms=round((time.monotonic() - requested) * 1000))
            store.execute("UPDATE runs SET status=CASE WHEN cancel=1 THEN 'cancelled' ELSE ? END,"
                          "ended=CURRENT_TIMESTAMP WHERE id=?", (status, run))


def brief(store, run):
    from html import escape
    from urllib.parse import quote

    def markdown(text):
        line = escape(" ".join(str(text).split()), quote=False)
        return "".join("\\" + character if character in "\\[]*_!`|~:#" else character
                       for character in line)

    state = store.rows("SELECT status,snapshot FROM runs WHERE id=?", (run,))[0]
    history = {entry["id"]: entry for entry in json.loads(state["snapshot"] or "[]")}
    lines = ["# PaperWatch 阅读简报", "", f"运行状态：{state['status']}", "",
             "结论限于本轮访问的证据和课题历史。", ""]
    rows = store.results(run)
    for row in rows:
        result = row["result"]
        paper = result["paper"]
        version = quote(paper["version"], safe="/")
        lines.extend([f"## [{markdown(paper['title'])}](https://arxiv.org/abs/{version})", ""])
        for source in result.get("discovery_sources", []):
            rq_ids = ", ".join(source["rq_ids"])
            lines.append(f"- 发现来源 · {source['origin']} · "
                         f"{markdown(rq_ids)} · {markdown(source['query'])}")
        if row["status"] != "verified":
            lines.extend([f"{row['status']} · {markdown(result['reason'])}", ""])
            continue
        lines.extend([f"{result['decision']} · {result['priority'] or '—'} · "
                      f"{result['evidence_status']} · {markdown(result['reason'])}", ""])
        for gap in result.get("unresolved_gaps", []):
            lines.append(f"- 待核实 · {markdown(gap)}")
        for fact in result["facts"]:
            label = "裁决依据 · " if fact.get("decision_basis") else ""
            lines.append(f"- {label}{markdown(fact['statement'])}")
            for evidence in fact["evidence"]:
                page = evidence["page_index"]
                link = f"https://arxiv.org/pdf/{version}#page={page+1}" if page is not None else (
                    f"https://arxiv.org/abs/{version}")
                label = f"PDF 第 {page+1} 页" if page is not None else evidence["field"]
                lines.append(f"  - [{label}]({link}) [{evidence['start']}, {evidence['end']}) "
                             f"`{evidence['source_hash']}` · {markdown(evidence['quote'])}")
        comparison = result["comparison"]
        lines.extend(["", f"历史比较 · {comparison['status']}", ""])
        for delta in comparison["deltas"]:
            lines.append(f"- {markdown(delta['rationale'])}")
            for fact_id in delta["baseline_ids"]:
                fact = history[fact_id]
                lines.append(f"  - [历史依据](https://arxiv.org/abs/{quote(fact['version'], safe='/')}) "
                             f"{markdown(fact['statement'])}")
                for evidence in fact["evidence"]:
                    page = evidence["page_index"]
                    source = (f"https://arxiv.org/pdf/{quote(fact['version'], safe='/')}#page={page+1}"
                              if page is not None else f"https://arxiv.org/abs/{fact['version']}")
                    lines.append(f"    - [原文]({source}) · {markdown(evidence['quote'])}")
        referenced = {f["id"]: {**f, "version": paper["version"]} for f in result["facts"]}
        deltas_by_index = {delta["index"]: delta for delta in comparison["deltas"]}
        for suggestion in comparison["suggestions"]:
            baseline = suggestion.get("kind") == "baseline"
            if baseline:
                rq_id = suggestion["rq_id"]
                rq = result.get("questions", {}).get(rq_id, {}).get("text", rq_id)
                lines.append(f"- **候选基线 · {markdown(rq)}**")
                lines.append(f"  - 对照做法 · {markdown(suggestion['text'])}")
                for index in suggestion["delta_indices"]:
                    delta = deltas_by_index[index]
                    lines.append(f"  - 支持此对照的差异 · {markdown(delta['rationale'])}")
                    for side, ids, facts in (("当前论文", delta["current_ids"], referenced),
                                             ("历史论文", delta["baseline_ids"], history)):
                        for fact_id in ids:
                            fact = facts[fact_id]
                            paper_version = quote(fact["version"], safe="/")
                            pages = dict.fromkeys(e["page_index"] + 1 for e in fact["evidence"]
                                                  if e["page_index"] is not None)
                            links = ", ".join(
                                f"[第 {page} 页](https://arxiv.org/pdf/{paper_version}#page={page})"
                                for page in pages)
                            if not links:
                                links = f"[摘要](https://arxiv.org/abs/{paper_version})"
                            lines.append(f"    - {side} · {markdown(fact['statement'])} · {links}")
            else:
                lines.append(f"- 阅读或复现建议 · {markdown(suggestion['text'])}")
                for fact_id in suggestion["claim_ids"]:
                    fact = referenced.get(fact_id) or history[fact_id]
                    lines.append(f"  - [依据](https://arxiv.org/abs/{quote(fact['version'], safe='/')}) · "
                                 f"{markdown(fact['statement'])}")
            for kind, field in ((("控制条件" if baseline else "适用条件"), "conditions"),
                                (("待验证" if baseline else "未知"), "unknowns")):
                if suggestion[field]:
                    lines.append(f"  - {kind} · {markdown('；'.join(suggestion[field]))}")
        lines.append("")
    lines.extend(["## 来源覆盖", ""])
    for event in store.rows("SELECT data FROM events WHERE run=? AND stage='discovery' ORDER BY id",
                            (run,)):
        s = json.loads(event["data"])
        lines.append(f"- {s['origin']} · {s['coverage']} · {markdown(s['query'])} · "
                     f"{s['start']} 至 {s['end']} · {len(s['versions'])} 篇 · {s['reason']}")
        if s.get("rationale"):
            lines.append(f"  - 扩展原因 · {markdown(s['rationale'])}")
    return "\n".join(lines)
