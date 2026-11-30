import asyncio
import hashlib
import json
from datetime import UTC, datetime, timedelta
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from paperwatch.application import Application, brief
from paperwatch.discovery import discover, query_text, scan
from paperwatch.domain import Expansion, Paper, Proposal, Query, ReadingCard, Relevance, RuleMatch, Topic, Triage, Verification
from paperwatch.evidence import locate, normalize, search
from paperwatch.research import compare, decide, investigate, metadata
from paperwatch.storage import SCHEMA_VERSION, Store, dump, paper_key, question_key
from paperwatch.tools import Gateway, Limit, ToolError
from functools import partial
from paperwatch.web import create_app, due_topics


workspace_app = partial(create_app, require_login=False)


def topic():
    return Topic.model_validate_json(Path("fixtures/prm-topic.json").read_text(encoding="utf-8"))


def paper():
    return Paper(version="2401.15064v1", title="Fixture", abstract="We score each step.",
                 updated="2026-11-27T10:00:00Z", categories=["cs.AI"])


def test_proposal_reading_is_optional_and_strict():
    assert Proposal(claims=[], gap=None, search=None).reading is None
    assert ReadingCard().method.text is None
    card = Proposal.model_validate({
        "claims": [], "gap": None, "gap_rq_ids": [], "search": None,
        "reading": {"method": {"text": "Rank candidates", "claim_indices": [0]}},
    })
    assert card.reading.method.text == "Rank candidates"
    assert card.reading.baseline.text is None
    base = {"claims": [], "gap": None, "search": None}
    for reading in (
        {"method": {"text": "x", "extra": 1}},
        {"method": {"text": "x" * 301}},
        {"method": {"text": "x", "claim_indices": list(range(9))}},
    ):
        with pytest.raises(ValueError):
            Proposal.model_validate({**base, "reading": reading})


def test_triage_accepts_proposal_without_reading():
    first = Triage(signal="clear_negative", depth_needed=False, high_priority=False,
                   proposal=Proposal(claims=[], gap=None, search=None))
    assert first.proposal.reading is None


def test_pdf_positions():
    text = normalize(" An  oﬃcial\u00ad score  controls selection. ")
    hit, = search(["unrelated", text], "score")
    assert hit.page_index == 1
    assert text[hit.start:hit.end] == hit.quote
    assert hit.source_hash == hashlib.sha256(text.encode()).hexdigest()


def test_pdf_search_handles_unpaired_surrogate():
    text = normalize("An action \ud835 score guides selection.")
    hit, = search([text], "score")
    assert hit.quote == "An action \ufffd score guides selection."
    assert hit.source_hash == hashlib.sha256(text.encode()).hexdigest()
    assert normalize("\ud835\udc00") == "\U0001d400"


def test_publish_baseline_from_independently_verified_entries(tmp_path):
    async def run():
        store = Store(tmp_path / "state.sqlite")
        gateway = Gateway(store, "run", topic())
        current = {"id": "current", "rq_ids": ["rq1"], "statement": "Scores prefixes",
                   "evidence": [locate("Scores prefixes", "pdf", page=2).model_dump()]}
        historical = {"id": "prior", "rq_ids": ["rq1"], "statement": "Scores partial transcripts",
                      "version": "2401.15065v1",
                      "evidence": [locate("Scores partial transcripts", "pdf", page=4).model_dump()]}
        delta = {"rq_id": "rq1", "rationale": "Different scored units", "current_ids": ["current-0"],
                 "baseline_ids": ["history-0"]}
        suggestion = {"rq_id": "rq1", "kind": "baseline", "text": "Swap the scorer",
                      "claim_ids": ["current-0", "history-0"], "conditions": ["Same search budget"],
                      "unknowns": ["Input compatibility"]}

        async def ask(stage, _, data, schema, **kwargs):
            if stage == "compare":
                return schema.model_validate({
                    "deltas": [delta, delta, delta],
                    "suggestions": [{**suggestion, "delta_indices": [i]} for i in range(3)],
                    "history_query": None,
                })
            assert [d["id"] for d in data["comparison"]["deltas"]] == [
                "delta-0", "delta-1", "delta-2",
            ]
            return schema.model_validate({
                "deltas": [{"id": ref, "verdict": "supported"}
                           for ref in ("delta-2", "unknown", "delta-0", "delta-0")],
                "suggestions": [{"id": f"suggestion-{i}", "verdict": "supported"}
                                for i in (2, 0, 1)],
                "repair_side": None, "repair_query": None,
            })

        gateway.ask = ask
        comparison = await compare(gateway, paper(), {"facts": [current]}, [historical], False)
        assert [d["index"] for d in comparison["deltas"]] == [2]
        assert comparison["deltas"][0]["baseline_ids"] == ["prior"]
        assert [s["delta_indices"] for s in comparison["suggestions"]] == [[2]]
        assert store.rows("SELECT 1 FROM events WHERE stage='comparison_verdict_alignment'")

        store.execute("INSERT INTO runs(id,status,snapshot) VALUES ('run','running',?)",
                      (dump([historical]),))
        store.item("run", paper().version, "verified", {
            "paper": paper().model_dump(), "decision": "include", "priority": "normal",
            "reason": "Verified", "evidence_status": "complete", "facts": [current],
            "questions": {"rq1": {"text": "Which unit is scored?"}}, "comparison": comparison,
        })
        body = brief(store, "run")
        card = body.split("**候选基线", 1)[1]
        assert "Which unit is scored?" in card
        assert "2401.15064v1#page=3" in card and "2401.15065v1#page=5" in card
        assert "控制条件 · Same search budget" in card
        assert "待验证 · Input compatibility" in card

    asyncio.run(run())


@pytest.mark.parametrize("forged,search,supported,verdict", [
    (False, "score action", True, "satisfied"), (True, "score action", True, "satisfied"),
    (False, None, True, "satisfied"), (False, None, False, "satisfied"),
    (False, None, True, "not_triggered"),
])
def test_fulltext_changes_verified_decision(tmp_path, monkeypatch, forged, search, supported, verdict):
    async def run():
        async def fetch(gateway, candidate):
            return ["We select the next action by ranking candidates with the process score."]

        monkeypatch.setattr("paperwatch.research.fetch_pages", fetch)
        candidate = paper()
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        first = Triage(signal="possible_match", depth_needed=True, high_priority=True,
                       proposal=Proposal(claims=[], gap="Does score control actions?",
                                         gap_rq_ids=["rq1"], search=search))

        async def ask(stage, instruction, data, schema, **kwargs):
            if stage == "analyze":
                evidence = next(e for e in data["evidence"] if e["field"] == "pdf")
                return Proposal.model_validate({
                    "claims": [{"statement": "Process scores rank candidate actions.",
                                "evidence_ids": ["bad" if forged else evidence["id"]]}],
                    "gap": None, "search": None})
            return Verification(claims=["supported" if supported else "insufficient"],
                                repair_search=None, rules=[
                RuleMatch(id="R1.1", verdict=verdict, claim_indices=[0])],
                relevance=[Relevance(id="rq1", verdict="supported", claim_indices=[0],
                                     high_priority=True)])

        gateway.ask = ask
        if forged:
            with pytest.raises(ToolError, match="Unauthorized evidence"):
                await investigate(gateway, candidate, first, True)
        else:
            result, repaired = await investigate(gateway, candidate, first, True)
            assert not repaired
            if supported and verdict == "satisfied":
                assert result["decision"] == "include"
                assert result["facts"][0]["evidence"][0]["field"] == "pdf"
                assert result["facts"][0]["decision_basis"]
                assert result["unresolved_gaps"] == []
            else:
                assert result["decision"] == "review"
                assert result["rules"]["R1.1"] == "unknown"
                if not supported:
                    assert result["facts"] == []
                assert result["unresolved_gaps"]
            assert metadata(candidate)[1].field == "abstract"
            event, = gateway.store.rows("SELECT data FROM events WHERE stage='search_fulltext'")
            assert ('"origin":"gap_fallback"' in event["data"]) == (search is None)
    asyncio.run(run())


def test_partial_scan_keeps_original_window(tmp_path, monkeypatch):
    async def run():
        async def incomplete(*args, **kwargs):
            raise ToolError("source failed")

        monkeypatch.setattr("paperwatch.discovery.page", incomplete)
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        papers, checkpoint = await scan(gateway, "revision", ["feedback"], datetime.now(UTC))
        assert not papers
        assert checkpoint[2] is None and checkpoint[3]
        event = gateway.store.rows("SELECT data FROM events WHERE stage='discovery'")[0]
        assert json.loads(event["data"])["rq_ids"] == ["rq1"]
    asyncio.run(run())


def test_startup_failure_releases_running_slot(tmp_path, monkeypatch):
    from decimal import Decimal
    from paperwatch.tools import Model

    async def run():
        store = Store(tmp_path / "state.sqlite")
        ids = store.save_topic(topic())
        app = Application(store)
        model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
        monkeypatch.setattr(Model, "from_store", classmethod(lambda cls, store: model))

        def failed_estimate(*_args):
            raise RuntimeError("estimate failed")

        monkeypatch.setattr("paperwatch.application.estimate", failed_estimate)
        run_id = app.start(ids["topic_id"], "live")
        await app.tasks[run_id]
        row = store.rows("SELECT status,ended FROM runs WHERE id=?", (run_id,))[0]
        assert row["status"] == "error" and row["ended"]
        event = store.rows("SELECT data FROM events WHERE run=? AND stage='run_error'", (run_id,))
        assert event and json.loads(event[0]["data"])["reason"] == "RuntimeError"
        assert not store.rows("SELECT id FROM runs WHERE status='running'")
    asyncio.run(run())


def test_crowded_scan_reaches_older_pages_without_claiming_complete(tmp_path, monkeypatch):
    async def run():
        end = datetime(2026, 11, 30, tzinfo=UTC)
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        offsets = []

        async def crowded(_gateway, **params):
            offset = params["start"]
            offsets.append(offset)
            count = max(0, min(50, 320 - offset))
            return [paper().model_copy(update={"version": f"2611.{i:05d}v1",
                                               "updated": "2026-11-29T00:00:00Z"})
                    for i in range(offset, offset + count)]

        monkeypatch.setattr("paperwatch.discovery.page", crowded)
        first, checkpoint = await scan(gateway, "revision", ["feedback"], end)
        assert len(first) == 200 and checkpoint[3]
        gateway.store.execute("INSERT INTO scans VALUES (?,?,?,?)", checkpoint)
        offsets.clear()
        second, checkpoint = await scan(gateway, "revision", ["feedback"], end)
        assert offsets == [0, 150, 200, 250]
        assert "2611.00299v1" in second
        assert checkpoint[3]  # earlier pages may have shifted between requests
        gateway.store.execute("INSERT OR REPLACE INTO scans VALUES (?,?,?,?)", checkpoint)
        offsets.clear()
        third, checkpoint = await scan(gateway, "revision", ["feedback"], end)
        assert offsets[:2] == [0, 250]
        assert "2611.00319v1" in third
        assert checkpoint[3]  # reaching the end across runs is not a full snapshot
        event = json.loads(gateway.store.rows("SELECT data FROM events WHERE stage='discovery' ORDER BY id DESC LIMIT 1")[0]["data"])
        assert event["coverage"] == "partial"
    asyncio.run(run())


def test_resumed_scan_preserves_progress_after_source_failure(tmp_path, monkeypatch):
    async def run():
        end = datetime(2026, 11, 30, tzinfo=UTC)
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        rendered = query_text(["feedback"], gateway.topic.categories)
        pending = json.dumps({"start": "2026-11-01T00:00:00+00:00", "offset": 150})
        gateway.store.execute("INSERT INTO scans VALUES (?,?,?,?)", ("revision", rendered, None, pending))

        async def fail_on_resume(_gateway, **params):
            if params["start"]:
                raise ToolError("source unavailable")
            return [paper().model_copy(update={"version": f"2611.{i:05d}v1",
                                               "updated": "2026-11-29T00:00:00Z"})
                    for i in range(50)]

        monkeypatch.setattr("paperwatch.discovery.page", fail_on_resume)
        _, checkpoint = await scan(gateway, "revision", ["feedback"], end)
        assert json.loads(checkpoint[3]) == json.loads(pending)
        event = json.loads(gateway.store.rows("SELECT data FROM events WHERE stage='discovery'")[0]["data"])
        assert event["coverage"] == "partial" and event["reason"] == "source_unavailable"
    asyncio.run(run())


def test_rq_query_and_expansion_provenance(tmp_path, monkeypatch):
    async def run():
        config = topic().model_dump(mode="json")
        config["queries"] = [{"rq_ids": ["rq1"], "term_groups": [["step score", "step reward"],
                                                                 ["beam search"]]}]
        confirmed = Topic.model_validate(config)
        fixed = confirmed.queries[0]
        assert isinstance(fixed, Query)
        rendered = query_text(fixed, confirmed.categories)
        assert '(all:"step score" OR all:"step reward") AND (all:"beam search")' in rendered
        assert query_text(["old", "list"], ["cs.AI"]) == '(all:"old" OR all:"list") AND (cat:cs.AI)'
        bad = confirmed.model_dump()
        bad["queries"][0]["rq_ids"] = ["missing"]
        with pytest.raises(ValueError, match="configured RQ"):
            Topic.model_validate(bad)

        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", confirmed)
        end = datetime.now(UTC)
        shared = paper().model_copy(update={"updated": end.isoformat(), "categories": ["cs.AI"]})
        added = shared.model_copy(update={"version": "2401.15065v1"})

        async def page(_, *, stage, **params):
            if stage == "arxiv_base":
                assert params["search_query"] == rendered
                return [shared]
            assert '(all:"value guided decoding")' in params["search_query"]
            return [shared, added]

        async def ask(stage, _, data, schema, **kwargs):
            assert stage == "expand"
            assert data["candidates"] == [{"title": shared.title, "abstract": shared.abstract}]
            return Expansion.model_validate({"queries": [
                {**fixed.model_dump(), "rationale": "Duplicate"},
                {"rq_ids": ["rq1"], "term_groups": [["value guided decoding"]],
                 "rationale": "Covers papers that call the score a search value"},
            ]})

        monkeypatch.setattr("paperwatch.discovery.page", page)
        gateway.ask = ask
        base, expanded, checkpoints, sources = await discover(gateway, "rev", end)
        assert set(base) == {shared.version}
        assert set(expanded) == {added.version}
        assert [s["origin"] for s in sources[shared.version]] == ["base", "expanded"]
        assert sources[added.version][0]["rq_ids"] == ["rq1"]
        assert checkpoints == [("rev", rendered, end.isoformat(), None)]

    asyncio.run(run())


@pytest.mark.parametrize("backlog", [False, True])
def test_expanded_candidate_gets_screening_slot(tmp_path, monkeypatch, backlog):
    from decimal import Decimal
    from paperwatch.tools import Model

    async def run():
        store = Store(tmp_path / "state.sqlite")
        config = topic().model_copy(update={"max_candidates": 3, "seeds": []})
        topic_ids = store.save_topic(config)
        revision = topic_ids["revision_id"]
        topic_id = topic_ids["topic_id"]
        application = Application(store)
        base = paper()
        newer = base.model_copy(update={"version": "2401.15065v1", "updated": "2026-11-28T00:00:00Z"})
        extra = base.model_copy(update={"version": "2401.15066v1", "updated": "2026-11-26T00:00:00Z"})
        second = extra.model_copy(update={"version": "2401.15067v1"})
        overflow = extra.model_copy(
            update={"version": "2401.15068v1", "updated": "2026-11-28T12:00:00Z"})
        source = {"origin": "expanded", "query": "test", "rq_ids": ["rq1"]}
        if backlog:
            store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                          ("prior", topic_id, revision, "live", "running"))
            store.item("prior", overflow.version, "deferred",
                       {"paper": overflow.model_dump(),
                        "questions": {q.rq_id: q.model_dump() for q in config.questions},
                        "discovery_sources": [source]})
            store.execute("UPDATE runs SET status='partial' WHERE id='prior'")
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", topic_id, revision, "live", "running"))

        async def discover(*_):
            expanded = {p.version: p for p in ((extra, second) if backlog else
                                                (extra, second, overflow))}
            return {base.version: base, newer.version: newer}, expanded, [], {extra.version: [source]}

        screened = []
        during = []

        async def triage(_, candidate):
            screened.append(candidate.version)
            during.append({row["version"]: row["status"] for row in store.results("run")})
            raise ToolError("Stop after observing initial screening")

        monkeypatch.setattr("paperwatch.application.discover", discover)
        monkeypatch.setattr("paperwatch.application.triage", triage)
        model = Model("https://example.org/chat", "test", "key", Decimal(0), Decimal(0))
        await application.run("run", topic_id, revision, config, "live", None, model)
        expected = ([overflow.version, extra.version, second.version] if backlog else
                    [extra.version, second.version, newer.version])
        assert screened == expected
        assert during[0][expected[0]] == "active"
        results = {row["version"]: row for row in store.results("run")}
        assert results[extra.version]["result"]["discovery_sources"] == [source]
        assert results[base.version]["status"] == "deferred"
        if not backlog:
            assert results[overflow.version]["status"] == "deferred"

    asyncio.run(run())


def test_web_revision_and_origin(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic().model_dump(mode="json")
        assert client.post("/api/topics", json=config, headers={
            "Origin": "https://unexpected.example"}).status_code == 403
        created = client.post("/api/topics", json=config)
        assert created.status_code == 201, created.text
        record = created.json()
        endpoint = "/api/topics/" + record["topic_id"]
        updated = {"expected_revision": record["revision_id"], "patch": config}
        assert client.put(endpoint, json=updated).status_code == 200
        assert client.put(endpoint, json=updated).status_code == 409


def test_stop_blocks_business_commit(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    store.execute("INSERT INTO runs(id,status) VALUES ('run','running')")
    assert store.item("run", "2401.15064v1", "verified", {})
    store.execute("UPDATE runs SET cancel=1 WHERE id='run'")
    assert not store.item("run", "2401.15064v1", "error", {})
    assert store.results("run")[0]["status"] == "verified"


def test_transient_model_failure_retries_once(tmp_path):
    from paperwatch.tools import Transient

    gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
    calls = 0

    async def ask(stage, instruction, data, schema, reserve_followup=0):
        nonlocal calls
        calls += 1
        if calls == 1:
            raise Transient("temporary")
        return Proposal(claims=[], gap=None, search=None)

    gateway._ask = ask
    result = asyncio.run(gateway.ask("triage", "instruction", {}, Proposal))
    assert result.claims == []
    assert calls == 2
    assert gateway.store.rows("SELECT 1 FROM events WHERE stage='transport_retry'")
    with pytest.raises(Transient):
        gateway._ask = lambda *args, **kwargs: (_ for _ in ()).throw(Transient("again"))
        asyncio.run(gateway.ask("triage", "instruction", {}, Proposal))


def test_startup_reconcile_settles_unknown_requests_and_active_items(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    store.execute("INSERT INTO runs(id,status) VALUES ('run','running')")
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("run", "2401.15064v1", "active",
                   dump({"paper": paper().model_dump(), "origin": "live"})))
    store.execute("INSERT INTO requests VALUES (?,?,?,?,?,?,?)",
                  ("req", "run", "triage", "0.01", "started", "0.02", None))
    summary = store.reconcile()
    assert summary == {"runs": 1, "active_items": 1, "unsettled_requests": 1}
    assert store.rows("SELECT status FROM runs")[0]["status"] == "interrupted"
    assert store.rows("SELECT status FROM items")[0]["status"] == "deferred"
    request = store.rows("SELECT status,cost FROM requests")[0]
    assert request == {"status": "remote_status_unknown", "cost": "0.01"}
    event = store.rows("SELECT data FROM events WHERE stage='startup_reconcile'")[0]
    assert json.loads(event["data"]) == {"active_items": 1, "unsettled_requests": 1}
    assert Application(store).reconciled == {
        "runs": 0, "active_items": 0, "unsettled_requests": 0}


def test_schedule_persists_across_reopen_and_detects_due(tmp_path):
    path = tmp_path / "state.sqlite"
    store = Store(path)
    config = topic().model_copy(update={"interval_minutes": 30})
    ids = store.save_topic(config)
    now = datetime(2026, 1, 1, tzinfo=UTC)
    due = store.schedule_due(ids["topic_id"], ids["revision_id"], 30,
                             now - timedelta(minutes=31))
    assert due <= now
    reopened = Store(path)
    assert due_topics(reopened, now) == [(ids["topic_id"], ids["revision_id"], 30)]
    reopened.advance_schedule(ids["topic_id"], ids["revision_id"], 30, now)
    assert due_topics(reopened, now) == []
    assert due_topics(reopened, now + timedelta(minutes=31)) == [
        (ids["topic_id"], ids["revision_id"], 30)]
    changed = reopened.save_topic(config, ids["topic_id"], ids["revision_id"])
    assert due_topics(reopened, now + timedelta(minutes=62)) == []
    assert reopened.rows("SELECT revision,next_due FROM schedule")[0]["revision"] == changed["revision_id"]


def test_empty_model_budget_denies_before_network(tmp_path):
    from decimal import Decimal
    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    model = Model("https://example.org", "model", "secret", Decimal("10000"), Decimal("10000"))
    gateway = Gateway(store, "run", topic(), model)
    with pytest.raises(Limit):
        asyncio.run(gateway.ask("test", "trial", {}, Proposal))
    assert not store.rows("SELECT * FROM requests")


def test_parser_subprocess_and_local_fixture(tmp_path, monkeypatch):
    from pypdf import PdfWriter

    from paperwatch.evidence import fetch_pages

    monkeypatch.setenv("PAPERWATCH_FIXTURE_DIR", str(tmp_path))
    gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
    gateway.use_fixture = True
    writer = PdfWriter()
    writer.add_blank_page(width=72, height=72)
    writer.write(tmp_path / f"{paper().version}.pdf")
    assert asyncio.run(fetch_pages(gateway, paper())) == [""]
    assert gateway.http_count == 0


def test_cancel_active_task(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.application import Application
    from paperwatch.tools import Model

    async def run():
        store = Store(tmp_path / "state.sqlite")
        service = Application(store)
        ids = store.save_topic(topic())
        began = asyncio.Event()
        released = asyncio.Event()

        async def source(*_args):
            began.set()
            try:
                await asyncio.Event().wait()
            finally:
                released.set()

        monkeypatch.setattr("paperwatch.application.fixtures", source)
        monkeypatch.setattr(Model, "from_env", lambda: Model(
            "https://example.org", "test", "unused", Decimal(0), Decimal(0)))
        run_id = service.start(ids["topic_id"], "fixture")
        task = service.tasks[run_id]
        await asyncio.wait_for(began.wait(), 2)
        service.stop(run_id)
        await asyncio.wait_for(task, 2)
        assert released.is_set()
        assert store.rows("SELECT status FROM runs")[0]["status"] == "cancelled"
        assert [e["stage"] for e in store.rows("SELECT stage FROM events ORDER BY id")][-3:] == [
            "cancel_requested", "stopped", "run_terminated"]
        terminated = store.rows("SELECT data FROM events WHERE stage='run_terminated'")[0]
        assert json.loads(terminated["data"])["reason"] == "cancelled"

    asyncio.run(run())


def test_cancel_terminates_parser_process(tmp_path, monkeypatch):
    import sys

    from paperwatch.evidence import fetch_pages

    async def run():
        candidate = paper()
        monkeypatch.setenv("PAPERWATCH_FIXTURE_DIR", str(tmp_path))
        (tmp_path / f"{candidate.version}.pdf").write_bytes(b"%PDF-synthetic")
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        gateway.use_fixture = True
        spawned = asyncio.Event()
        create = asyncio.create_subprocess_exec
        processes = []

        async def spawn(*_args, **kwargs):
            process = await create(sys.executable, "-c", "import time; time.sleep(60)", **kwargs)
            processes.append(process)
            spawned.set()
            return process

        monkeypatch.setattr("paperwatch.evidence.asyncio.create_subprocess_exec", spawn)
        task = asyncio.create_task(fetch_pages(gateway, candidate))
        await asyncio.wait_for(spawned.wait(), 5)
        task.cancel()
        with pytest.raises(asyncio.CancelledError):
            await asyncio.wait_for(task, 5)
        assert processes[0].returncode is not None

    asyncio.run(run())


def test_source_denies_nonpublic_address_before_connect(monkeypatch):
    from paperwatch.tools import public_get

    async def run():
        async def resolve(*args, **kwargs):
            return [(None, None, None, "", ("127.0.0.1", 443))]

        monkeypatch.setattr(asyncio.get_running_loop(), "getaddrinfo", resolve)
        with pytest.raises(ToolError, match="Source address denied"):
            await public_get("https://export.arxiv.org/api/query", 1024,
                             {"application/atom+xml"}, 2)

    asyncio.run(run())


def test_provider_shortcut_uses_official_deepseek_only(monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Auth, Model

    monkeypatch.delenv("PAPERWATCH_MODEL_URL", raising=False)
    monkeypatch.setenv("DEEPSEEK_API_KEY", "fixture-key")
    monkeypatch.setenv("DEEPSEEK_MODEL", "deepseek-flash")
    monkeypatch.setenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")
    model = Model.from_env()
    assert model.url == "https://api.deepseek.com/chat/completions"
    assert model.price(1_000_000, 1_000_000) == Decimal("1.50")
    monkeypatch.setenv("DEEPSEEK_BASE_URL", "https://example.org")
    with pytest.raises(Auth):
        Model.from_env()


def test_evidence_snippet_stays_sentence_scoped():
    from paperwatch.evidence import snippet

    text = ("Background sentence. " * 30) + "The process score selects the next action. " + (
        "Unrelated sentence. " * 30)
    begin, end = snippet(text, ["score", "selects"])
    quote = text[begin:end]
    assert "The process score selects the next action." in quote
    assert end - begin <= 1000


def test_history_uses_latest_verified_result_per_version(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    question = config.questions[0].model_dump()

    def result(statement, fact_id):
        return {"facts": [{"id": fact_id, "statement": statement, "decision_basis": True,
                           "rq_ids": ["rq1"], "evidence": []}],
                "questions": {"rq1": question}}

    for run, payload in (("old", result("Old association", "f-old")),
                         ("new", result("Latest association", "f-new"))):
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      (run, ids["topic_id"], ids["revision_id"], "fixture", "completed"))
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      (run, "2401.15064v1", "verified", dump(payload)))
    history = store.history(ids["topic_id"], config)
    assert [fact["statement"] for fact in history] == ["Latest association"]


def test_review_exclusion_applies_to_new_versions(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    question = config.questions[0].model_dump()

    def result(statement, fact_id):
        return {"facts": [{"id": fact_id, "statement": statement, "decision_basis": True,
                           "rq_ids": ["rq1"], "evidence": []}],
                "questions": {"rq1": question}}

    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "fixture", "completed"))
    for version, fact_id in (("2401.15064v1", "f1"), ("2401.15064v2", "f2")):
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", version, "verified", dump(result(version, fact_id))))
    store.execute("INSERT INTO reviews VALUES(?,?,?,?,?)",
                  ("r1", ids["topic_id"], "2401.15064v1", "exclude", "{}"))
    assert store.history(ids["topic_id"], config) == []
    store.execute("INSERT INTO reviews VALUES(?,?,?,?,?)",
                  ("r2", ids["topic_id"], "2401.15064v1", "restore", "{}"))
    assert {fact["statement"] for fact in store.history(ids["topic_id"], config)} == {
        "2401.15064v1", "2401.15064v2"}


def test_two_repair_retrievals_are_allowed(tmp_path, monkeypatch):
    async def run():
        async def fetch(gateway, candidate):
            return ["We select the next action using the process score."]

        monkeypatch.setattr("paperwatch.research.fetch_pages", fetch)
        candidate = paper()
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        first = Triage(signal="possible_match", depth_needed=True, high_priority=True,
                       proposal=Proposal(claims=[], gap="Does score control actions?",
                                         gap_rq_ids=["rq1"], search="process score"))
        verifies = 0

        async def ask(stage, instruction, data, schema, **kwargs):
            nonlocal verifies
            if stage == "analyze":
                evidence = next(e for e in data["evidence"] if e["field"] == "pdf")
                return Proposal.model_validate({
                    "claims": [{"statement": "Process scores select actions.",
                                "evidence_ids": [evidence["id"]]}],
                    "gap": None, "search": None})
            verifies += 1
            return Verification(claims=["supported"],
                                repair_search=f"repair query {verifies}" if verifies < 3 else None,
                                rules=[RuleMatch(id="R1.1", verdict="satisfied",
                                                 claim_indices=[0])],
                                relevance=[Relevance(id="rq1", verdict="supported",
                                                     claim_indices=[0], high_priority=True)])

        gateway.ask = ask
        result, repaired = await investigate(gateway, candidate, first, True)
        assert repaired
        assert result["decision"] == "include"
        stages = [row["stage"] for row in gateway.store.rows("SELECT stage FROM events ORDER BY id")]
        assert stages.count("repair") == 2
        assert stages.count("search_fulltext") == 3
        assert len(gateway.store.rows("SELECT data FROM events WHERE stage='repair' "
                                      "AND json_extract(data,'$.round')=2")) == 1

    asyncio.run(run())


def test_wrong_question_id_is_reverified(tmp_path, monkeypatch):
    async def run():
        async def fetch(gateway, candidate):
            return ["We select the next action using the process score."]

        monkeypatch.setattr("paperwatch.research.fetch_pages", fetch)
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        first = Triage(signal="likely_match", depth_needed=True, high_priority=True,
                       proposal=Proposal(claims=[], gap="Does score control actions?",
                                         gap_rq_ids=["rq1"], search="process score"))
        calls = 0

        async def ask(stage, instruction, data, schema, **kwargs):
            nonlocal calls
            if stage == "analyze":
                evidence = next(e for e in data["evidence"] if e["field"] == "pdf")
                return Proposal.model_validate({"claims": [{"statement": "Scores select actions.",
                    "evidence_ids": [evidence["id"]]}], "gap": None, "search": None})
            calls += 1
            return Verification(claims=["supported"], repair_search=None,
                rules=[RuleMatch(id="R1.1", verdict="satisfied", claim_indices=[0])],
                relevance=[Relevance(id="evidence-id" if calls == 1 else "rq1",
                    verdict="supported", claim_indices=[0], high_priority=True)])

        gateway.ask = ask
        result, _ = await investigate(gateway, paper(), first, True)
        assert calls == 2
        assert result["decision"] == "include"
        assert gateway.store.rows("SELECT 1 FROM events WHERE stage='verification_retry'")

    asyncio.run(run())


def test_uncited_positive_verdict_is_reverified(tmp_path, monkeypatch):
    async def run():
        async def fetch(gateway, candidate):
            return ["We select the next action using the process score."]

        monkeypatch.setattr("paperwatch.research.fetch_pages", fetch)
        candidate = paper()
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        first = Triage(signal="likely_match", depth_needed=True, high_priority=True,
                       proposal=Proposal(claims=[], gap="Does score control actions?",
                                         gap_rq_ids=["rq1"], search="process score"))
        verifies = 0

        async def ask(stage, instruction, data, schema, **kwargs):
            nonlocal verifies
            if stage == "analyze":
                evidence = next(e for e in data["evidence"] if e["field"] == "pdf")
                return Proposal.model_validate({
                    "claims": [{"statement": "Process scores select actions.",
                                "evidence_ids": [evidence["id"]]}],
                    "gap": None, "search": None})
            verifies += 1
            anchors = [] if verifies == 1 else [0]
            return Verification(claims=["supported"], repair_search=None,
                                rules=[RuleMatch(id="R1.1", verdict="satisfied",
                                                 claim_indices=anchors)],
                                relevance=[Relevance(id="rq1", verdict="supported",
                                                     claim_indices=anchors,
                                                     high_priority=True)])

        gateway.ask = ask
        result, _ = await investigate(gateway, candidate, first, True)
        assert verifies == 2
        assert result["decision"] == "include"
        assert gateway.store.rows("SELECT 1 FROM events WHERE stage='verification_retry'")

    asyncio.run(run())


def card_proposal(claims, reading):
    return Proposal.model_validate({
        "claims": claims, "gap": None, "search": None, "reading": reading,
    })


def card_verification(claims):
    return Verification(claims=claims, repair_search=None,
                        rules=[RuleMatch(id="R1.1", verdict="satisfied", claim_indices=[0])],
                        relevance=[Relevance(id="rq1", verdict="supported",
                                             claim_indices=[0], high_priority=True)])


def test_decide_fulltext_card_statuses():
    abstract = locate("We score each step.", "abstract")
    pdf = locate("Process scores rank candidate actions.", "pdf", page=2)
    proposal = card_proposal([
        {"statement": "Process scores rank candidate actions.", "evidence_ids": [pdf.id]},
        {"statement": "Baseline uses majority voting.", "evidence_ids": [abstract.id]},
    ], {
        "method": {"text": "Ranks candidates with a process score", "claim_indices": [0]},
        "contribution": {"text": "Uses a baseline", "claim_indices": [1]},
        "baseline": {"text": "No cited claim", "claim_indices": []},
    })
    result = decide(topic(), {"evidence": [abstract, pdf], "proposal": proposal,
                              "verification": card_verification(["supported", "insufficient"])})
    reading = result["reading"]
    assert reading["level"] == "fulltext" and reading["verified"] is False
    method = reading["fields"]["method"]
    assert method["status"] == "verified"
    assert method["fact_ids"] == [result["facts"][0]["id"]]
    assert method["evidence"][0]["field"] == "pdf"
    assert reading["fields"]["contribution"]["status"] == "unsupported"
    assert reading["fields"]["contribution"]["evidence"] == []
    assert reading["fields"]["baseline"]["status"] == "uncited"
    assert reading["missing"] == ["metric", "limitation"]


def test_decide_abstract_card_marks_abstract_only():
    abstract = metadata(paper())[1]
    proposal = card_proposal([
        {"statement": "We score each step.", "evidence_ids": [abstract.id]},
    ], {
        "method": {"text": "Scores steps", "claim_indices": [0]},
        "contribution": {"text": "Improves selection", "claim_indices": []},
    })
    result = decide(topic(), {"evidence": [abstract], "proposal": proposal,
                              "verification": card_verification(["supported"])})
    reading = result["reading"]
    assert reading["level"] == "abstract" and reading["verified"] is False
    method = reading["fields"]["method"]
    assert method["status"] == "abstract_only" and method["evidence"] == []
    assert method["fact_ids"] == [result["facts"][0]["id"]]
    assert reading["fields"]["contribution"]["status"] == "abstract_only"
    assert reading["fields"]["baseline"]["status"] == "uncited"


def test_decide_card_missing_and_verified_flag():
    pdf = locate("Process scores rank candidate actions.", "pdf", page=1)
    proposal = card_proposal([
        {"statement": "Process scores rank candidate actions.", "evidence_ids": [pdf.id]},
    ], {"method": {"text": "Ranks candidates", "claim_indices": [0]}})
    reading = decide(topic(), {"evidence": [pdf], "proposal": proposal,
                               "verification": card_verification(["supported"])})["reading"]
    assert reading["verified"] is True
    assert reading["missing"] == ["contribution", "baseline", "metric", "limitation"]


def test_decide_ignores_out_of_range_claim_indices():
    pdf = locate("Process scores rank candidate actions.", "pdf", page=1)
    proposal = card_proposal([
        {"statement": "Process scores rank candidate actions.", "evidence_ids": [pdf.id]},
    ], {"method": {"text": "Ranks candidates", "claim_indices": [99]}})
    reading = decide(topic(), {"evidence": [pdf], "proposal": proposal,
                               "verification": card_verification(["supported"])})["reading"]
    method = reading["fields"]["method"]
    assert method["status"] == "uncited" and method["fact_ids"] == []


def test_decide_with_scope_contract_separates_relation_and_gate():
    config = topic().model_dump(mode="json")
    config["scope_contracts"] = [{
        "rq_id": config["questions"][0]["rq_id"],
        "central_concept": "process score selects intermediate steps",
        "excluded_families": ["KV cache compression"],
        "central_rules": ["R1.1"],
    }]
    scoped = Topic.model_validate(config)
    pdf = locate("Process scores rank candidate actions.", "pdf", page=1)
    proposal = card_proposal([
        {"statement": "Process scores rank candidate actions.",
         "evidence_ids": [pdf.id]},
    ], {"method": {"text": "Ranks candidates", "claim_indices": [0]}})

    def check(relation):
        verification = Verification.model_validate({
            "claims": ["supported"],
            "rules": [{"id": "R1.1", "verdict": "satisfied", "claim_indices": [0]}],
            "relevance": [{"id": "rq1", "verdict": "supported",
                           "claim_indices": [0], "high_priority": True}],
            "scope": [{"rq_id": "rq1", "relation": relation,
                       "claim_indices": [0]}],
            "counter": [{"rq_id": "rq1", "verdict": "none"}],
            "repair_search": None,
        })
        return decide(scoped, {"evidence": [pdf], "proposal": proposal,
                               "verification": verification})

    adjacent = check("adjacent")
    assert adjacent["decision"] == "skip"
    assert adjacent["rules"]["R1.1"] == "unknown"
    assert adjacent["relatedness"] == {"rq1": "adjacent"}
    assert adjacent["recommendation"]["action"] == "skip"

    core = check("core")
    assert core["decision"] == "include"
    assert core["relatedness"] == {"rq1": "core"}
    assert core["recommendation"]["abstract_only"] is False


def test_investigate_writes_fulltext_reading_from_analyze(tmp_path, monkeypatch):
    async def run():
        async def fetch(gateway, candidate):
            return ["We propose a method that ranks candidates with a process score. "
                    "Compared with majority voting, our method improves MATH accuracy. "
                    "A limitation is the extra search cost."]

        monkeypatch.setattr("paperwatch.research.fetch_pages", fetch)
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        first = Triage(signal="likely_match", depth_needed=True, high_priority=True,
                       proposal=Proposal(claims=[], gap="Does score control actions?",
                                         gap_rq_ids=["rq1"], search="process score"))

        async def ask(stage, instruction, data, schema, **kwargs):
            if stage == "analyze":
                evidence = next(e for e in data["evidence"] if e["field"] == "pdf")
                return Proposal.model_validate({
                    "claims": [{"statement": "Process scores rank candidates.",
                                "evidence_ids": [evidence["id"]]}],
                    "gap": None, "search": None,
                    "reading": {
                        "method": {"text": "Ranks candidates with a process score",
                                   "claim_indices": [0]},
                        "limitation": {"text": "Extra search cost", "claim_indices": []},
                    },
                })
            return Verification(claims=["supported"], repair_search=None,
                                rules=[RuleMatch(id="R1.1", verdict="satisfied",
                                                 claim_indices=[0])],
                                relevance=[Relevance(id="rq1", verdict="supported",
                                                     claim_indices=[0], high_priority=True)])

        gateway.ask = ask
        result, _ = await investigate(gateway, paper(), first, True)
        reading = result["reading"]
        assert reading["level"] == "fulltext"
        assert reading["fields"]["method"]["status"] == "verified"
        assert reading["fields"]["method"]["evidence"][0]["page_index"] == 0
        assert reading["fields"]["limitation"]["status"] == "uncited"

    asyncio.run(run())


def test_investigate_non_deep_writes_abstract_reading(tmp_path):
    async def run():
        candidate = paper()
        abstract = metadata(candidate)[1]
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        first = Triage(signal="possible_match", depth_needed=False, high_priority=False,
                       proposal=Proposal(
                           claims=[{"statement": "We score each step.",
                                    "evidence_ids": [abstract.id]}],
                           gap=None, search=None,
                           reading={"method": {"text": "Scores steps", "claim_indices": [0]}}))

        async def ask(stage, instruction, data, schema, **kwargs):
            assert stage == "verify"
            return Verification(claims=["supported"], repair_search=None,
                                rules=[RuleMatch(id="R1.1", verdict="satisfied",
                                                 claim_indices=[0])],
                                relevance=[Relevance(id="rq1", verdict="supported",
                                                     claim_indices=[0], high_priority=True)])

        gateway.ask = ask
        result, _ = await investigate(gateway, candidate, first, False)
        reading = result["reading"]
        assert reading["level"] == "abstract"
        assert reading["fields"]["method"]["status"] == "abstract_only"
        assert reading["fields"]["method"]["evidence"] == []
        assert reading["fields"]["method"]["fact_ids"] == [result["facts"][0]["id"]]
        assert result["facts"][0]["evidence"][0]["field"] == "abstract"

    asyncio.run(run())


def test_card_section_retrieval_runs_once(tmp_path, monkeypatch):
    async def run():
        async def fetch(gateway, candidate):
            return ["We select the next action using the process score. "
                    "Compared with the baseline, our method improves accuracy. "
                    "A limitation is the extra cost."]

        monkeypatch.setattr("paperwatch.research.fetch_pages", fetch)
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        first = Triage(signal="possible_match", depth_needed=True, high_priority=True,
                       proposal=Proposal(claims=[], gap="Does score control actions?",
                                         gap_rq_ids=["rq1"], search="process score"))
        verifies = 0

        async def ask(stage, instruction, data, schema, **kwargs):
            nonlocal verifies
            if stage == "analyze":
                evidence = next(e for e in data["evidence"] if e["field"] == "pdf")
                return Proposal.model_validate({
                    "claims": [{"statement": "Process scores select actions.",
                                "evidence_ids": [evidence["id"]]}],
                    "gap": None, "search": None})
            verifies += 1
            return Verification(claims=["supported"],
                                repair_search=f"repair query {verifies}" if verifies < 3 else None,
                                rules=[RuleMatch(id="R1.1", verdict="satisfied",
                                                 claim_indices=[0])],
                                relevance=[Relevance(id="rq1", verdict="supported",
                                                     claim_indices=[0], high_priority=True)])

        gateway.ask = ask
        await investigate(gateway, paper(), first, True)
        stores = gateway.store
        events = stores.rows("SELECT data FROM events WHERE stage='card_retrieval'")
        assert len(events) == 1
        assert json.loads(events[0]["data"])["evidence"]
        assert len(stores.rows("SELECT 1 FROM events WHERE stage='search_fulltext'")) == 3

    asyncio.run(run())


def test_deep_without_gap_still_fetches_fulltext(tmp_path, monkeypatch):
    async def run():
        fetched = []

        async def fetch(gateway, candidate):
            fetched.append(candidate.version)
            return ["We propose a method and compare with the baseline. Accuracy improves."]

        monkeypatch.setattr("paperwatch.research.fetch_pages", fetch)
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        first = Triage(signal="possible_match", depth_needed=True, high_priority=False,
                       proposal=Proposal(claims=[], gap=None, search=None))

        async def ask(stage, instruction, data, schema, **kwargs):
            if stage == "analyze":
                return Proposal(claims=[], gap=None, search=None)
            return Verification(claims=[], repair_search=None,
                                rules=[RuleMatch(id="R1.1", verdict="unknown",
                                                 claim_indices=[])],
                                relevance=[Relevance(id="rq1", verdict="insufficient",
                                                     claim_indices=[], high_priority=False)])

        gateway.ask = ask
        result, _ = await investigate(gateway, paper(), first, True)
        assert fetched == [paper().version]
        assert gateway.store.rows("SELECT 1 FROM events WHERE stage='card_retrieval'")
        assert not gateway.store.rows("SELECT 1 FROM events WHERE stage='search_fulltext'")
        assert result["reading"]["level"] == "fulltext"

    asyncio.run(run())


def test_card_retrieval_skipped_without_pages(tmp_path, monkeypatch):
    async def run():
        async def fetch(gateway, candidate):
            raise ToolError("no fulltext")

        monkeypatch.setattr("paperwatch.research.fetch_pages", fetch)
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        first = Triage(signal="possible_match", depth_needed=True, high_priority=False,
                       proposal=Proposal(claims=[], gap="Does score control actions?",
                                         gap_rq_ids=["rq1"], search="process score"))

        async def ask(stage, instruction, data, schema, **kwargs):
            if stage == "analyze":
                return Proposal(claims=[], gap=None, search=None,
                                reading={"method": {"text": "Scores", "claim_indices": []}})
            return Verification(claims=[], repair_search=None,
                                rules=[RuleMatch(id="R1.1", verdict="unknown",
                                                 claim_indices=[])],
                                relevance=[Relevance(id="rq1", verdict="insufficient",
                                                     claim_indices=[], high_priority=False)])

        gateway.ask = ask
        result, _ = await investigate(gateway, paper(), first, True)
        assert not gateway.store.rows("SELECT 1 FROM events WHERE stage='card_retrieval'")
        assert gateway.store.rows("SELECT 1 FROM events WHERE stage='fulltext_unavailable'")
        assert result["reading"]["level"] == "abstract"
        assert result["reading"]["fields"]["method"]["status"] == "abstract_only"

    asyncio.run(run())


def test_sections_caps_and_dedupes():
    from paperwatch.evidence import CARD_HIT_LIMIT, sections

    page = " ".join([
        "Our method approach algorithm architecture pipeline",
        "baseline compare comparison prior work state of the art",
        "dataset benchmark experimental setup",
        "metric evaluation accuracy results",
        "limitation limitations future work drawback",
    ])
    hits = sections([page] * 12)
    assert 0 < len(hits) <= CARD_HIT_LIMIT
    assert len({hit.id for hit in hits}) == len(hits)
    for index, first in enumerate(hits):
        for second in hits[index + 1:]:
            if first.page_index == second.page_index:
                assert not (first.start < second.end and second.start < first.end)


def test_rejected_suggestion_is_rechecked_once(tmp_path):
    async def run():
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        current = {"id": "current", "rq_ids": ["rq1"], "statement": "Scores select actions",
                   "evidence": [locate("Scores select actions", "pdf", page=2).model_dump()]}
        historical = {"id": "prior", "rq_ids": ["rq1"], "statement": "Scores rank solutions",
                      "version": "2401.15065v1",
                      "evidence": [locate("Scores rank solutions", "pdf", page=4).model_dump()]}
        delta = {"rq_id": "rq1", "rationale": "Selection scope differs",
                 "current_ids": ["current-0"], "baseline_ids": ["history-0"]}
        suggestion = {"rq_id": "rq1", "kind": "baseline", "text": "Swap the selector",
                      "claim_ids": ["current-0"], "delta_indices": [0],
                      "conditions": ["Same scorer interface"],
                      "unknowns": ["Which scope is more accurate"]}
        verifications = 0

        async def ask(stage, instruction, data, schema, **kwargs):
            nonlocal verifications
            if stage == "compare":
                return schema.model_validate({"deltas": [delta], "suggestions": [suggestion],
                                              "history_query": None})
            verifications += 1
            verdict = "supported" if verifications > 1 else "insufficient"
            return schema.model_validate({
                "deltas": [{"id": "delta-0", "verdict": "supported"}],
                "suggestions": [{"id": "suggestion-0", "verdict": verdict}],
                "repair_side": None, "repair_query": None})

        gateway.ask = ask
        comparison = await compare(gateway, paper(), {"facts": [current]}, [historical], False)
        assert verifications == 2
        assert comparison["status"] == "compared"
        assert len(comparison["suggestions"]) == 1
        assert gateway.store.rows("SELECT 1 FROM events WHERE stage='comparison_suggestion_reverify'")

    asyncio.run(run())


def test_comparison_simplified_retry_recovers_rejected_draft(tmp_path):
    async def run():
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
        current = {"id": "current", "rq_ids": ["rq1"], "statement": "Scores select actions",
                   "evidence": [locate("Scores select actions", "pdf", page=2).model_dump()]}
        historical = {"id": "prior", "rq_ids": ["rq1"], "statement": "Scores rank solutions",
                      "version": "2401.15065v1",
                      "evidence": [locate("Scores rank solutions", "pdf", page=4).model_dump()]}
        delta = {"rq_id": "rq1", "rationale": "Selection scope differs",
                 "current_ids": ["current-0"], "baseline_ids": ["history-0"]}
        stages = []

        async def ask(stage, instruction, data, schema, **kwargs):
            stages.append(stage)
            if stage == "compare":
                return schema.model_validate({"deltas": [delta], "suggestions": [],
                                              "history_query": None})
            verdict = "supported" if stages.count("verify_comparison") > 1 else "insufficient"
            return schema.model_validate({
                "deltas": [{"id": "delta-0", "verdict": verdict}],
                "suggestions": [],
                "repair_side": None, "repair_query": None})

        gateway.ask = ask
        comparison = await compare(gateway, paper(), {"facts": [current]}, [historical], False)
        assert stages.count("compare") == 2
        assert comparison["status"] == "compared"
        assert len(comparison["deltas"]) == 1
        assert comparison["suggestions"] == []
        assert gateway.store.rows("SELECT 1 FROM events WHERE stage='comparison_simplify_retry'")

    asyncio.run(run())


def test_library_filters_and_review_exclusion(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic().model_dump(mode="json")
        record = client.post("/api/topics", json=config).json()
        store = client.app.state.service.store
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "fixture", "completed"))
        question = config["questions"][0]
        payload = {
            "paper": {"version": "2401.15064v1", "title": "Fixture", "abstract": "",
                      "updated": None, "categories": ["cs.AI"]},
            "decision": "include", "priority": "high", "reason": "Verified",
            "evidence_status": "complete",
            "facts": [{"id": "f1", "statement": "Scores select actions",
                       "decision_basis": True, "rq_ids": ["rq1"], "evidence": []}],
            "relevance": [{"id": "rq1", "verdict": "supported", "claim_indices": [0],
                           "high_priority": True}],
            "questions": {"rq1": question},
            "comparison": {"status": "no_baseline", "deltas": [], "suggestions": []},
        }
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", "2401.15064v1", "verified", dump(payload)))
        root = f"/api/topics/{record['topic_id']}/library"
        assert client.get(root + "?decision=include").json()["total"] == 1
        assert client.get(root + "?decision=skip").json()["total"] == 0
        assert client.get(root + "?priority=high&rq_id=rq1").json()["total"] == 1
        assert client.post(f"/api/topics/{record['topic_id']}/reviews", json={
            "revision_id": record["revision_id"], "version_id": "2401.15064v1",
            "action": "exclude"}).status_code == 201
        assert client.get(root).json()["total"] == 0
        assert client.post(f"/api/topics/{record['topic_id']}/reviews", json={
            "revision_id": record["revision_id"], "version_id": "2401.15064v1",
            "action": "note", "note": "check later"}).status_code == 201
        assert client.get(root).json()["total"] == 0
        shown = client.get(root + "?include_excluded=true").json()
        assert shown["total"] == 1
        assert shown["items"][0]["excluded"] is True
        assert shown["items"][0]["review_status"] == "exclude"
        assert shown["items"][0]["review_note"] == "check later"
        assert client.post(f"/api/topics/{record['topic_id']}/reviews", json={
            "revision_id": record["revision_id"], "version_id": "2401.15064v1",
            "action": "restore"}).status_code == 201
        assert client.get(root).json()["total"] == 1
        item = client.get(root).json()["items"][0]
        assert item["review_status"] == "restore"
        assert item["excluded"] is False
        assert item["review_note"] == "check later"


def test_run_status_exposes_unfinished_papers(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        record = client.post("/api/topics", json=topic().model_dump(mode="json")).json()
        store = client.app.state.service.store
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "fixture", "partial"))
        store.execute("INSERT INTO items VALUES(?,?,?,?)", ("run", "2510.24803v1", "error",
                      dump({"paper": {"title": "Example"}, "reason": "verification failed"})))
        result = client.get("/api/runs/run").json()
        assert result["unfinished"] == [{"version": "2510.24803v1", "status": "error",
                                          "title": "Example", "reason": "verification failed"}]


def test_run_reading_uses_frozen_results_and_excludes_seeds(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic()
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        store = client.app.state.service.store
        snapshot = [{"id": "historical", "statement": "Earlier evidence"}]
        store.execute("INSERT INTO runs(id,topic,revision,mode,status,snapshot) VALUES(?,?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live", "partial", dump(snapshot)))
        for version, status, result in [
            ("2401.1v1", "verified", {"decision": "include", "paper": {"version": "2401.1v1"}}),
            ("2401.2v1", "verified", {"decision": "include", "origin": "seed"}),
            ("2401.3v1", "verified", {"decision": "skip"}),
            ("2401.4v1", "error", {})]:
            store.execute("INSERT INTO items VALUES(?,?,?,?)", ("run", version, status, dump(result)))
        store.execute("INSERT INTO reviews VALUES(?,?,?,?,?)",
                      ("review", record["topic_id"], "2401.1v1", "exclude", "{}"))
        store.event("run", "discovery", origin="base", query="test query",
                    coverage="partial", start="2026-11-01", end="2026-11-30",
                    reason="source_unavailable", versions=[])
        changed = config.model_copy(update={"questions": [
            q.model_copy(update={"text": "A different question"}) for q in config.questions]})
        latest = store.save_topic(changed, record["topic_id"], record["revision_id"])
        for index in range(51):
            store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                          (f"new-{index}", record["topic_id"], latest["revision_id"], "live", "completed"))
        data = client.get("/api/runs/run/reading").json()
        assert data["questions"][0]["text"] == config.questions[0].text
        assert [item["paper"]["version"] for item in data["items"]] == ["2401.1v1"]
        assert data["items"][0]["currently_excluded"] is True
        assert data["history"] == snapshot
        assert data["coverage"][0]["coverage"] == "partial"
        assert data["coverage"][0]["reason"] == "source_unavailable"
        assert data["counts"] == {"verified": 2, "unrecommended": 1, "unfinished": 1}
        history = client.get(f"/api/topics/{record['topic_id']}/history?limit=1").json()
        old = next(group for group in history["question_groups"] if not group["current"])
        assert old["latest_run"] == "run"
        assert old["questions"] == [config.questions[0].text]
        assert history["items"][0]["current_questions"] is True


def test_retry_respects_revision_and_does_not_attach_to_another_run(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic()
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        store = client.app.state.service.store
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("previous", record["topic_id"], record["revision_id"], "live", "completed"))
        store.execute("INSERT INTO items VALUES(?,?,?,?)", ("previous", "2401.15064v1", "verified", "{}"))
        root = f"/api/topics/{record['topic_id']}/retry"
        assert client.post(root, json={"version_id": "2401.15064v1",
                                      "expected_revision": "old"}).status_code == 409
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("active", record["topic_id"], record["revision_id"], "live", "running"))
        result = client.post(root, json={"version_id": "2401.15064v1",
                                         "expected_revision": record["revision_id"]})
        assert result.status_code == 409
        assert "进行中" in result.json()["detail"]
        assert len(store.rows("SELECT id FROM runs WHERE topic=?", (record["topic_id"],))) == 2


def test_brief_groups_by_rq_and_reports_counts(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    question = config.questions[0].model_dump()
    result = {
        "paper": {"version": "2401.15064v1", "title": "Fixture", "abstract": "",
                  "updated": None, "categories": ["cs.AI"]},
        "decision": "include", "priority": "high", "reason": "Verified relevance",
        "evidence_status": "complete", "facts": [], "relevance": [
            {"id": "rq1", "verdict": "supported", "claim_indices": [], "high_priority": True}],
        "questions": {"rq1": question},
        "comparison": {"status": "no_match", "deltas": [], "suggestions": []},
        "unresolved_gaps": ["A remaining gap"], "discovery_sources": [],
    }
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "partial"))
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("run", "2401.15064v1", "verified", dump(result)))
    body = brief(store, "run")
    assert "## rq1 · " in body
    assert "已核查 1 篇" in body
    assert "推荐阅读 1（高价值 1）" in body
    assert "待确认 · A remaining gap" in body
    assert "### 发现查询与覆盖" in body
    assert "历史比较只使用本轮启动时冻结的快照" in body


def brief_reading_result(reading=None):
    config = topic()
    question = config.questions[0].model_dump()
    result = {
        "paper": {"version": "2401.15064v1", "title": "Fixture", "abstract": "",
                  "updated": None, "categories": ["cs.AI"]},
        "decision": "include", "priority": "high", "reason": "Verified relevance",
        "evidence_status": "complete", "facts": [], "relevance": [
            {"id": "rq1", "verdict": "supported", "claim_indices": [], "high_priority": True}],
        "questions": {"rq1": question},
        "comparison": {"status": "no_match", "deltas": [], "suggestions": []},
        "unresolved_gaps": ["A remaining gap"], "discovery_sources": [],
    }
    if reading is not None:
        result["reading"] = reading
    return config, result


def test_brief_renders_fulltext_reading_card(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config, result = brief_reading_result({
        "level": "fulltext", "schema": 1, "verified": False,
        "fields": {
            "method": {"text": "Ranks candidates with a process score",
                       "status": "verified", "fact_ids": ["f1"],
                       "evidence": [locate("Process scores rank candidate actions.",
                                           "pdf", page=2).model_dump()]},
            "contribution": {"text": "Uses a baseline", "status": "unsupported",
                             "fact_ids": [], "evidence": []},
            "baseline": {"text": None, "status": "uncited", "fact_ids": [], "evidence": []},
            "metric": {"text": None, "status": "uncited", "fact_ids": [], "evidence": []},
            "limitation": {"text": None, "status": "uncited", "fact_ids": [], "evidence": []},
        },
        "missing": ["baseline", "metric", "limitation"],
    })
    ids = store.save_topic(config)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "partial"))
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("run", "2401.15064v1", "verified", dump(result)))
    body = brief(store, "run")
    assert "阅读卡片 · 全文 · 未全部核实" in body
    assert "- 方法 · Ranks candidates with a process score · 已核实" in body
    assert "#page=3" in body
    assert "未核实（未获支持）" in body
    assert "- 基线 · 未提供" in body
    assert ("阅读卡片：全文 1 篇（卡片级已核实 0）、摘要级 0 篇；"
            "全文卡片未核实字段 1 个。") in body
    for pinned in ("## rq1 · ", "已核查 1 篇", "推荐阅读 1（高价值 1）",
                   "待确认 · A remaining gap"):
        assert pinned in body


def test_brief_renders_abstract_reading_card(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config, result = brief_reading_result({
        "level": "abstract", "schema": 1, "verified": False,
        "fields": {
            "method": {"text": "Scores steps", "status": "abstract_only",
                       "fact_ids": [], "evidence": []},
            "contribution": {"text": None, "status": "uncited", "fact_ids": [], "evidence": []},
            "baseline": {"text": None, "status": "uncited", "fact_ids": [], "evidence": []},
            "metric": {"text": None, "status": "uncited", "fact_ids": [], "evidence": []},
            "limitation": {"text": None, "status": "uncited", "fact_ids": [], "evidence": []},
        },
        "missing": ["contribution", "baseline", "metric", "limitation"],
    })
    ids = store.save_topic(config)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "partial"))
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("run", "2401.15064v1", "verified", dump(result)))
    body = brief(store, "run")
    assert "阅读卡片 · 摘要级 · 未全部核实" in body
    assert "摘要级未核实" in body
    assert "arxiv.org/pdf" not in body
    assert "阅读卡片：全文 0 篇（卡片级已核实 0）、摘要级 1 篇" in body


def test_brief_skips_item_without_reading(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config, result = brief_reading_result()
    ids = store.save_topic(config)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "partial"))
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("run", "2401.15064v1", "verified", dump(result)))
    body = brief(store, "run")
    assert "阅读卡片" not in body
    assert "已核查 1 篇" in body


def brief_matrix_payload(config):
    fields = ("method", "contribution", "baseline", "metric", "limitation")

    def cells(label):
        return {name: {"text": f"{label} {name}", "status": "verified",
                       "fact_ids": [f"fact-{label}"], "pages": [3]} for name in fields}

    rows = [
        {"version": "2401.50001v1", "title": "Alpha", "role": "finding",
         "decision": "include", "priority": "high", "run": "run", "cells": cells("Alpha")},
        {"version": "2401.50002v1", "title": "Seed", "role": "seed",
         "decision": "review", "priority": "normal", "run": "run", "cells": cells("Seed")},
        {"version": "2401.50003v1", "title": "History", "role": "history",
         "decision": "include", "priority": "high", "run": "old", "cells": cells("History")},
    ]
    return {
        "schema": 1, "run": "run", "status": "complete",
        "questions": [{
            "rq_id": "rq1", "text": config.questions[0].text, "status": "compared",
            "coverage": {}, "rows": rows,
            "synthesis": {
                "status": "verified",
                "judgment": {"id": "rq1:judgment",
                             "reading_order": ["2401.50001v1", "2401.50002v1"],
                             "rationale": "Read Alpha first.",
                             "fact_ids": ["fact-Alpha"]},
                "deltas": [{"id": "rq1:delta-0", "field": "method",
                            "paper_ids": ["2401.50001v1", "2401.50002v1"],
                            "rationale": "Different ranking units.",
                            "fact_ids": ["fact-Alpha", "fact-Seed"]}],
                "advice": [{"id": "rq1:advice-0", "kind": "reading",
                            "text": "Read Alpha section 3.",
                            "paper_ids": ["2401.50001v1"], "conditions": ["same task"],
                            "unknowns": ["budget"], "fact_ids": ["fact-Alpha"]}],
                "boundaries": [{"id": "rq1:boundary-0", "kind": "coverage",
                                "text": "Only three papers.", "fact_ids": []}],
            },
        }],
        "abstract_band": [{
            "version": "2401.50004v1", "title": "Abstract", "decision": "review",
            "priority": "normal",
            "cells": {
                "method": {"text": "Only abstract method", "status": "abstract_only",
                           "fact_ids": [], "pages": []},
                "contribution": {"text": "Abstract contribution", "status": "abstract_only",
                                 "fact_ids": [], "pages": []},
            },
        }],
        "coverage": {"fulltext": 3, "history": 1, "findings": 1, "seeds": 1,
                     "abstract": 1, "pending": 0, "history_facts": 0},
        "boundaries": [{"id": "global:boundary-0", "kind": "coverage",
                        "text": "Global coverage.", "fact_ids": []}],
        "fact_index": {
            "fact-Alpha": {"version": "2401.50001v1", "statement": "Alpha method", "pages": [3]},
            "fact-Seed": {"version": "2401.50002v1", "statement": "Seed method", "pages": [5]},
        },
        "summary": {"questions": 1,
                    "counts": {"compared": 1, "insufficient": 0, "unavailable": 0,
                               "single": 0, "no_papers": 0},
                    "rows": 3, "abstract": 1, "fulltext": 3, "history": 1},
    }


def test_brief_renders_matrix_table_and_boundaries(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "completed"))
    store.save_matrix("run", "q", brief_matrix_payload(config))
    body = brief(store, "run")
    assert ("横向比较：1 个 RQ（已比较 1、证据不足 0、不可用 0、单一 0、无条目 0）；"
            "全文 3 篇（历史 1，矩阵 3 行）、仅摘要 1 篇。") in body
    assert "### 横向比较" in body
    assert "| 论文 | 角色 | 结论 | 方法 | 基线 | 指标 | 局限 |" in body
    assert "| [Alpha](https://arxiv.org/abs/2401.50001v1) | 发现 | 推荐阅读 |" in body
    assert "| [History](https://arxiv.org/abs/2401.50003v1) | 历史 | 推荐阅读 |" in body
    assert "阅读判断 · 顺序：Alpha → Seed" in body
    assert "跨论文差异（方法）" in body
    assert "阅读建议 · Read Alpha section 3." in body
    assert "结论边界 · Only three papers." in body
    assert "## 横向比较结论边界" in body
    assert "运行级边界" in body
    assert "Global coverage." in body
    assert "仅摘要条目（不参与单元格比较）" in body
    assert "Only abstract method" in body
    assert "#page=3" in body


def test_brief_abstract_band_has_no_pdf_links(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    matrix = brief_matrix_payload(config)
    matrix["questions"] = []
    matrix["coverage"]["fulltext"] = 0
    matrix["coverage"]["findings"] = 0
    matrix["coverage"]["seeds"] = 0
    matrix["summary"] = {"questions": 0,
                         "counts": {"compared": 0, "insufficient": 0, "unavailable": 0,
                                    "single": 0, "no_papers": 0},
                         "rows": 0, "abstract": 1, "fulltext": 0, "history": 0}
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "completed"))
    store.save_matrix("run", "q", matrix)
    body = brief(store, "run")
    assert "仅摘要条目（不参与单元格比较）" in body
    assert "Only abstract method" in body
    assert "arxiv.org/pdf" not in body


def test_brief_without_matrix_has_no_matrix_section(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config, result = brief_reading_result()
    ids = store.save_topic(config)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "partial"))
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("run", "2401.15064v1", "verified", dump(result)))
    body = brief(store, "run")
    assert "横向比较" not in body
    assert "已核查 1 篇" in body


def test_fixture_run_requires_manifest(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic().model_dump(mode="json")
        config["fixture_versions"] = []
        record = client.post("/api/topics", json=config).json()
        response = client.post(f"/api/topics/{record['topic_id']}/runs",
                               json={"mode": "fixture"})
        assert response.status_code == 422
        assert "fixture_versions" in response.json()["detail"]


def test_brief_available_for_stopped_runs(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic().model_dump(mode="json")
        record = client.post("/api/topics", json=config).json()
        store = client.app.state.service.store
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live", "cancelled"))
        result = {
            "paper": {"version": "2401.15064v1", "title": "Fixture", "abstract": "",
                      "updated": None, "categories": ["cs.AI"]},
            "decision": "include", "priority": "high", "reason": "Verified",
            "evidence_status": "complete", "facts": [], "relevance": [],
            "questions": {"rq1": config["questions"][0]},
            "comparison": {"status": "no_baseline", "deltas": [], "suggestions": []},
        }
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", "2401.15064v1", "verified", dump(result)))
        response = client.get("/api/runs/run/brief")
        assert response.status_code == 200
        assert "已停止" in response.text
        store.execute("UPDATE runs SET status='running' WHERE id='run'")
        assert client.get("/api/runs/run/brief").status_code == 409


def test_evidence_scoped_to_topic(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic().model_dump(mode="json")
        first = client.post("/api/topics", json=config).json()
        second = client.post("/api/topics", json=config).json()
        store = client.app.state.service.store
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", first["topic_id"], first["revision_id"], "live", "completed"))
        evidence = {"id": "ev1", "field": "pdf", "page_index": 2, "start": 0, "end": 5,
                    "quote": "hello", "source_hash": "h"}
        result = {
            "paper": {"version": "2401.15064v1", "title": "T", "abstract": "",
                      "updated": None, "categories": ["cs.AI"]},
            "facts": [{"id": "f1", "statement": "s", "decision_basis": True,
                       "rq_ids": ["rq1"], "evidence": [evidence]}],
        }
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", "2401.15064v1", "verified", dump(result)))
        ok = client.get(f"/api/topics/{first['topic_id']}/evidence/ev1")
        assert ok.status_code == 200
        assert ok.json()["source_url"].endswith("#page=3")
        assert client.get(f"/api/topics/{second['topic_id']}/evidence/ev1").status_code == 404


def test_draft_records_run_and_cost(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.domain import TopicDraft
    from paperwatch.tools import Model

    draft = TopicDraft.model_validate({
        "mode": "exploratory",
        "questions": [{"rq_id": "rq1", "text": "Q", "relevance_criteria": "R",
                       "requirements": [], "priority": []}],
        "queries": [{"rq_ids": ["rq1"], "term_groups": [["term"]]}],
        "exclusions": [], "pending_confirmations": []})

    async def fake_ask(self, *args, **kwargs):
        return draft

    monkeypatch.setattr(Model, "from_env",
                        classmethod(lambda cls: Model("https://example.org", "m", "k",
                                                      Decimal(0), Decimal(0))))
    monkeypatch.setattr("paperwatch.tools.Gateway.ask", fake_ask)
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        response = client.post("/api/topics/draft",
                               json={"intent": "explore", "budget": "0.10"})
        assert response.status_code == 200, response.text
        body = response.json()
        assert body["draft"]["mode"] == "exploratory"
        assert {"draft_id", "cost", "requests"} <= set(body)
        store = client.app.state.service.store
        rows = store.rows("SELECT mode,status FROM runs WHERE mode='draft'")
        assert rows == [{"mode": "draft", "status": "completed"}]


def test_brief_does_not_escape_colon(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    result = {
        "paper": {"version": "2401.15064v1", "title": "Scores: which ones", "abstract": "",
                  "updated": None, "categories": ["cs.AI"]},
        "decision": "include", "priority": "normal", "reason": "Verified",
        "evidence_status": "complete", "facts": [], "relevance": [],
        "questions": {"rq1": config.questions[0].model_dump()},
        "comparison": {"status": "no_baseline", "deltas": [], "suggestions": []},
    }
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "completed"))
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("run", "2401.15064v1", "verified", dump(result)))
    body = brief(store, "run")
    assert "Scores: which ones" in body
    assert "\\:" not in body


def test_invalid_topic_returns_readable_error(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic().model_dump(mode="json")
        config.pop("name")
        response = client.post("/api/topics", json=config)
        assert response.status_code == 422
        detail = response.json()["detail"]
        assert isinstance(detail, str) and "配置校验失败" in detail


def test_scope_conflicts_block_and_soft_warnings_return(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic().model_dump(mode="json")
        config["scope_contracts"] = [{
            "rq_id": "rq1", "central_concept": "x",
            "allowed_adjacent": ["same family"],
            "excluded_families": ["same family"],
        }]
        assert client.post("/api/topics", json=config).status_code == 422
        config["scope_contracts"] = [{"rq_id": "rq1", "central_concept": "x"}]
        response = client.post("/api/topics", json=config)
        assert response.status_code == 201, response.text
        assert response.json()["contract_warnings"]


def test_phase_label_maps_internal_stage(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        store = client.app.state.service.store
        store.execute("INSERT INTO runs(id,status) VALUES ('run','interrupted')")
        store.execute("INSERT INTO events(run,stage,data) "
                      "VALUES ('run','startup_reconcile','{}')")
        response = client.get("/api/runs/run")
        assert response.status_code == 200
        assert response.json()["phase_label"] == "重启对账"


def test_phase_label_maps_matrix_stage(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        store = client.app.state.service.store
        store.execute("INSERT INTO runs(id,status) VALUES ('run','interrupted')")
        store.execute("INSERT INTO events(run,stage,data) "
                      "VALUES ('run','matrix_status','{}')")
        response = client.get("/api/runs/run")
        assert response.status_code == 200
        assert response.json()["phase_label"] == "横向比较结果"


def test_matrix_endpoint_returns_null_and_payload(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic().model_dump(mode="json")
        record = client.post("/api/topics", json=config).json()
        store = client.app.state.service.store
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live", "completed"))
        assert client.get("/api/runs/run/matrix").json() == {"matrix": None}
        matrix = {"schema": 1, "questions": [], "abstract_band": [], "boundaries": [],
                  "summary": {"rows": 1, "abstract": 0}}
        store.save_matrix("run", "q", matrix)
        assert client.get("/api/runs/run/matrix").json()["matrix"] == matrix
        assert client.get("/api/runs/missing/matrix").status_code == 404


def test_index_html_has_table_parser():
    html = Path("frontend/app.js").read_text(encoding="utf-8")
    assert "function splitRow" in html
    assert "TABLE_SEP" in html
    assert ".table-wrap" in Path("frontend/style.css").read_text(encoding="utf-8")


def test_empty_categories_means_all_arxiv(tmp_path, monkeypatch):
    config = topic().model_copy(update={"categories": []})
    assert config.categories == []
    assert "cat:" not in query_text(["alpha", "beta"], [])
    assert query_text(["alpha"], ["cs.AI"]).endswith("(cat:cs.AI)")

    async def run():
        async def page(_, *, stage, **params):
            return [Paper(version="2401.99999v1", title="T", abstract="A",
                          updated=(datetime.now(UTC) - timedelta(hours=1)).isoformat(),
                          categories=["cs.CV"])]

        monkeypatch.setattr("paperwatch.discovery.page", page)
        end = datetime.now(UTC)
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", config)
        candidates, _ = await scan(gateway, "rev", ["alpha"], end)
        assert "2401.99999v1" in candidates

    asyncio.run(run())


def test_scope_hint_when_base_empty_in_categories(tmp_path, monkeypatch):
    async def run():
        async def page(_, *, stage, **params):
            return []

        monkeypatch.setattr("paperwatch.discovery.page", page)
        config = topic().model_copy(update={"expansion": False, "categories": ["cs.AI"]})
        gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", config)
        base, expanded, _, _ = await discover(gateway, "rev", datetime.now(UTC))
        assert base == {} and expanded == {}
        event = gateway.store.rows("SELECT data FROM events WHERE stage='scope_hint'")[0]
        assert json.loads(event["data"])["categories"] == ["cs.AI"]

    asyncio.run(run())


def test_topic_draft_suggestions_parse():
    from paperwatch.domain import TopicDraft

    draft = TopicDraft.model_validate({
        "mode": "focused",
        "name": "测试课题",
        "questions": [{"rq_id": "rq1", "text": "Q", "relevance_criteria": "R",
                       "requirements": ["must"], "priority": []}],
        "queries": [{"rq_ids": ["rq1"], "term_groups": [["term"]]}],
        "exclusions": [], "pending_confirmations": ["确认分类"],
        "suggested_categories": ["cs.AI", "cs.CL"],
        "suggested_lookback_days": 14})
    assert draft.name == "测试课题"
    assert draft.suggested_categories == ["cs.AI", "cs.CL"]
    assert draft.suggested_lookback_days == 14


def test_background_and_pending_persist(tmp_path):
    from paperwatch.domain import Topic

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"background": "关注开源实现",
                                        "pending_confirmations": ["确认分类"]})
    ids = store.save_topic(config)
    _, reloaded = store.topic(ids["topic_id"])
    assert reloaded.background == "关注开源实现"
    assert reloaded.pending_confirmations == ["确认分类"]
    legacy = topic().model_dump(mode="json")
    legacy.pop("background", None)
    legacy.pop("pending_confirmations", None)
    assert Topic.model_validate(legacy).background == ""


def test_draft_endpoint_accepts_background(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.domain import TopicDraft
    from paperwatch.tools import Model

    draft = TopicDraft.model_validate({
        "mode": "exploratory",
        "questions": [{"rq_id": "rq1", "text": "Q", "relevance_criteria": "R",
                       "requirements": [], "priority": []}],
        "queries": [{"rq_ids": ["rq1"], "term_groups": [["term"]]}],
        "exclusions": [], "pending_confirmations": []})

    async def fake_ask(self, *args, **kwargs):
        return draft

    monkeypatch.setattr(Model, "from_env",
                        classmethod(lambda cls: Model("https://example.org", "m", "k",
                                                      Decimal(0), Decimal(0))))
    monkeypatch.setattr("paperwatch.tools.Gateway.ask", fake_ask)
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        response = client.post("/api/topics/draft",
                               json={"intent": "explore", "background": "context",
                                     "budget": "0.10"})
        assert response.status_code == 200, response.text
        assert "draft" in response.json()


def test_library_survives_scope_change(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic()
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        store = client.app.state.service.store
        question = config.questions[0].model_dump()
        payload = {
            "paper": {"version": "2401.15064v1", "title": "Fixture", "abstract": "",
                      "updated": None, "categories": ["cs.AI"]},
            "decision": "include", "priority": "high", "reason": "Verified",
            "evidence_status": "complete",
            "facts": [{"id": "f1", "statement": "Scores select actions",
                       "decision_basis": True, "rq_ids": ["rq1"], "evidence": []}],
            "relevance": [{"id": "rq1", "verdict": "supported", "claim_indices": [0],
                           "high_priority": True}],
            "questions": {"rq1": question},
            "comparison": {"status": "no_baseline", "deltas": [], "suggestions": []},
        }
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live", "completed"))
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", "2401.15064v1", "verified", dump(payload)))
        root = f"/api/topics/{record['topic_id']}/library"
        assert client.get(root).json()["total"] == 1

        # Only the interval changes: the survey is unchanged, the library survives.
        same = config.model_copy(update={"interval_minutes": 30})
        rev2 = store.save_topic(same, record["topic_id"], record["revision_id"])
        assert client.get(root).json()["total"] == 1

        # The RQ text changes: old conclusions no longer belong to this survey.
        changed = config.model_copy(update={"questions": [
            q.model_copy(update={"text": "A different question"}) for q in config.questions]})
        store.save_topic(changed, record["topic_id"], rev2["revision_id"])
        assert client.get(root).json()["total"] == 0


def test_revising_intent_and_question_warns_about_retained_rules(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        payload = topic().model_dump(mode="json")
        payload["scope_contracts"] = [{"rq_id": payload["questions"][0]["rq_id"],
                                       "central_concept": "process reward"}]
        config = Topic.model_validate(payload)
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        changed = config.model_copy(update={"intent": "A new research direction"})
        url = f"/api/topics/{record['topic_id']}"
        result = client.put(url, json={"expected_revision": record["revision_id"],
                                       "patch": changed.model_dump(mode="json")}).json()
        assert {w["code"] for w in result["contract_warnings"]} >= {
            "intent_changed_questions_unchanged", "questions_changed_queries_unchanged"}
        next_config = changed.model_copy(update={"questions": [
            q.model_copy(update={"text": "A different question"}) for q in changed.questions]})
        result = client.put(url, json={"expected_revision": result["revision_id"],
                                       "patch": next_config.model_dump(mode="json")}).json()
        assert {w["code"] for w in result["contract_warnings"]} >= {
            "question_changed_criteria_retained", "questions_changed_queries_unchanged",
            "question_changed_scope_retained"}


def test_reuse_across_revisions(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.application import Application
    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    application = Application(store)
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    candidate = paper()
    cached = {
        "paper": candidate.model_dump(), "questions": questions,
        "decision": "include", "priority": "high", "reason": "Verified",
        "evidence_status": "complete", "facts": [], "relevance": [],
        "comparison": {"status": "no_baseline", "deltas": [], "suggestions": []},
    }
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("old", ids["topic_id"], ids["revision_id"], "live", "completed"))
    store.execute("INSERT INTO events(run,stage,data) VALUES(?,?,?)",
                  ("old", "run_started", dump({"model": "test"})))
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("old", candidate.version, "verified", dump(cached)))
    same = config.model_copy(update={"interval_minutes": 30})
    rev2 = store.save_topic(same, ids["topic_id"], ids["revision_id"])
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("new", ids["topic_id"], rev2["revision_id"], "live", "running"))

    async def discover(*_args, **_kwargs):
        return {candidate.version: candidate}, {}, [], {}

    async def compare(*_args, **_kwargs):
        return {}

    monkeypatch.setattr("paperwatch.application.discover", discover)
    monkeypatch.setattr("paperwatch.application.compare", compare)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    asyncio.run(application.run("new", ids["topic_id"], rev2["revision_id"], same,
                                "live", None, model))
    assert store.rows("SELECT 1 FROM events WHERE run='new' AND stage='facts_reused'")
    assert not store.rows("SELECT 1 FROM events WHERE run='new' AND stage='triage'")


def test_deferred_readmitted_across_revisions(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.application import Application
    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    application = Application(store)
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    candidate = paper()
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("old", ids["topic_id"], ids["revision_id"], "live", "completed"))
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("old", candidate.version, "deferred", dump({
                      "paper": candidate.model_dump(), "questions": questions,
                      "origin": "live", "discovery_sources": [], "reason": "capacity"})))
    same = config.model_copy(update={"interval_minutes": 30})
    rev2 = store.save_topic(same, ids["topic_id"], ids["revision_id"])
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("new", ids["topic_id"], rev2["revision_id"], "live", "running"))
    screened = []

    async def discover(*_args, **_kwargs):
        return {}, {}, [], {}

    async def triage(_, candidate):
        screened.append(candidate.version)
        raise ToolError("stop after observing re-admission")

    monkeypatch.setattr("paperwatch.application.discover", discover)
    monkeypatch.setattr("paperwatch.application.triage", triage)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    asyncio.run(application.run("new", ids["topic_id"], rev2["revision_id"], same,
                                "live", None, model))
    assert screened == [candidate.version]


def test_process_saves_reading_event_and_mirror(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    application = Application(store)
    candidate = paper()
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    reading = {
        "level": "fulltext", "schema": 1, "verified": True,
        "fields": {name: {"text": f"{name} text", "status": "verified",
                          "fact_ids": [], "evidence": []}
                   for name in ("method", "contribution", "baseline", "metric", "limitation")},
        "missing": [],
    }

    async def discover(*_args, **_kwargs):
        return {candidate.version: candidate}, {}, [], {}

    async def triage(_, candidate):
        return Triage(signal="likely_match", depth_needed=True, high_priority=True,
                      proposal=Proposal(claims=[], gap="gap", search="query"))

    async def investigate(*_args, **_kwargs):
        return {"decision": "include", "priority": "high", "reason": "Verified",
                "evidence_status": "complete", "facts": [], "relevance": [],
                "questions": questions, "rules": {}, "rule_details": [], "exclusions": [],
                "unresolved_gaps": [], "comparison": {}, "reading": reading}, False

    async def compare(*_args, **_kwargs):
        return {}

    monkeypatch.setattr("paperwatch.application.discover", discover)
    monkeypatch.setattr("paperwatch.application.triage", triage)
    monkeypatch.setattr("paperwatch.application.investigate", investigate)
    monkeypatch.setattr("paperwatch.application.compare", compare)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    result, = [row["result"] for row in store.results("run") if row["status"] == "verified"]
    assert result["reading"]["level"] == "fulltext"
    assert store.rows("SELECT 1 FROM events WHERE run='run' AND stage='reading_card'")
    row, = store.rows("SELECT level,verified,method FROM item_reading WHERE run='run'")
    assert row == {"level": "fulltext", "verified": 1, "method": "method text"}


def test_deferred_after_triage_gets_abstract_card(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.research import reserve as real_reserve
    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    application = Application(store)
    candidate = paper()

    async def discover(*_args, **_kwargs):
        return {candidate.version: candidate}, {}, [], {}

    async def triage(_, candidate):
        return Triage(signal="likely_match", depth_needed=True, high_priority=True,
                      proposal=Proposal(claims=[], gap="gap", search="query",
                                        reading={"method": {"text": "Scores steps",
                                                            "claim_indices": []}}))

    async def investigate(*_args, **_kwargs):
        raise AssertionError("deferred candidates must not be investigated")

    def reserve(gateway, requests, seconds, http=0):
        if requests == 1 and seconds == 2:
            return False
        return real_reserve(gateway, requests, seconds, http)

    monkeypatch.setattr("paperwatch.application.discover", discover)
    monkeypatch.setattr("paperwatch.application.triage", triage)
    monkeypatch.setattr("paperwatch.application.investigate", investigate)
    monkeypatch.setattr("paperwatch.application.reserve", reserve)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    deferred, = [row for row in store.results("run") if row["status"] == "deferred"]
    reading = deferred["result"]["reading"]
    assert reading["level"] == "abstract"
    assert reading["fields"]["method"]["status"] == "abstract_only"
    assert store.rows("SELECT 1 FROM events WHERE stage='reading_card' "
                      "AND json_extract(data,'$.deferred')=1")
    row, = store.rows("SELECT level,verified,method FROM item_reading WHERE run='run'")
    assert row == {"level": "abstract", "verified": 0, "method": "Scores steps"}


def _matrix_run_fakes(monkeypatch, candidate, build):
    async def discover(*_args, **_kwargs):
        return {candidate.version: candidate}, {}, [], {}

    async def triage(_, candidate):
        return Triage(signal="likely_match", depth_needed=True, high_priority=True,
                      proposal=Proposal(claims=[], gap="gap", search="query"))

    async def investigate(*_args, **_kwargs):
        return {"decision": "include", "priority": "high", "reason": "Verified",
                "evidence_status": "complete", "facts": [], "relevance": [],
                "questions": {"rq1": topic().questions[0].model_dump()},
                "rules": {}, "rule_details": [], "exclusions": [],
                "unresolved_gaps": [], "comparison": {}}, False

    async def compare(*_args, **_kwargs):
        return {}

    monkeypatch.setattr("paperwatch.application.discover", discover)
    monkeypatch.setattr("paperwatch.application.triage", triage)
    monkeypatch.setattr("paperwatch.application.investigate", investigate)
    monkeypatch.setattr("paperwatch.application.compare", compare)
    monkeypatch.setattr("paperwatch.application.build_matrix", build)


def test_run_saves_matrix_and_status_event(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    application = Application(store)
    candidate = paper()
    matrix = {"summary": {"rows": 1, "abstract": 0}, "coverage": {},
              "questions": [], "status": "complete"}
    seen = {}

    async def build(gateway, *_args, abstract_only=False, **_kwargs):
        seen["abstract_only"] = abstract_only
        gateway.event("matrix_status", status="complete", rows=1, abstract=0)
        return matrix

    _matrix_run_fakes(monkeypatch, candidate, build)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    assert seen == {"abstract_only": False}
    assert store.matrix("run") == matrix
    assert store.rows("SELECT 1 FROM events WHERE stage='matrix_status'")


def test_matrix_failure_is_non_fatal(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Model, ToolError

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    application = Application(store)
    candidate = paper()

    async def build(*_args, **_kwargs):
        raise ToolError("matrix unavailable")

    _matrix_run_fakes(monkeypatch, candidate, build)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    assert store.matrix("run") is None
    assert store.rows("SELECT 1 FROM events WHERE stage='matrix_dropped'")
    assert store.rows("SELECT status FROM runs WHERE id='run'")[0]["status"] == "completed"


def test_matrix_auth_error_fails_run(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Auth, Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    application = Application(store)
    candidate = paper()

    async def build(*_args, **_kwargs):
        raise Auth("matrix auth failed")

    _matrix_run_fakes(monkeypatch, candidate, build)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    assert store.rows("SELECT status FROM runs WHERE id='run'")[0]["status"] == "error"


def test_matrix_cancelled_build_returns_none(tmp_path):
    from paperwatch.matrix import build

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status,cancel) "
                  "VALUES(?,?,?,?,?,1)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    gateway = Gateway(store, "run", config)
    assert asyncio.run(build(gateway, store, "run", config,
                             ids["topic_id"], [])) is None


def test_rq_change_returns_warning(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic().model_dump(mode="json")
        record = client.post("/api/topics", json=config).json()
        endpoint = f"/api/topics/{record['topic_id']}"
        changed = topic().model_dump(mode="json")
        changed["questions"][0]["text"] = "A different question"
        response = client.put(endpoint, json={"expected_revision": record["revision_id"],
                                              "patch": changed})
        assert response.status_code == 200
        assert "warning" in response.json()
        # Changing only the interval keeps the survey: no warning.
        changed2 = {**changed, "interval_minutes": 30}
        response2 = client.put(endpoint, json={
            "expected_revision": response.json()["revision_id"], "patch": changed2})
        assert response2.status_code == 200
        assert "warning" not in response2.json()


def test_library_search_and_sort(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic()
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        store = client.app.state.service.store
        question = config.questions[0].model_dump()

        def payload(version, title, decision, priority, statement):
            return {
                "paper": {"version": version, "title": title, "abstract": "",
                          "updated": None, "categories": ["cs.AI"]},
                "decision": decision, "priority": priority, "reason": "R",
                "evidence_status": "complete",
                "facts": [{"id": "f", "statement": statement, "decision_basis": True,
                           "rq_ids": ["rq1"], "evidence": []}],
                "relevance": [{"id": "rq1", "verdict": "supported", "claim_indices": [0],
                               "high_priority": priority == "high"}],
                "questions": {"rq1": question},
                "comparison": {"status": "no_baseline", "deltas": [], "suggestions": []},
            }

        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live", "completed"))
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", "2401.11111v1", "verified", dump(
                          payload("2401.11111v1", "Alpha process reward", "include", "high",
                                  "Scores select actions"))))
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", "2401.22222v1", "verified", dump(
                          payload("2401.22222v1", "Beta outcome model", "review", "normal",
                                  "Outcome only"))))
        root = f"/api/topics/{record['topic_id']}/library"
        assert client.get(root + "?q=alpha").json()["total"] == 1
        assert client.get(root + "?q=outcome").json()["total"] == 1
        assert client.get(root + "?q=zzz").json()["total"] == 0
        assert client.get(root + "?sort=priority").json()["items"][0]["paper"]["version"] == \
            "2401.11111v1"
        assert client.get(root + "?sort=decision").json()["items"][0]["decision"] == "include"


def test_library_returns_reading_and_search_matches_card(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic()
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        store = client.app.state.service.store
        question = config.questions[0].model_dump()
        payload = {
            "paper": {"version": "2401.11111v1", "title": "Alpha", "abstract": "",
                      "updated": None, "categories": ["cs.AI"]},
            "decision": "include", "priority": "high", "reason": "R",
            "evidence_status": "complete", "facts": [],
            "relevance": [{"id": "rq1", "verdict": "supported", "claim_indices": [0],
                           "high_priority": True}],
            "questions": {"rq1": question},
            "comparison": {"status": "no_baseline", "deltas": [], "suggestions": []},
            "reading": reading_payload("Uses beamwidth four"),
        }
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live", "completed"))
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", "2401.11111v1", "verified", dump(payload)))
        root = f"/api/topics/{record['topic_id']}/library"
        data = client.get(root).json()
        assert data["total"] == 1
        assert data["items"][0]["reading"]["fields"]["method"]["text"] == "Uses beamwidth four"
        assert client.get(root + "?q=beamwidth").json()["total"] == 1
        assert client.get(root + "?q=zzz").json()["total"] == 0


def test_deferred_queue_lists_items(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic()
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        store = client.app.state.service.store
        question = config.questions[0].model_dump()
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live", "partial"))
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", "2401.33333v1", "deferred", dump({
                          "paper": {"version": "2401.33333v1", "title": "Deferred paper",
                                    "abstract": "", "updated": None, "categories": ["cs.AI"]},
                          "questions": {"rq1": question},
                          "reason": "Initial screening capacity"})))
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", "2401.44444v1", "deferred", dump({
                          "paper": {"version": "2401.44444v1", "title": "Other survey",
                                    "abstract": "", "updated": None, "categories": ["cs.AI"]},
                          "questions": {"rq1": {"rq_id": "rq1", "text": "different"}},
                          "reason": "x"})))
        data = client.get(f"/api/topics/{record['topic_id']}/deferred").json()
        assert data["total"] == 1
        assert data["items"][0]["version"] == "2401.33333v1"
        assert data["items"][0]["title"] == "Deferred paper"
        assert "capacity" in data["items"][0]["reason"]
        survey = question_key({"rq1": question})
        candidate = paper().model_copy(update={"version": "2401.33333v1", "title": "Deferred paper"})
        store.backlog_ingest(record["topic_id"], survey,
                             {candidate.version: {"paper": candidate, "origin": "base"}})
        store.backlog_settle(record["topic_id"], survey, candidate.version, "done", "verified")
        assert client.get(f"/api/topics/{record['topic_id']}/deferred").json()["total"] == 0


def test_estimate_uses_recent_runs(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic()
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        store = client.app.state.service.store
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live", "completed"))
        store.execute("INSERT INTO requests VALUES (?,?,?,?,?,?,?)",
                      ("r1", "run", "triage", "0", "ok", "0.10", None))
        store.execute("INSERT INTO requests VALUES (?,?,?,?,?,?,?)",
                      ("r2", "run", "verify", "0", "ok", "0.20", None))
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", "2401.55555v1", "deferred", dump({
                          "paper": {"version": "2401.55555v1", "title": "D", "abstract": "",
                                    "updated": None, "categories": ["cs.AI"]},
                          "questions": {"rq1": config.questions[0].model_dump()},
                          "reason": "capacity"})))
        data = client.get(f"/api/topics/{record['topic_id']}/estimate").json()
        assert data["cap"] == str(config.max_cost)
        assert data["last_run_cost"] == "0.30"
        assert data["avg_run_cost"] == "0.30"
        assert data["deferred_count"] == 1


def test_migration_backfills_item_meta(tmp_path):
    import sqlite3

    from paperwatch.storage import question_key

    path = tmp_path / "old.sqlite"
    db = sqlite3.connect(path)
    db.executescript("""
        CREATE TABLE runs(id TEXT PRIMARY KEY, topic TEXT, revision TEXT, mode TEXT,
            status TEXT, started TEXT DEFAULT CURRENT_TIMESTAMP, ended TEXT,
            snapshot TEXT, cancel INTEGER DEFAULT 0);
        CREATE TABLE items(run TEXT, version TEXT, status TEXT, result TEXT,
            PRIMARY KEY(run,version));
    """)
    question = {"rq1": {"rq_id": "rq1", "text": "Q", "relevance_criteria": "R",
                        "requirements": [], "priority": []}}
    db.execute("INSERT INTO runs(id,topic,revision,mode,status) "
               "VALUES('r','t','v','live','completed')")
    db.execute("INSERT INTO items VALUES('r','2401.99999v1','verified',?)",
               (json.dumps({"questions": question, "decision": "include", "priority": "high"}),))
    db.commit()
    db.close()

    store = Store(path)
    meta = store.rows("SELECT question_key,decision,priority FROM item_meta "
                      "WHERE run='r' AND version='2401.99999v1'")
    assert meta[0]["decision"] == "include" and meta[0]["priority"] == "high"
    assert meta[0]["question_key"] == question_key(question)
    assert store.rows("PRAGMA user_version")[0]["user_version"] == SCHEMA_VERSION


def test_store_item_writes_meta(tmp_path):
    from paperwatch.storage import current_questions, question_key

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    question = config.questions[0].model_dump()
    result = {"questions": {"rq1": question}, "decision": "include", "priority": "high",
              "paper": {"version": "2401.15064v1"}}
    assert store.item("run", "2401.15064v1", "verified", result)
    meta = store.rows("SELECT question_key,decision,priority FROM item_meta WHERE run='run'")
    assert meta[0]["decision"] == "include" and meta[0]["priority"] == "high"
    assert meta[0]["question_key"] == question_key(current_questions(config))


def reading_payload(text="Rank pooled successors"):
    return {
        "level": "fulltext", "schema": 1, "verified": True,
        "fields": {
            "method": {"text": text, "status": "verified", "fact_ids": ["f1"], "evidence": []},
            "contribution": {"text": None, "status": "uncited", "fact_ids": [], "evidence": []},
            "baseline": {"text": None, "status": "uncited", "fact_ids": [], "evidence": []},
            "metric": {"text": None, "status": "uncited", "fact_ids": [], "evidence": []},
            "limitation": {"text": None, "status": "uncited", "fact_ids": [], "evidence": []},
        },
        "missing": ["contribution", "baseline", "metric", "limitation"],
    }


def test_item_writes_and_clears_item_reading(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    result = {"questions": {"rq1": config.questions[0].model_dump()},
              "decision": "include", "priority": "high",
              "paper": {"version": "2401.15064v1"}, "reading": reading_payload()}
    assert store.item("run", "2401.15064v1", "verified", result)
    row, = store.rows("SELECT level,verified,method,card_version,reading FROM item_reading "
                      "WHERE run='run'")
    assert row["level"] == "fulltext" and row["verified"] == 1
    assert row["method"] == "Rank pooled successors" and row["card_version"] == 1
    assert json.loads(row["reading"])["fields"]["method"]["text"]
    assert store.item("run", "2401.15064v1", "verified", {**result, "reading": {}})
    assert not store.rows("SELECT 1 FROM item_reading")


def test_item_reading_migration_backfills_and_is_idempotent(tmp_path):
    import sqlite3

    from paperwatch.storage import question_key

    path = tmp_path / "old.sqlite"
    db = sqlite3.connect(path)
    db.executescript("""
        CREATE TABLE runs(id TEXT PRIMARY KEY, topic TEXT, revision TEXT, mode TEXT,
            status TEXT, started TEXT DEFAULT CURRENT_TIMESTAMP, ended TEXT,
            snapshot TEXT, cancel INTEGER DEFAULT 0);
        CREATE TABLE items(run TEXT, version TEXT, status TEXT, result TEXT,
            PRIMARY KEY(run,version));
    """)
    question = {"rq1": {"rq_id": "rq1", "text": "Q", "relevance_criteria": "R",
                        "requirements": [], "priority": []}}
    db.execute("INSERT INTO runs(id,topic,revision,mode,status) "
               "VALUES('r','t','v','live','completed')")
    db.execute("INSERT INTO items VALUES('r','2401.99999v1','verified',?)",
               (json.dumps({"questions": question, "decision": "include", "priority": "high",
                            "reading": reading_payload()}),))
    db.commit()
    db.close()

    store = Store(path)
    row, = store.rows("SELECT level,verified,method,question_key FROM item_reading")
    assert row["level"] == "fulltext" and row["verified"] == 1
    assert row["method"] == "Rank pooled successors"
    assert row["question_key"] == question_key(question)
    assert store.rows("PRAGMA user_version")[0]["user_version"] == SCHEMA_VERSION
    assert len(Store(path).rows("SELECT 1 FROM item_reading")) == 1


def test_delete_run_and_topic_clear_item_reading(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    result = {"questions": {"rq1": config.questions[0].model_dump()},
              "paper": {"version": "2401.15064v1"}, "reading": reading_payload()}
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    assert store.item("run", "2401.15064v1", "verified", result)
    assert store.rows("SELECT 1 FROM item_reading")
    store.delete_run("run")
    assert not store.rows("SELECT 1 FROM item_reading")

    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run2", ids["topic_id"], ids["revision_id"], "live", "running"))
    assert store.item("run2", "2401.15064v1", "verified", result)
    store.delete_topic(ids["topic_id"])
    assert not store.rows("SELECT 1 FROM item_reading")


def test_run_matrix_roundtrip_reopen_and_delete(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    matrix = {"schema": 1, "questions": [], "abstract_band": [], "boundaries": [],
              "coverage": {}, "summary": {"rows": 1, "abstract": 0}}
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "completed"))
    store.save_matrix("run", "q", matrix)
    assert store.matrix("run") == matrix
    assert Store(tmp_path / "state.sqlite").matrix("run") == matrix
    assert store.rows("PRAGMA user_version")[0]["user_version"] == SCHEMA_VERSION
    store.delete_run("run")
    assert store.matrix("run") is None

    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run2", ids["topic_id"], ids["revision_id"], "live", "completed"))
    store.save_matrix("run2", "q", matrix)
    store.delete_topic(ids["topic_id"])
    assert store.matrix("run2") is None


def test_reading_history_excludes_reviews_and_history_exclusions(tmp_path):
    from paperwatch.storage import question_key

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    question = {"rq1": config.questions[0].model_dump()}
    result = {"questions": question, "paper": {"version": "2401.15064v1"},
              "decision": "include", "facts": [], "reading": reading_payload()}
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("old", ids["topic_id"], ids["revision_id"], "live", "running"))
    assert store.item("old", "2401.15064v1", "verified", result)
    store.execute("UPDATE runs SET status='completed' WHERE id='old'")
    key = question_key(question)
    history = store.reading_history(ids["topic_id"], config, key)
    assert [row["version"] for row in history] == ["2401.15064v1"]
    assert history[0]["reading"]["level"] == "fulltext"

    store.execute("INSERT INTO reviews VALUES(?,?,?,?,?)",
                  ("r", ids["topic_id"], "2401.15064v1", "exclude", "{}"))
    assert store.reading_history(ids["topic_id"], config, key) == []
    store.execute("DELETE FROM reviews")
    excluded = config.model_copy(update={"history_exclusions": ["2401.15064v1"]})
    assert store.reading_history(ids["topic_id"], excluded, key) == []
    assert store.reading_history(ids["topic_id"], config, key,
                                 exclude_keys={"2401.15064"}) == []


def test_reading_history_limits_to_recent_papers(tmp_path):
    from paperwatch.storage import question_key

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    question = {"rq1": config.questions[0].model_dump()}
    for i in range(6):
        version = f"2401.2000{i}v1"
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      (f"old{i}", ids["topic_id"], ids["revision_id"], "live", "running"))
        assert store.item(f"old{i}", version, "verified", {
            "questions": question, "paper": {"version": version},
            "decision": "include", "facts": [], "reading": reading_payload()})
        store.execute("UPDATE runs SET status='completed' WHERE id=?", (f"old{i}",))
    history = store.reading_history(ids["topic_id"], config, question_key(question), limit=4)
    assert len(history) == 4
    assert {row["version"] for row in history} == {f"2401.2000{i}v1" for i in range(2, 6)}


def matrix_reading(text="Rank pooled successors", level="fulltext"):
    payload = reading_payload(text)
    payload["level"] = level
    return payload


def matrix_result(version, title="Fixture", decision="include", priority="high",
                  origin="live", reading=None, facts=None):
    return {"paper": {"version": version, "title": title},
            "questions": {"rq1": topic().questions[0].model_dump()},
            "decision": decision, "priority": priority, "origin": origin,
            "relevance": [{"id": "rq1", "verdict": "supported", "claim_indices": [0],
                           "high_priority": priority == "high"}],
            "facts": facts or [], "reading": reading}


def test_matrix_schemas_are_strict():
    from paperwatch.domain import MatrixCheck, MatrixDraft

    base = {"judgment": {"reading_order": ["p0"], "rationale": "r", "fact_ids": ["f0"]},
            "deltas": [], "advice": [], "boundaries": []}
    draft = MatrixDraft.model_validate(base)
    assert draft.judgment.reading_order == ["p0"]
    assert MatrixCheck.model_validate({"deltas": [], "advice": [],
                                       "boundaries": []}).judgment is None
    for bad in (
        {**base, "judgment": {**base["judgment"], "extra": 1}},
        {**base, "judgment": {**base["judgment"], "rationale": "x" * 301}},
        {**base, "judgment": {**base["judgment"], "reading_order": [f"p{i}" for i in range(9)]}},
        {**base, "deltas": [{"field": "method", "paper_ids": ["p0"],
                             "rationale": "r", "fact_ids": ["f0"]}]},
        {**base, "deltas": [{"field": "bogus", "paper_ids": ["p0", "p1"],
                             "rationale": "r", "fact_ids": ["f0"]}]},
    ):
        with pytest.raises(ValueError):
            MatrixDraft.model_validate(bad)


def test_matrix_assembles_fulltext_seed_history_abstract(tmp_path):
    from paperwatch.matrix import assemble
    from paperwatch.storage import paper_key, question_key, reading_present

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    question = {"rq1": config.questions[0].model_dump()}
    for run, version in (("old", "2401.10001v1"), ("old2", "2401.20001v1")):
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      (run, ids["topic_id"], ids["revision_id"], "live", "running"))
        assert store.item(run, version, "verified", matrix_result(
            version, title=f"Paper {version}", reading=matrix_reading()))
        store.execute("UPDATE runs SET status='completed' WHERE id=?", (run,))

    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    for version, origin, reading in (
        ("2401.20001v1", "live", matrix_reading("Finding method")),
        ("2401.20002v1", "seed", matrix_reading("Seed method")),
        ("2401.20003v1", "live", matrix_reading("Abstract method", level="abstract")),
        ("2401.20004v1", "live", None),
    ):
        assert store.item("run", version, "verified", matrix_result(
            version, title=f"Paper {version}", origin=origin, reading=reading))

    rows = store.results("run")
    exclude = {paper_key(row["version"]) for row in rows
               if reading_present(row["result"].get("reading"))}
    history = store.reading_history(ids["topic_id"], config, question_key(question),
                                    exclude, limit=4)
    assert [item["version"] for item in history] == ["2401.10001v1"]
    matrix = assemble(config, rows, history, [])
    entry = matrix["questions"][0]
    assert [row["version"] for row in entry["rows"]] == [
        "2401.20001v1", "2401.20002v1", "2401.10001v1"]
    assert [row["role"] for row in entry["rows"]] == ["finding", "seed", "history"]
    assert entry["rows"][0]["cells"]["method"]["text"] == "Finding method"
    assert [row["version"] for row in matrix["abstract_band"]] == ["2401.20003v1"]
    assert entry["coverage"]["fulltext"] == 3
    assert entry["coverage"]["findings"] == 1
    assert entry["coverage"]["seeds"] == 1
    assert entry["coverage"]["history"] == 1
    assert entry["coverage"]["abstract_related"] == 1
    assert entry["coverage"]["without_card"] == 1
    assert set(entry["coverage"]["missing_fields"]) == {
        "2401.20001v1", "2401.20002v1", "2401.10001v1"}
    assert matrix["coverage"]["matrix_rows"] == 3
    assert "纳入 3 篇" in matrix["boundaries"][0]["text"]


def test_matrix_single_and_abstract_only_status(tmp_path):
    from paperwatch.matrix import build

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("single", ids["topic_id"], ids["revision_id"], "live", "running"))
    assert store.item("single", "2401.30001v1", "verified", matrix_result(
        "2401.30001v1", reading=matrix_reading("One method")))
    store.execute("UPDATE runs SET status='completed' WHERE id='single'")
    gateway = Gateway(store, "single", config)

    async def ask(*_args, **_kwargs):
        raise AssertionError("single-row matrix must not call the model")

    gateway.ask = ask
    matrix = asyncio.run(build(gateway, store, "single", config, ids["topic_id"], []))
    assert matrix["questions"][0]["status"] == "single"
    assert matrix["questions"][0]["synthesis"]["status"] == "skipped"
    store.delete_run("single")

    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("abstract", ids["topic_id"], ids["revision_id"], "live", "running"))
    assert store.item("abstract", "2401.30002v1", "verified", matrix_result(
        "2401.30002v1", reading=matrix_reading("Only abstract", level="abstract")))
    store.execute("UPDATE runs SET status='completed' WHERE id='abstract'")
    gateway = Gateway(store, "abstract", config)
    gateway.ask = ask
    matrix = asyncio.run(build(gateway, store, "abstract", config,
                               ids["topic_id"], []))
    assert matrix["status"] == "abstract_only"
    assert [row["version"] for row in matrix["abstract_band"]] == ["2401.30002v1"]
    assert matrix["questions"][0]["status"] == "abstract_only"


def matrix_synthesis_inputs():
    from paperwatch.matrix import cells

    reading = matrix_reading("Method A")
    rows = [
        {"version": "2401.40001v1", "title": "A", "role": "finding",
         "decision": "include", "priority": "high", "run": "run",
         "cells": cells(reading)},
        {"version": "2401.40002v1", "title": "B", "role": "seed",
         "decision": "review", "priority": "normal", "run": "run",
         "cells": cells(reading)},
    ]
    facts = {
        "2401.40001v1": [{"id": "fact-a", "statement": "Method A ranks candidates.",
                          "decision_basis": True, "rq_ids": ["rq1"],
                          "evidence": [{"page_index": 2}]}],
        "2401.40002v1": [{"id": "fact-b", "statement": "Method B pools candidates.",
                          "decision_basis": True, "rq_ids": ["rq1"],
                          "evidence": [{"page_index": 4}]}],
    }
    version_results = {version: {"facts": value} for version, value in facts.items()}
    return rows, version_results


def matrix_draft_payload():
    return {
        "judgment": {"reading_order": ["p0", "p1"], "rationale": "Read A first.",
                     "fact_ids": ["f0"]},
        "deltas": [{"field": "method", "paper_ids": ["p0", "p1"],
                    "rationale": "Different ranking units.", "fact_ids": ["f0", "f1"]}],
        "advice": [{"kind": "reading", "text": "Read A section 3.",
                    "paper_ids": ["p0"], "conditions": ["same task"],
                    "unknowns": ["budget"], "fact_ids": ["f0"]}],
        "boundaries": [{"kind": "coverage", "text": "Only two papers.",
                        "fact_ids": []}],
    }


def test_matrix_keeps_only_verified_items(tmp_path):
    from paperwatch.domain import MatrixCheck, MatrixDraft
    from paperwatch.matrix import synthesize

    rows, version_results = matrix_synthesis_inputs()
    gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())

    async def ask(stage, instruction, data, schema, **_kwargs):
        if stage == "matrix":
            return MatrixDraft.model_validate(matrix_draft_payload())
        return MatrixCheck.model_validate({
            "judgment": {"id": "judgment", "verdict": "supported"},
            "deltas": [{"id": "delta-0", "verdict": "supported"}],
            "advice": [{"id": "advice-0", "verdict": "insufficient"}],
            "boundaries": [{"id": "boundary-0", "verdict": "supported"}],
        })

    gateway.ask = ask
    result = asyncio.run(synthesize(gateway, topic().questions[0], rows,
                                    version_results, {"fulltext": 2}))
    assert result["status"] == "verified"
    assert result["judgment"]["reading_order"] == ["2401.40001v1", "2401.40002v1"]
    assert result["deltas"][0]["paper_ids"] == ["2401.40001v1", "2401.40002v1"]
    assert result["deltas"][0]["fact_ids"] == ["fact-a", "fact-b"]
    assert result["advice"] == []
    assert result["boundaries"][0]["id"] == "rq1:boundary-0"
    assert gateway.store.rows("SELECT 1 FROM events WHERE stage='matrix_verdicts'")


def test_matrix_drops_unknown_paper_and_fact_refs(tmp_path):
    from paperwatch.domain import MatrixDraft
    from paperwatch.matrix import synthesize

    rows, version_results = matrix_synthesis_inputs()
    gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
    calls = []

    async def ask(stage, instruction, data, schema, **_kwargs):
        calls.append(stage)
        return MatrixDraft.model_validate({
            "judgment": {"reading_order": ["p99"], "rationale": "Bad.",
                         "fact_ids": ["f99"]},
            "deltas": [], "advice": [], "boundaries": [],
        })

    gateway.ask = ask
    result = asyncio.run(synthesize(gateway, topic().questions[0], rows,
                                    version_results, {"fulltext": 2}))
    assert calls == ["matrix"]
    assert result["status"] == "insufficient"
    assert len(gateway.store.rows(
        "SELECT 1 FROM events WHERE stage='matrix_dropped'")) == 1


def test_matrix_verdict_misalignment_retries_once(tmp_path):
    from paperwatch.domain import MatrixCheck, MatrixDraft
    from paperwatch.matrix import synthesize

    rows, version_results = matrix_synthesis_inputs()
    gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
    verifies = 0

    async def ask(stage, instruction, data, schema, **_kwargs):
        nonlocal verifies
        if stage == "matrix":
            return MatrixDraft.model_validate(matrix_draft_payload())
        verifies += 1
        if verifies == 1:
            return MatrixCheck.model_validate({
                "judgment": None, "deltas": [{"id": "delta-9", "verdict": "supported"}],
                "advice": [], "boundaries": [],
            })
        return MatrixCheck.model_validate({
            "judgment": {"id": "judgment", "verdict": "supported"},
            "deltas": [{"id": "delta-0", "verdict": "supported"}],
            "advice": [{"id": "advice-0", "verdict": "supported"}],
            "boundaries": [{"id": "boundary-0", "verdict": "supported"}],
        })

    gateway.ask = ask
    result = asyncio.run(synthesize(gateway, topic().questions[0], rows,
                                    version_results, {"fulltext": 2}))
    assert verifies == 2
    assert result["status"] == "verified"
    assert gateway.store.rows(
        "SELECT 1 FROM events WHERE stage='matrix_verdict_alignment'")


def test_matrix_simplify_retry(tmp_path):
    from paperwatch.domain import MatrixCheck, MatrixDraft
    from paperwatch.matrix import synthesize

    rows, version_results = matrix_synthesis_inputs()
    gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())
    matrix_calls = 0
    verify_calls = 0

    async def ask(stage, instruction, data, schema, **_kwargs):
        nonlocal matrix_calls, verify_calls
        if stage == "matrix":
            matrix_calls += 1
            return MatrixDraft.model_validate(matrix_draft_payload())
        verify_calls += 1
        verdict = "insufficient" if verify_calls == 1 else "supported"
        return MatrixCheck.model_validate({
            "judgment": {"id": "judgment", "verdict": verdict},
            "deltas": [{"id": "delta-0", "verdict": verdict}],
            "advice": [{"id": "advice-0", "verdict": verdict}],
            "boundaries": [{"id": "boundary-0", "verdict": verdict}],
        })

    gateway.ask = ask
    result = asyncio.run(synthesize(gateway, topic().questions[0], rows,
                                    version_results, {"fulltext": 2}))
    assert matrix_calls == 2 and verify_calls == 2
    assert result["status"] == "verified"
    assert gateway.store.rows("SELECT 1 FROM events WHERE stage='matrix_simplify_retry'")


def test_matrix_budget_unavailable(tmp_path, monkeypatch):
    from paperwatch.matrix import synthesize

    rows, version_results = matrix_synthesis_inputs()
    gateway = Gateway(Store(tmp_path / "state.sqlite"), "run", topic())

    async def ask(*_args, **_kwargs):
        raise AssertionError("budget failure must not call the model")

    gateway.ask = ask
    monkeypatch.setattr("paperwatch.matrix.reserve", lambda *_args, **_kwargs: False)
    result = asyncio.run(synthesize(gateway, topic().questions[0], rows,
                                    version_results, {"fulltext": 2}))
    assert result["status"] == "unavailable"
    assert gateway.store.rows("SELECT 1 FROM events WHERE stage='matrix_unavailable'")


def test_evaluate_key_facts_use_version_ordinal():
    from paperwatch.evaluate import key_facts

    entry = {"paper": {"version": "2401.1v1"},
             "facts": [{"id": "a", "decision_basis": False},
                       {"id": "b", "decision_basis": True},
                       {"id": "c", "decision_basis": True}]}
    assert key_facts(entry) == {"2401.1v1:0", "2401.1v1:1"}


def test_evaluate_matrix_metrics_and_reader_agreement(tmp_path):
    from paperwatch.evaluate import label_skeleton, metrics

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)

    def payload(version, decision, facts):
        return {"paper": {"version": version, "title": version},
                "decision": decision, "priority": "high", "origin": "live",
                "facts": facts, "questions": {"rq1": config.questions[0].model_dump()},
                "relevance": [], "comparison": {"deltas": [], "suggestions": []}}

    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "completed"))
    facts_one = [{"id": "a", "statement": "background", "decision_basis": False},
                 {"id": "b", "statement": "key", "decision_basis": True}]
    facts_two = [{"id": "c", "statement": "key", "decision_basis": True}]
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("run", "2401.60001v1", "verified",
                   dump(payload("2401.60001v1", "include", facts_one))))
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("run", "2401.60002v1", "verified",
                   dump(payload("2401.60002v1", "review", facts_two))))
    store.save_matrix("run", "q", {
        "questions": [{"rq_id": "rq1", "status": "compared", "synthesis": {
            "deltas": [{"id": "rq1:delta-0"}],
            "advice": [{"id": "rq1:advice-0"}],
            "boundaries": [{"id": "rq1:boundary-0"}]}}],
        "boundaries": [{"id": "global:boundary-0"}],
    })
    labels = {
        "relevant_versions": ["2401.60001v1"], "negative_versions": [],
        "key_facts": {"2401.60001v1:0": True, "2401.60002v1:0": False},
        "matrix": {"deltas": {"rq1:delta-0": True},
                   "advice": {"rq1:advice-0": False},
                   "boundaries": {"rq1:boundary-0": True, "global:boundary-0": False}},
        "reader_decisions": {"2401.60001v1": "include", "2401.60002v1": "review"},
        "reader_skips": {"2401.60001v1": True, "2401.60002v1": True},
    }
    data = metrics(store, "run", labels)
    assert data["key_facts"]["numerator"] == 1
    assert data["key_facts"]["denominator"] == 2
    assert data["key_facts"]["value"] == 0.5
    assert data["matrix_deltas"]["value"] == 1.0
    assert data["matrix_advice"]["value"] == 0.0
    assert data["matrix_boundaries"]["value"] == 0.5
    assert data["reader_agreement"]["value"] == 1.0
    assert data["reader_skips"]["value"] == 1.0
    assert data["matrix_status"] == {"rq1": "compared"}

    partial = {**labels, "reader_decisions": {"2401.60001v1": "include"},
               "reader_skips": {"2401.60001v1": True}}
    data = metrics(store, "run", partial)
    assert data["reader_agreement"]["value"] is None
    assert data["reader_agreement"]["labeled"] == 1
    assert data["reader_skips"]["value"] is None
    assert data["reader_skips"]["labeled"] == 1
    assert data["unlabeled_reader_decisions"] == ["2401.60002v1"]
    assert data["unlabeled_reader_skips"] == ["2401.60002v1"]

    incomplete = {**labels, "key_facts": {"2401.60001v1:0": None,
                                          "2401.60002v1:0": True}}
    data = metrics(store, "run", incomplete)
    assert data["key_facts"]["labeled"] == 1
    assert data["unlabeled_key_facts"] == ["2401.60001v1:0"]

    skeleton = label_skeleton(store, "run")
    assert "2401.60001v1:0" in skeleton["key_facts"]
    assert "rq1:delta-0" in skeleton["matrix"]["deltas"]
    assert skeleton["reader_decisions"] == {"2401.60001v1": None,
                                            "2401.60002v1": None}


def test_history_endpoint_lists_runs(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic().model_dump(mode="json")
        record = client.post("/api/topics", json=config).json()
        store = client.app.state.service.store
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live", "completed"))
        store.execute("INSERT INTO requests VALUES(?,?,?,?,?,?,?)",
                      ("r1", "run", "triage", "0", "ok", "0.10", None))
        store.execute("INSERT INTO items VALUES(?,?,?,?)",
                      ("run", "2401.15064v1", "verified",
                       dump({"paper": {"version": "2401.15064v1"}})))
        data = client.get(f"/api/topics/{record['topic_id']}/history").json()
        assert data["total"] == 1
        entry = data["items"][0]
        assert entry["id"] == "run" and entry["cost"] == "0.10" and entry["requests"] == 1
        assert entry["counts"]["verified"] == 1
        assert entry["revision_name"] == config["name"]
        assert entry["max_cost"] == str(config["max_cost"])
        assert entry["categories"] == config["categories"]


def test_continue_pins_historical_revision(tmp_path, monkeypatch):
    import time
    from decimal import Decimal

    from paperwatch.domain import Topic
    from paperwatch.tools import Model

    monkeypatch.setattr(Model, "from_env",
                        classmethod(lambda cls: Model("https://example.org", "m", "k",
                                                      Decimal(0), Decimal(0))))

    async def discover(*_args, **_kwargs):
        return {}, {}, [], {}

    monkeypatch.setattr("paperwatch.application.discover", discover)
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic().model_copy(update={"seeds": []}).model_dump(mode="json")
        record = client.post("/api/topics", json=config).json()
        store = client.app.state.service.store
        store.save_topic(Topic.model_validate({**config, "interval_minutes": 30}),
                         record["topic_id"], record["revision_id"])
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("old", record["topic_id"], record["revision_id"], "live", "completed"))
        response = client.post("/api/runs/old/continue", json={})
        assert response.status_code == 202, response.text
        new_run = response.json()["run_id"]
        state = {"status": "running"}
        for _ in range(300):
            state = client.get("/api/runs/" + new_run).json()
            if state["status"] != "running":
                break
            time.sleep(0.02)
        assert state["revision"] == record["revision_id"]
        assert state["status"] != "running"


def test_delete_run_and_topic_cascade(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic().model_dump(mode="json")
        record = client.post("/api/topics", json=config).json()
        store = client.app.state.service.store
        for run_id in ("run1", "run2"):
            store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                          (run_id, record["topic_id"], record["revision_id"], "live", "completed"))
            store.execute("INSERT INTO items VALUES(?,?,?,?)",
                          (run_id, "2401.15064v1", "verified",
                           dump({"paper": {"version": "2401.15064v1"}})))
            store.execute("INSERT INTO events(run,stage,data) VALUES(?,?,?)",
                          (run_id, "run_started", "{}"))
            store.execute("INSERT INTO requests VALUES(?,?,?,?,?,?,?)",
                          ("req-" + run_id, run_id, "triage", "0", "ok", "0.01", None))
        assert client.request("DELETE", "/api/runs/run1", json={}).status_code == 204
        assert store.rows("SELECT 1 FROM runs WHERE id='run1'") == []
        assert store.rows("SELECT 1 FROM items WHERE run='run1'") == []
        assert store.rows("SELECT 1 FROM events WHERE run='run1'") == []
        assert store.rows("SELECT 1 FROM requests WHERE run='run1'") == []
        assert store.rows("SELECT 1 FROM runs WHERE id='run2'")

        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("live-run", record["topic_id"], record["revision_id"], "live", "running"))
        assert client.request("DELETE", "/api/runs/live-run", json={}).status_code == 409
        store.execute("UPDATE runs SET status='completed' WHERE id='live-run'")

        assert client.request("DELETE", f"/api/topics/{record['topic_id']}",
                              json={}).status_code == 204
        assert store.rows("SELECT 1 FROM runs WHERE topic=?", (record["topic_id"],)) == []
        assert store.rows("SELECT 1 FROM revisions WHERE topic=?", (record["topic_id"],)) == []
        assert store.rows("SELECT 1 FROM items WHERE run='run2'") == []


def test_backlog_state_machine_and_attempts(tmp_path):
    from datetime import UTC, datetime, timedelta

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    now = datetime(2026, 11, 28, 12, tzinfo=UTC)
    candidate = paper()
    store.backlog_ingest(ids["topic_id"], survey,
                         {candidate.version: {"paper": candidate, "sources": [],
                                              "origin": "base"}},
                         now=now.isoformat())
    admitted = store.backlog_admit(ids["topic_id"], survey, 5, now=now.isoformat(), run="run")
    assert [row["version"] for row in admitted] == [candidate.version]
    assert store.backlog_counts(ids["topic_id"], survey)["active"] == 1

    # A limit is not a paper failure: no attempt consumed.
    assert store.backlog_retry(ids["topic_id"], survey, candidate.version, "limit",
                               now=now.isoformat())
    row, = store.backlog_rows(ids["topic_id"], survey)
    assert row["state"] == "queued" and row["attempts"] == 0
    assert row["next_attempt"] is None

    # Real errors back off and age out after three attempts.
    store.backlog_retry(ids["topic_id"], survey, candidate.version, "error",
                        now=now.isoformat(), count_attempt=True)
    row, = store.backlog_rows(ids["topic_id"], survey)
    assert row["attempts"] == 1
    assert row["next_attempt"] > now.isoformat()
    store.backlog_retry(ids["topic_id"], survey, candidate.version, "error",
                        now=now.isoformat(), count_attempt=True)
    assert store.backlog_rows(ids["topic_id"], survey)[0]["attempts"] == 2
    store.backlog_retry(ids["topic_id"], survey, candidate.version, "error",
                        now=now.isoformat(), count_attempt=True)
    row, = store.backlog_rows(ids["topic_id"], survey)
    assert row["state"] == "aged" and row["attempts"] == 3

    # Waiting is not a research decision; old work remains eligible.
    stale = paper().model_copy(update={"version": "2401.15065v1"})
    store.backlog_ingest(ids["topic_id"], survey,
                         {stale.version: {"paper": stale, "sources": [], "origin": "base"}},
                         now=(now - timedelta(days=15)).isoformat())
    store.backlog_admit(ids["topic_id"], survey, 5, now=now.isoformat(), run="run")
    states = {row["version"]: row["state"] for row in store.backlog_rows(ids["topic_id"], survey)}
    assert states[stale.version] == "active"


def test_backlog_restores_old_stale_entries_and_prevents_starvation(tmp_path):
    from datetime import UTC, datetime, timedelta
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    now = datetime(2026, 11, 30, tzinfo=UTC)
    old = paper().model_copy(update={"version": "2401.15065v1"})
    fresh = paper().model_copy(update={"version": "2401.15066v1"})
    store.backlog_ingest(ids["topic_id"], survey, {old.version: {"paper": old, "origin": "expanded"}},
                         now=(now - timedelta(days=30)).isoformat())
    store.execute("UPDATE backlog SET state='aged', reason='stale' WHERE version=?", (old.version,))
    store.backlog_ingest(ids["topic_id"], survey, {fresh.version: {"paper": fresh, "origin": "expanded"}},
                         now=now.isoformat())
    assert store.backlog_admit(ids["topic_id"], survey, 0, now=now.isoformat()) == []
    chosen = store.backlog_admit(ids["topic_id"], survey, 1, now=now.isoformat(), run="run")
    assert [row["version"] for row in chosen] == [old.version]


def test_backlog_ingest_dedupes_versions_by_paper_key(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    first = paper()
    newer = first.model_copy(update={"version": "2401.15064v2", "title": "Newer"})
    store.backlog_ingest(ids["topic_id"], survey,
                         {first.version: {"paper": first, "sources": [], "origin": "base"}})
    store.backlog_ingest(ids["topic_id"], survey,
                         {newer.version: {"paper": newer, "sources": [], "origin": "base"}})
    row, = store.backlog_rows(ids["topic_id"], survey)
    assert row["version"] == newer.version and row["title"] == "Newer"
    store.backlog_settle(ids["topic_id"], survey, newer.version, "done", "verified")
    store.backlog_ingest(ids["topic_id"], survey,
                         {newer.version: {"paper": newer, "sources": [], "origin": "base"}})
    assert store.backlog_rows(ids["topic_id"], survey)[0]["state"] == "done"


def test_migration_v4_backfills_deferred_and_is_idempotent(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    candidate = paper()
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("old", ids["topic_id"], ids["revision_id"], "live", "partial"))
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("old", candidate.version, "deferred", dump({
                      "paper": candidate.model_dump(), "questions": questions,
                      "origin": "live", "discovery_sources": [], "reason": "capacity"})))
    store.execute("DELETE FROM backlog")
    store.execute("PRAGMA user_version=3")
    reopened = Store(tmp_path / "state.sqlite")
    assert reopened.rows("PRAGMA user_version")[0]["user_version"] == SCHEMA_VERSION
    survey = question_key(questions)
    rows = reopened.rows("SELECT paper_key,state,origin,attempts FROM backlog "
                         "WHERE question_key=?", (survey,))
    assert rows == [{"paper_key": paper_key(candidate.version), "state": "queued",
                     "origin": "pending", "attempts": 1}]
    Store(tmp_path / "state.sqlite")
    assert reopened.rows("SELECT COUNT(*) AS n FROM backlog")[0]["n"] == 1


def test_migration_v4_adds_cycle_column_to_old_runs(tmp_path):
    import sqlite3

    path = tmp_path / "old.sqlite"
    db = sqlite3.connect(path)
    db.executescript("""
        CREATE TABLE runs(id TEXT PRIMARY KEY, topic TEXT, revision TEXT, mode TEXT,
                          status TEXT, started TEXT, ended TEXT, snapshot TEXT,
                          cancel INTEGER DEFAULT 0);
    """)
    db.execute("PRAGMA user_version=3")
    db.commit()
    db.close()
    store = Store(path)
    columns = {row["name"] for row in store.rows("PRAGMA table_info(runs)")}
    assert "cycle" in columns
    assert store.rows("PRAGMA user_version")[0]["user_version"] == SCHEMA_VERSION


def test_cycle_lifecycle_and_spend(tmp_path):
    from decimal import Decimal

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    cycle = store.open_cycle(ids["topic_id"], survey, Decimal("0.5"))
    assert store.open_cycle(ids["topic_id"], survey)["id"] == cycle["id"]
    other = store.open_cycle(ids["topic_id"], "another-survey")
    assert store.cycle(cycle["id"])["status"] == "superseded"
    store.execute("INSERT INTO runs(id,topic,revision,mode,status,cycle) VALUES(?,?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "completed",
                   other["id"]))
    store.execute("INSERT INTO requests VALUES (?,?,?,?,?,?,?)",
                  ("r1", "run", "triage", "0.10", "ok", "0.10", None))
    assert store.cycle_spend(other["id"]) == Decimal("0.10")
    store.delete_topic(ids["topic_id"])
    assert store.rows("SELECT COUNT(*) AS n FROM cycles")[0]["n"] == 0
    assert store.rows("SELECT COUNT(*) AS n FROM backlog")[0]["n"] == 0


def test_reconcile_resets_active_backlog(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    candidate = paper()
    store.backlog_ingest(ids["topic_id"], survey,
                         {candidate.version: {"paper": candidate, "sources": [],
                                              "origin": "base"}})
    store.backlog_admit(ids["topic_id"], survey, 1, run="old")
    summary = store.reconcile()
    assert set(summary) == {"runs", "active_items", "unsettled_requests"}
    row, = store.backlog_rows(ids["topic_id"], survey)
    assert row["state"] == "queued" and row["attempts"] == 0


def test_gateway_cycle_budget_denies_even_when_run_budget_allows(tmp_path):
    from decimal import Decimal

    from paperwatch.tools import Gateway, Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"cycle_cost": Decimal("0.01")})
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    cycle = store.open_cycle(ids["topic_id"], survey, config.cycle_cost)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status,cycle) VALUES(?,?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running",
                   cycle["id"]))
    store.execute("INSERT INTO requests VALUES (?,?,?,?,?,?,?)",
                  ("r1", "run", "triage", "0.009", "ok", "0.009", None))
    model = Model("https://example.org", "test", "k", Decimal(1), Decimal(1))
    gateway = Gateway(store, "run", config, model, cycle=cycle["id"])
    # Unit price is 0.014 at $1/Mtok; only 0.001 remains in the cycle.
    assert gateway.can_reserve(1) is False
    gateway.cycle_budget = None
    assert gateway.can_reserve(1) is True


def test_gateway_records_limit_reason(tmp_path):
    import time
    from decimal import Decimal

    from paperwatch.tools import Gateway, Model

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    gateway = Gateway(store, "run", config, model)
    gateway.deadline = time.monotonic() - 1
    with pytest.raises(Limit):
        gateway.guard()
    assert gateway.limit_reason == "deadline"


def test_backlog_admission_matches_expanded_slot_order(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    base = paper().model_copy(update={"updated": "2026-11-27T00:00:00Z"})
    newer = paper().model_copy(update={"version": "2401.15065v1",
                                       "updated": "2026-11-28T00:00:00Z"})
    extra = paper().model_copy(update={"version": "2401.15066v1",
                                       "updated": "2026-11-26T00:00:00Z"})
    second = paper().model_copy(update={"version": "2401.15067v1",
                                        "updated": "2026-11-26T00:00:00Z"})
    overflow = paper().model_copy(update={"version": "2401.15068v1",
                                          "updated": "2026-11-28T12:00:00Z"})
    ingest = {}
    for index, candidate in enumerate((extra, second, overflow)):
        ingest[candidate.version] = {"paper": candidate, "sources": [],
                                     "origin": "expanded", "priority": index}
    for candidate in (base, newer):
        ingest[candidate.version] = {"paper": candidate, "sources": [], "origin": "base"}
    store.backlog_ingest(ids["topic_id"], survey, ingest)
    admitted = store.backlog_admit(ids["topic_id"], survey, 3, run="run")
    assert [row["version"] for row in admitted] == [
        extra.version, second.version, newer.version]


def _queue_fakes(monkeypatch, questions, screened, decision="skip"):
    async def triage(_, candidate):
        screened.append(candidate.version)
        return Triage(signal="clear_negative", depth_needed=False, high_priority=False,
                      proposal=Proposal(claims=[], gap=None, search=None))

    async def investigate(*_args, **_kwargs):
        return {"decision": decision, "priority": "normal", "reason": "Verified",
                "evidence_status": "complete", "facts": [], "relevance": [],
                "questions": questions, "rules": {}, "rule_details": [], "exclusions": [],
                "unresolved_gaps": [], "comparison": {}, "reading": {}}, False

    async def compare(*_args, **_kwargs):
        return {}

    monkeypatch.setattr("paperwatch.application.triage", triage)
    monkeypatch.setattr("paperwatch.application.investigate", investigate)
    monkeypatch.setattr("paperwatch.application.compare", compare)


def test_run_drains_backlog_across_rounds(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": [], "max_candidates": 1})
    ids = store.save_topic(config)
    application = Application(store)
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    first = paper()
    second = first.model_copy(update={"version": "2401.15065v1", "title": "Second",
                                      "updated": "2026-11-26T10:00:00Z"})
    screened = []

    async def discover(*_args, **_kwargs):
        return {first.version: first, second.version: second}, {}, [], {}

    monkeypatch.setattr("paperwatch.application.discover", discover)
    _queue_fakes(monkeypatch, questions, screened)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))

    async def run(run_id):
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      (run_id, ids["topic_id"], ids["revision_id"], "live", "running"))
        await application.run(run_id, ids["topic_id"], ids["revision_id"], config,
                              "live", None, model)

    asyncio.run(run("run1"))
    assert screened == [first.version]
    survey = question_key(questions)
    counts = store.backlog_counts(ids["topic_id"], survey)
    assert counts["done"] == 1 and counts["queued"] == 1
    reasons = [json.loads(row["data"])["reason"] for row in store.rows(
        "SELECT data FROM events WHERE run='run1' AND stage='run_terminated'")]
    assert reasons == ["capacity"]

    asyncio.run(run("run2"))
    assert screened == [first.version, second.version]
    counts = store.backlog_counts(ids["topic_id"], survey)
    assert counts["done"] == 2 and counts["queued"] == 0
    reasons = [json.loads(row["data"])["reason"] for row in store.rows(
        "SELECT data FROM events WHERE run='run2' AND stage='run_terminated'")]
    assert reasons == ["drained"]
    cycle, = store.rows("SELECT status FROM cycles")
    assert cycle["status"] == "closed"


def test_incomplete_discovery_does_not_close_cycle(tmp_path, monkeypatch):
    from decimal import Decimal
    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": [], "cycle_cost": Decimal("0.05")})
    ids = store.save_topic(config)
    application = Application(store)

    async def discover(*_args, **_kwargs):
        return {}, {}, [(ids["revision_id"], "query", None, "2026-11-01T00:00:00+00:00")], {}

    monkeypatch.setattr("paperwatch.application.discover", discover)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    reason = json.loads(store.rows("SELECT data FROM events WHERE run='run' "
                                   "AND stage='run_terminated'")[0]["data"])["reason"]
    assert reason == "discovery_incomplete"
    assert store.rows("SELECT status FROM cycles")[0]["status"] == "open"
    assert store.rows("SELECT status FROM runs WHERE id='run'")[0]["status"] == "partial"

    async def complete(*_args, **_kwargs):
        return {}, {}, [(ids["revision_id"], "query", "2026-11-30T00:00:00+00:00", None)], {}

    monkeypatch.setattr("paperwatch.application.discover", complete)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run2", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run2", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    cycles = store.rows("SELECT id,status FROM cycles")
    assert len(cycles) == 1 and cycles[0]["status"] == "closed"
    assert {row["cycle"] for row in store.rows("SELECT cycle FROM runs")} == {cycles[0]["id"]}


def test_failed_expanded_discovery_cannot_report_completed(tmp_path, monkeypatch):
    from decimal import Decimal
    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": [], "cycle_cost": Decimal("0.05")})
    ids = store.save_topic(config)
    app = Application(store)

    async def discover(gateway, *_args, **_kwargs):
        gateway.event("discovery", origin="expanded", coverage="partial", reason="source_unavailable")
        return {}, {}, [(ids["revision_id"], "base", "2026-11-30T00:00:00+00:00", None)], {}

    monkeypatch.setattr("paperwatch.application.discover", discover)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(app.run("run", ids["topic_id"], ids["revision_id"], config, "live", None, model))
    assert store.rows("SELECT status FROM runs WHERE id='run'")[0]["status"] == "partial"
    assert store.rows("SELECT status FROM cycles")[0]["status"] == "open"
    termination = store.rows("SELECT data FROM events WHERE run='run' AND stage='run_terminated'")
    assert json.loads(termination[-1]["data"])["reason"] == "discovery_incomplete"


def test_pending_research_tasks_do_not_close_cycle(tmp_path, monkeypatch):
    from decimal import Decimal
    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": [], "cycle_cost": Decimal("0.05")})
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    app = Application(store)

    async def discover(*_args, **_kwargs):
        store.add_task(ids["topic_id"], survey, "expand", "additional query")
        return {}, {}, [(ids["revision_id"], "base", "2026-11-30T00:00:00+00:00", None)], {}

    monkeypatch.setattr("paperwatch.application.discover", discover)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(app.run("run", ids["topic_id"], ids["revision_id"], config, "live", None, model))
    assert store.rows("SELECT status FROM runs WHERE id='run'")[0]["status"] == "partial"
    assert store.rows("SELECT status FROM cycles")[0]["status"] == "open"
    termination = store.rows("SELECT data FROM events WHERE run='run' AND stage='run_terminated'")
    assert json.loads(termination[-1]["data"])["reason"] == "tasks_pending"


def test_run_terminated_budget_and_low_yield(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": [], "max_candidates": 5})
    ids = store.save_topic(config)
    application = Application(store)
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    survey = question_key(questions)
    candidate = paper()
    backed_off = candidate.model_copy(update={"version": "2401.15065v1"})

    async def discover(*_args, **_kwargs):
        return {candidate.version: candidate}, {}, [], {}

    monkeypatch.setattr("paperwatch.application.discover", discover)
    screened = []
    _queue_fakes(monkeypatch, questions, screened)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))

    # A queued row waiting out its backoff is eligible but not admitted; the
    # round produces no positive decision, so it ends on marginal gain.
    store.backlog_ingest(ids["topic_id"], survey,
                         {backed_off.version: {"paper": backed_off, "sources": [],
                                               "origin": "base"}})
    store.backlog_retry(ids["topic_id"], survey, backed_off.version, "error",
                        count_attempt=True)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    reason, = [json.loads(row["data"])["reason"] for row in store.rows(
        "SELECT data FROM events WHERE stage='run_terminated'")]
    assert reason == "low_yield"

    # A limit raised during screening reports budget with the gateway reason.
    async def limited_triage(_, candidate):
        raise Limit("budget")

    monkeypatch.setattr("paperwatch.application.triage", limited_triage)
    store.backlog_retry(ids["topic_id"], survey, backed_off.version, "retry")
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run2", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run2", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    data, = [json.loads(row["data"]) for row in store.rows(
        "SELECT data FROM events WHERE run='run2' AND stage='run_terminated'")]
    assert data["reason"] == "budget" and data["detail"] == "limit"


def test_review_rejects_and_restores_backlog(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    candidate = paper()
    store.backlog_ingest(ids["topic_id"], survey,
                         {candidate.version: {"paper": candidate, "sources": [],
                                              "origin": "base"}})
    store.backlog_review(ids["topic_id"], candidate.version, "exclude")
    assert store.backlog_rows(ids["topic_id"], survey)[0]["state"] == "rejected"
    store.backlog_review(ids["topic_id"], candidate.version, "restore")
    assert store.backlog_rows(ids["topic_id"], survey)[0]["state"] == "queued"


def test_fixture_and_retry_do_not_touch_backlog(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    candidate = paper()
    config = topic().model_copy(update={"seeds": [], "fixture_versions": [candidate.version]})
    ids = store.save_topic(config)
    application = Application(store)
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    screened = []

    async def fixed(*_args, **_kwargs):
        return [candidate]

    monkeypatch.setattr("paperwatch.application.fixtures", fixed)
    monkeypatch.setattr("paperwatch.application.exact", fixed)
    _queue_fakes(monkeypatch, questions, screened)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))

    async def run(run_id, mode, target=None):
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      (run_id, ids["topic_id"], ids["revision_id"], mode, "running"))
        await application.run(run_id, ids["topic_id"], ids["revision_id"], config,
                              mode, target, model)

    asyncio.run(run("fixture-run", "fixture"))
    asyncio.run(run("retry-run", "retry", candidate.version))
    assert store.rows("SELECT COUNT(*) AS n FROM backlog")[0]["n"] == 0
    assert store.rows("SELECT COUNT(*) AS n FROM cycles")[0]["n"] == 0
    survey = question_key(questions)
    store.backlog_ingest(ids["topic_id"], survey,
                         {candidate.version: {"paper": candidate, "origin": "base"}})
    asyncio.run(run("retry-again", "retry", candidate.version))
    assert store.backlog_rows(ids["topic_id"], survey)[0]["state"] == "done"


def test_estimate_reports_backlog_and_rounds(tmp_path):
    from decimal import Decimal

    from paperwatch.application import estimate as queue_estimate

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"cycle_cost": Decimal("0.5")})
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("old", ids["topic_id"], ids["revision_id"], "live", "completed"))
    store.execute("INSERT INTO item_meta VALUES(?,?,?,?,?,?)",
                  ("old", "2401.15064v1", survey, "include", "high", "2026-11-28"))
    for index, (stage, cost) in enumerate((("triage", "0.10"), ("analyze", "0.20"),
                                           ("verify", "0.20"))):
        store.execute("INSERT INTO requests VALUES (?,?,?,?,?,?,?)",
                      (f"r{index}", "old", stage, cost, "ok", cost, None))
    cycle = store.open_cycle(ids["topic_id"], survey, config.cycle_cost)
    first, second = paper(), paper().model_copy(update={"version": "2401.15065v1"})
    store.backlog_ingest(ids["topic_id"], survey,
                         {p.version: {"paper": p, "sources": [], "origin": "base"}
                          for p in (first, second)})
    data = queue_estimate(store, ids["topic_id"], survey, config)
    assert data["queued"] == 2
    assert Decimal(data["unit"]["triage"]) == Decimal("0.1")
    assert Decimal(data["unit"]["deep"]) == Decimal("0.4")
    assert Decimal(data["remaining_cost"]) == Decimal("0.5")
    assert data["estimated_rounds"] == 1
    assert data["estimated_cycles"] == 1
    assert data["cycle"]["id"] == cycle["id"]


def test_digest_counts_and_anomalies(tmp_path):
    from datetime import UTC, datetime, timedelta

    from paperwatch.storage import now_iso

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    store.execute("INSERT INTO runs(id,topic,revision,mode,status,started) VALUES(?,?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "partial",
                   now_iso()))
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("run", "2401.15064v1", "verified", dump({
                      "paper": paper().model_dump(), "questions": questions,
                      "origin": "live", "decision": "include", "priority": "high"})))
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  ("run", "2401.15065v1", "deferred", dump({
                      "paper": paper().model_dump(), "questions": questions,
                      "origin": "live", "reason": "capacity"})))
    store.execute("INSERT INTO requests VALUES (?,?,?,?,?,?,?)",
                  ("r1", "run", "triage", "0.01", "ok", "0.01", None))
    store.execute("INSERT INTO requests VALUES (?,?,?,?,?,?,?)",
                  ("r2", "run", "verify", "0.02", "malformed", "0.02", None))
    store.execute("INSERT INTO events(run,stage,data) VALUES (?,?,?)",
                  ("run", "run_error", "{}"))
    now = datetime.now(UTC)
    data = store.digest(ids["topic_id"], survey, now - timedelta(days=1), now)
    assert data["runs"]["count"] == 1
    assert data["runs"]["statuses"] == {"partial": 1}
    assert data["items"] == {"include": 1, "review": 0, "skip": 0,
                             "deferred": 1, "error": 0}
    assert data["anomalies"]["failed_requests"] == 1
    assert data["anomalies"]["run_error"] == 1
    assert data["anomalies"]["failed_runs"] == 1


def test_digest_backlog_endpoint_and_phase_label(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic()
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        store = client.app.state.service.store
        survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
        candidate = paper()
        store.backlog_ingest(record["topic_id"], survey,
                             {candidate.version: {"paper": candidate, "sources": [],
                                                  "origin": "base"}})
        backlog = client.get(f"/api/topics/{record['topic_id']}/backlog").json()
        assert backlog["counts"]["new"] == 1
        assert backlog["items"][0]["version"] == candidate.version
        filtered = client.get(f"/api/topics/{record['topic_id']}/backlog?state=done").json()
        assert filtered["items"] == []
        digest = client.get(f"/api/topics/{record['topic_id']}/digest?days=1").json()
        assert digest["backlog"]["new_in_window"] == 1
        assert digest["anomalies"]["failed_requests"] == 0
        store.execute("INSERT INTO runs(id,status) VALUES ('run','interrupted')")
        store.execute("INSERT INTO events(run,stage,data) VALUES ('run','run_terminated','{}')")
        assert client.get("/api/runs/run").json()["phase_label"] == "本轮终止"


def test_delete_run_refuses_open_cycle(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic()
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        store = client.app.state.service.store
        survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
        cycle = store.open_cycle(record["topic_id"], survey)
        store.execute("INSERT INTO runs(id,topic,revision,mode,status,cycle) "
                      "VALUES(?,?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live",
                       "completed", cycle["id"]))
        assert client.request("DELETE", "/api/runs/run", json={}).status_code == 409
        store.close_cycle(cycle["id"])
        assert client.request("DELETE", "/api/runs/run", json={}).status_code == 204


def test_reopen_cycle_adopts_new_budget(tmp_path):
    from decimal import Decimal

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    cycle = store.open_cycle(ids["topic_id"], survey, Decimal("0.5"))
    same = store.open_cycle(ids["topic_id"], survey, Decimal("0.8"))
    assert same["id"] == cycle["id"] and same["budget"] == "0.8"
    store.execute("INSERT INTO runs(id,topic,revision,mode,status,cycle) VALUES(?,?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "completed",
                   cycle["id"]))
    store.execute("INSERT INTO requests VALUES (?,?,?,?,?,?,?)",
                  ("r1", "run", "triage", "0.9", "ok", "0.9", None))
    fresh = store.open_cycle(ids["topic_id"], survey, Decimal("0.8"))
    assert fresh["id"] != cycle["id"]
    assert store.cycle(cycle["id"])["status"] == "exhausted"


def test_run_terminated_reports_request_budget(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": [], "max_requests": 3})
    ids = store.save_topic(config)
    application = Application(store)
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    candidate = paper()

    async def discover(*_args, **_kwargs):
        return {candidate.version: candidate}, {}, [], {}

    async def triage(*_args, **_kwargs):
        raise AssertionError("reserve must block before screening")

    monkeypatch.setattr("paperwatch.application.discover", discover)
    monkeypatch.setattr("paperwatch.application.triage", triage)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    data, = [json.loads(row["data"]) for row in store.rows(
        "SELECT data FROM events WHERE stage='run_terminated'")]
    assert data["reason"] == "budget" and data["detail"] == "requests"
    survey = question_key(questions)
    assert store.backlog_counts(ids["topic_id"], survey)["queued"] == 1


def _plan_gateway(store, config, draft, run="run"):
    from decimal import Decimal

    from paperwatch.tools import Gateway, Model

    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    gateway = Gateway(store, run, config, model)
    gateway.asks = []

    async def ask(stage, instruction, data, schema, reserve_followup=0):
        gateway.asks.append({"stage": stage, "instruction": instruction,
                             "data": data, "schema": schema})
        return draft

    gateway.ask = ask
    return gateway


def test_planner_schemas_are_strict():
    from paperwatch.domain import PlannerDraft

    base = {"rationale": "plan"}
    assert PlannerDraft.model_validate(base).queries == []
    with pytest.raises(ValueError):
        PlannerDraft.model_validate({**base, "extra": 1})
    with pytest.raises(ValueError):
        PlannerDraft.model_validate({**base, "queries": [
            {"rq_ids": ["rq1"], "term_groups": [["a"]], "rationale": "x"}] * 3})
    with pytest.raises(ValueError):
        PlannerDraft.model_validate({**base, "focuses": [
            {"rq_id": "rq1", "weight": "urgent"}]})
    with pytest.raises(ValueError):
        PlannerDraft.model_validate({**base, "stop": "stop"})
    with pytest.raises(ValueError):
        PlannerDraft.model_validate({**base, "probes": ["x"] * 4})


def test_plan_run_builds_context_and_validates(tmp_path):
    from paperwatch.domain import PlannerDraft
    from paperwatch.planner import plan_run

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    store.record_query_yield("old", ids["topic_id"], survey, [{
        "query": 'all:"process reward model"', "origin": "base", "candidates": 9,
        "unique_candidates": 4, "screened": 6, "deep": 2, "positive": 0}])
    draft = PlannerDraft.model_validate({
        "queries": [
            {"rq_ids": ["rq1"], "term_groups": [["stepwise", "reward"]],
             "rationale": "alias", "family": "mechanism_alias"},
            {"rq_ids": ["rq9"], "term_groups": [["unknown"]], "rationale": "bad"},
        ],
        "focuses": [{"rq_id": "rq1", "weight": "high", "reason": "core"}],
        "probes": ["candidate ranking"],
        "rationale": "focus rq1",
    })
    gateway = _plan_gateway(store, config, draft)
    result = asyncio.run(plan_run(
        gateway, store, "run", config, ids["topic_id"], survey, "start", wave=1,
        units={"triage": None, "deep": None, "search": "0.001"},
        base={}, sources={}, coverage_gaps={"rq1"}, seen_keys=set(), executed=[]))
    assert result["status"] == "ok"
    assert [query["query"] for query in result["plan"]["queries"]]
    assert result["plan"]["focuses"][0]["rq_id"] == "rq1"
    assert result["plan"]["probes"] == ["candidate ranking"]
    assert store.plans("run")
    assert store.rows("SELECT 1 FROM events WHERE stage='plan_query_rejected'")
    context = gateway.asks[0]["data"]
    for key in ("questions", "coverage", "open_questions", "backlog", "budget",
                "reviews", "query_yields", "configured_queries"):
        assert key in context
    assert context["coverage"]["coverage_gaps"] == ["rq1"]
    assert any(row["query"] == 'all:"process reward model"'
               for row in context["query_yields"])


def test_plan_downweights_low_yield_query(tmp_path):
    from paperwatch.discovery import query_key as query_fingerprint
    from paperwatch.discovery import query_text as render_query
    from paperwatch.domain import PlannerDraft, PlannerQuery
    from paperwatch.planner import plan_run

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    query = PlannerQuery(rq_ids=["rq1"], term_groups=[["stepwise", "reward"]],
                         rationale="alias")
    text = render_query(query, config.categories)
    for old_run in ("old1", "old2"):
        store.record_query_yield(old_run, ids["topic_id"], survey, [{
            "query": text, "origin": "expanded", "candidates": 6,
            "unique_candidates": 4, "screened": 4, "deep": 1, "positive": 0}])
    gateway = _plan_gateway(store, config,
                            PlannerDraft.model_validate({
                                "queries": [query.model_dump() | {"rationale": "alias"}],
                                "rationale": "repeat"}))
    result = asyncio.run(plan_run(
        gateway, store, "run", config, ids["topic_id"], survey, "start", wave=1,
        units={"triage": None, "deep": None, "search": "0.001"},
        seen_keys={query_fingerprint(item) for item in config.queries}))
    assert result["plan"]["queries"][0]["downweighted"] is True
    assert store.rows("SELECT 1 FROM events WHERE stage='plan_query_downweighted'")


def test_plan_failure_modes(tmp_path):
    from paperwatch.domain import PlannerDraft
    from paperwatch.planner import plan_run
    from paperwatch.tools import Auth, ToolError

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})

    async def failing(_stage, _instruction, _data, _schema, reserve_followup=0):
        raise ToolError("down")

    gateway = _plan_gateway(store, config, PlannerDraft(rationale="x"))
    gateway.ask = failing
    result = asyncio.run(plan_run(
        gateway, store, "run", config, ids["topic_id"], survey, "start", wave=1,
        units={"triage": None, "deep": None, "search": "0"}))
    assert result["status"] == "unavailable"
    assert store.rows("SELECT 1 FROM events WHERE stage='plan_unavailable'")

    async def unauthorized(*_args, **_kwargs):
        raise Auth("bad key")

    gateway.ask = unauthorized
    with pytest.raises(Auth):
        asyncio.run(plan_run(gateway, store, "run2", config, ids["topic_id"], survey,
                             "start", wave=1,
                             units={"triage": None, "deep": None, "search": "0"}))


def test_rank_prefers_focus_probe_and_yield_penalty(tmp_path):
    from paperwatch.planner import rank

    config = topic()
    first = paper()
    second = paper().model_copy(update={"version": "2401.15065v1"})
    plain = paper().model_copy(update={"version": "2401.15066v1"})
    negative = paper().model_copy(update={"version": "2401.15067v1"})
    focused = Triage(signal="likely_match", depth_needed=True, high_priority=False,
                     proposal=Proposal(claims=[], gap="candidate ranking", search=None,
                                       gap_rq_ids=["rq1"]))
    other = Triage(signal="possible_match", depth_needed=True, high_priority=True,
                   proposal=Proposal(claims=[], gap=None, search=None))
    plain_triage = Triage(signal="possible_match", depth_needed=True, high_priority=False,
                          proposal=Proposal(claims=[], gap=None, search=None))
    excluded = Triage(signal="clear_negative", depth_needed=False, high_priority=True,
                      proposal=Proposal(claims=[], gap=None, search=None))
    plan = {"focuses": [{"rq_id": "rq1", "weight": "high"},
                        {"rq_id": "rq1", "weight": "low"}],
            "probes": ["candidate ranking"]}
    ordered, entries = rank(
        [(second, other), (first, focused), (plain, plain_triage),
         (negative, excluded)], plan,
        {"triage": "0.001", "deep": "0.004", "search": "0.002"},
        questions=config.questions,
        yields={"q": {"runs": 2, "screened": 6, "positive": 0}},
        sources={first.version: [{"query": "fresh"}],
                 second.version: [{"query": "q"}]})
    assert ordered[0][0].version == first.version
    assert ordered[-1][0].version == negative.version
    assert entries[0]["parts"]["focus"] == 3 and entries[0]["parts"]["probe"] == 2
    # Without any plan signals the order collapses to the Step 3 key.
    ordered, _ = rank([(second, other), (first, focused), (plain, plain_triage),
                       (negative, excluded)], {}, {"deep": "0.004"},
                      questions=config.questions)
    assert [pair[0].version for pair in ordered] == [
        second.version, first.version, plain.version, negative.version]


def test_run_queries_validates_dedupes_and_no_watermark(tmp_path, monkeypatch):
    from paperwatch.discovery import query_key as query_fingerprint
    from paperwatch.discovery import run_queries
    from paperwatch.domain import PlannerQuery

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    gateway = _plan_gateway(store, config, None)

    async def fake_page(gateway, *, stage="arxiv", **params):
        return [paper()]

    monkeypatch.setattr("paperwatch.discovery.page", fake_page)
    queries = [
        PlannerQuery(rq_ids=["rq1"], term_groups=[["stepwise", "reward"]], rationale="a"),
        PlannerQuery(rq_ids=["rq1"], term_groups=[["stepwise", "reward"]], rationale="dup"),
        PlannerQuery(rq_ids=["rq1"], term_groups=[["another", "term"]], rationale="b"),
    ]
    sources, seen = {}, {query_fingerprint(item) for item in config.queries}
    additions, accepted = asyncio.run(run_queries(
        gateway, ids["revision_id"], datetime.now(UTC), queries, sources, seen))
    assert len(accepted) == 2 and len(additions) == 1
    assert any(len(entries) == 2 for entries in sources.values())
    assert store.rows("SELECT 1 FROM events WHERE stage='extension_denied'")
    assert store.rows("SELECT 1 FROM scans") == []


def test_discover_uses_planner_callback(tmp_path, monkeypatch):
    from paperwatch.discovery import discover

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    gateway = _plan_gateway(store, config, None)
    calls = []

    async def fake_page(gateway, *, stage="arxiv", **params):
        if "another" in params.get("search_query", ""):
            return [paper().model_copy(update={"version": "2401.15065v1"})]
        return [paper()]

    async def planner(base, sources, seen):
        calls.append((sorted(base), dict(sources)))
        from paperwatch.domain import PlannerQuery
        return [PlannerQuery(rq_ids=["rq1"], term_groups=[["another", "term"]],
                             rationale="wave")]

    monkeypatch.setattr("paperwatch.discovery.page", fake_page)
    base, expanded, checkpoints, sources = asyncio.run(discover(
        gateway, ids["revision_id"], datetime.now(UTC), planner))
    assert calls and len(base) == 1 and len(expanded) == 1
    assert len(checkpoints) == len(config.queries)
    assert any(entry["origin"] == "expanded"
               for entries in sources.values() for entry in entries)


def _wave_fakes(monkeypatch, first, second, plan_calls, screened, additions=None,
                stop="continue", probes=None):
    from paperwatch.domain import PlannerQuery, Proposal, Triage

    questions = {q.rq_id: q.model_dump() for q in topic().questions}

    async def discover(gateway, revision, start, planner=None):
        base = {first.version: first, second.version: second}
        if planner:
            await planner(base, {}, set())
        return base, {}, [], {}

    async def triage(*_args, **_kwargs):
        candidate = _args[1] if len(_args) > 1 else _kwargs.get("paper")
        screened.append(candidate.version)
        return Triage(signal="likely_match", depth_needed=True, high_priority=False,
                      proposal=Proposal(claims=[], gap="candidate ranking", search=None,
                                        gap_rq_ids=["rq1"]))

    captured = {}

    async def investigate(gateway, candidate, initial, deep, *args, **kwargs):
        captured.setdefault("searches", []).append(initial.proposal.search)
        return {"decision": "skip", "priority": "normal", "reason": "V",
                "evidence_status": "complete", "facts": [], "relevance": [],
                "questions": questions, "rules": {}, "rule_details": [], "exclusions": [],
                "unresolved_gaps": [], "comparison": {}, "reading": {}}, False

    async def compare(*_args, **_kwargs):
        return {}

    async def fake_plan(gateway, store, run, topic_obj, topic_id, survey, phase, *,
                        wave, units, **kwargs):
        plan_calls.append((phase, wave))
        if phase == "start":
            return {"status": "ok", "plan": {"queries": [], "focuses": [], "probes": []},
                    "queries": [], "ranked": [], "limit": None}
        if phase == "after_screen":
            return {"status": "ok", "plan": {"focuses": [], "probes": probes or [],
                                             "ranking": []},
                    "queries": [], "ranked": [], "limit": None}
        if wave == 1:
            return {"status": "ok", "plan": {"stop": stop, "focuses": [],
                                             "probes": probes or [], "ranking": []},
                    "queries": ([PlannerQuery(rq_ids=["rq1"],
                                              term_groups=[["another", "term"]],
                                              rationale="wave2")]
                                if stop == "continue" else []),
                    "ranked": [], "limit": None}
        return {"status": "ok", "plan": {"stop": "coverage_sufficient"},
                "queries": [], "ranked": [], "limit": None}

    async def fake_run_queries(*_args, **_kwargs):
        return (additions or {}), []

    monkeypatch.setattr("paperwatch.application.discover", discover)
    monkeypatch.setattr("paperwatch.application.triage", triage)
    monkeypatch.setattr("paperwatch.application.investigate", investigate)
    monkeypatch.setattr("paperwatch.application.compare", compare)
    monkeypatch.setattr("paperwatch.application.plan_run", fake_plan)
    monkeypatch.setattr("paperwatch.application.run_queries", fake_run_queries)
    return captured


def test_live_run_three_plan_stages_and_two_waves(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": [], "max_candidates": 1})
    ids = store.save_topic(config)
    application = Application(store)
    first = paper()
    second = first.model_copy(update={"version": "2401.15065v1",
                                      "updated": "2026-11-26T10:00:00Z"})
    third = first.model_copy(update={"version": "2401.15066v1"})
    plan_calls, screened = [], []
    _wave_fakes(monkeypatch, first, second, plan_calls, screened,
                additions={third.version: third}, probes=["candidate ranking"])
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    assert plan_calls == [("start", 1), ("after_screen", 1), ("after_deep", 1)]
    assert screened == [first.version, third.version]
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    counts = store.backlog_counts(ids["topic_id"], survey)
    assert counts["done"] == 2 and counts["queued"] == 1
    assert store.rows("SELECT 1 FROM events WHERE stage='plan_probe'")
    assert store.rows("SELECT 1 FROM events WHERE stage='deep_read'")
    reason, = [json.loads(row["data"])["reason"] for row in store.rows(
        "SELECT data FROM events WHERE stage='run_terminated'")]
    assert reason == "capacity"


def test_run_posture_counts_fresh_base_candidates(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": [], "max_candidates": 1})
    ids = store.save_topic(config)
    application = Application(store)
    first = paper()
    second = first.model_copy(update={"version": "2401.15065v1",
                                      "updated": "2026-11-26T10:00:00Z"})
    plan_calls, screened = [], []
    _wave_fakes(monkeypatch, first, second, plan_calls, screened,
                stop="coverage_sufficient")
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    posture = [json.loads(row["data"]) for row in store.rows(
        "SELECT data FROM events WHERE run='run' AND stage='run_posture' ORDER BY id")]
    assert posture
    assert posture[-1]["new_base"] == 2
    assert posture[-1]["fresh"] == 2
    assert posture[-1]["new_expanded"] == 0


def test_gap_resolved_and_coverage_sufficient_termination(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Model

    for stop, expected, second_candidate in (
            ("gap_resolved", "gap_resolved", False),
            ("coverage_sufficient", "coverage_sufficient", True)):
        store = Store(tmp_path / f"{expected}.sqlite")
        config = topic().model_copy(update={"seeds": [], "max_candidates": 1})
        ids = store.save_topic(config)
        application = Application(store)
        first = paper()
        second = (first.model_copy(update={"version": "2401.15065v1",
                                           "updated": "2026-11-26T10:00:00Z"})
                  if second_candidate else first)
        plan_calls, screened = [], []
        _wave_fakes(monkeypatch, first, second, plan_calls, screened, stop=stop)
        model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
        asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                    "live", None, model))
        reason, = [json.loads(row["data"])["reason"] for row in store.rows(
            "SELECT data FROM events WHERE run='run' AND stage='run_terminated'")]
        assert reason == expected


def test_query_yield_attribution_and_delete(tmp_path):
    from paperwatch.application import record_yields

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    first = paper()
    second = first.model_copy(update={"version": "2401.15065v1"})
    third = first.model_copy(update={"version": "2401.15066v1"})
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "completed"))
    for query, versions in (("q1", [first.version, second.version]),
                            ("q2", [second.version, third.version])):
        store.execute("INSERT INTO events(run,stage,data) VALUES(?,?,?)",
                      ("run", "discovery", dump({"query": query, "origin": "expanded",
                                                 "versions": versions})))
    for version in (first.version, second.version, third.version):
        store.execute("INSERT INTO events(run,stage,data) VALUES(?,?,?)",
                      ("run", "screen_candidate", dump({"version": version})))
    store.execute("INSERT INTO events(run,stage,data) VALUES(?,?,?)",
                  ("run", "deep_read", dump({"version": first.version})))
    for version, decision in ((first.version, "include"), (second.version, "review")):
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", version, "verified", dump({
                          "paper": first.model_copy(update={"version": version}).model_dump(),
                          "questions": {q.rq_id: q.model_dump() for q in config.questions},
                          "origin": "live", "decision": decision})))
    gateway = _plan_gateway(store, config, None)
    record_yields(store, gateway, "run", ids["topic_id"], survey)
    rows = {row["query"]: row for row in store.query_yields(ids["topic_id"], survey)}
    assert rows["q1"]["candidates"] == 2 and rows["q1"]["unique_candidates"] == 1
    assert rows["q1"]["screened"] == 2 and rows["q1"]["deep"] == 1
    assert rows["q1"]["positive"] == 2
    assert rows["q2"]["candidates"] == 2 and rows["q2"]["unique_candidates"] == 1
    assert rows["q2"]["screened"] == 1 and rows["q2"]["positive"] == 0
    record_yields(store, gateway, "run", ids["topic_id"], survey)
    again = {row["query"]: row for row in store.query_yields(ids["topic_id"], survey)}
    assert again["q1"]["candidates"] == 2
    store.delete_run("run")
    assert store.query_yields(ids["topic_id"], survey) == []


def test_run_plan_roundtrip_api_and_brief(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic()
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        store = client.app.state.service.store
        survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live",
                       "completed"))
        plan = {"schema": 1, "phase": "start", "status": "ok", "wave": 1,
                "queries": [{"query": "q", "family": "alias", "rationale": "r",
                             "downweighted": False}],
                "focuses": [{"rq_id": "rq1", "weight": "high"}],
                "probes": ["candidate ranking"], "stop": None, "rationale": "why",
                "ranking": []}
        store.save_plan("run", "start", survey, plan)
        store.record_query_yield("run", record["topic_id"], survey, [{
            "query": "q", "candidates": 3, "unique_candidates": 1,
            "screened": 2, "deep": 1, "positive": 0}])
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", "2401.15064v1", "verified", dump({
                          "paper": paper().model_dump(),
                          "questions": {q.rq_id: q.model_dump() for q in config.questions},
                          "origin": "live", "decision": "include"})))
        store.execute("INSERT INTO events(run,stage,data) VALUES(?,?,?)",
                      ("run", "run_terminated", dump({"reason": "capacity"})))
        data = client.get("/api/runs/run/plan").json()
        assert data["plans"][0]["plan"]["queries"][0]["query"] == "q"
        body = client.get("/api/runs/run/brief").text
        assert "## 调查路径" in body and "扩展查询" in body
        assert "查询收益" in body and "本轮终止" in body
        assert client.get("/api/runs/run").json()["phase_label"] == "本轮终止"
        store.delete_run("run")
        assert store.plans("run") == []
        assert store.query_yields(record["topic_id"], survey) == []


def test_brief_without_plan_is_unchanged(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "completed"))
    body = brief(store, "run")
    assert "## 调查路径" not in body


def test_evaluate_paths_compares_runs(tmp_path):
    from paperwatch.evaluate import path_summary

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    for run, stop, query, version in (("run1", "gap_resolved", "q1", "2401.15064v1"),
                                      ("run2", "capacity", "q2", "2401.15065v1")):
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      (run, ids["topic_id"], ids["revision_id"], "live", "partial"))
        store.save_plan(run, "start", survey, {
            "schema": 1, "phase": "start", "status": "ok", "wave": 1,
            "queries": [{"query": query, "rationale": "r"}], "focuses": [],
            "probes": [], "stop": None, "rationale": "x", "ranking": []})
        store.execute("INSERT INTO item_reading VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
                      (run, version, survey, "fulltext", 1, 1, None, None, None,
                       None, None, "{}", "2026-11-28"))
        store.execute("INSERT INTO events(run,stage,data) VALUES(?,?,?)",
                      (run, "run_terminated", dump({"reason": stop})))
    first, second = path_summary(store, "run1"), path_summary(store, "run2")
    assert first["queries"] == ["q1"] and second["queries"] == ["q2"]
    assert first["deep"] != second["deep"]
    assert first["termination"]["reason"] == "gap_resolved"
    assert second["termination"]["reason"] == "capacity"


def test_plan_limit_returns_unavailable(tmp_path):
    from paperwatch.domain import PlannerDraft
    from paperwatch.planner import plan_run

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": [], "max_requests": 1})
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    gateway = _plan_gateway(store, config, PlannerDraft(rationale="x"))
    gateway.requests = 1
    result = asyncio.run(plan_run(
        gateway, store, "run", config, ids["topic_id"], survey, "start", wave=1,
        units={"triage": None, "deep": None, "search": "0"}))
    assert result["status"] == "unavailable"
    assert result["limit"] in {"capacity", "requests", None}


def test_fixture_and_retry_skip_planner(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    candidate = paper()
    config = topic().model_copy(update={"seeds": [], "fixture_versions": [candidate.version]})
    ids = store.save_topic(config)
    application = Application(store)
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    screened, calls = [], []

    async def fixed(*_args, **_kwargs):
        return [candidate]

    async def triage(_, candidate):
        screened.append(candidate.version)
        return Triage(signal="clear_negative", depth_needed=False, high_priority=False,
                      proposal=Proposal(claims=[], gap=None, search=None))

    async def investigate(*_args, **_kwargs):
        return {"decision": "skip", "priority": "normal", "reason": "V", "evidence_status": "complete",
                "facts": [], "relevance": [], "questions": questions, "rules": {},
                "rule_details": [], "exclusions": [], "unresolved_gaps": [],
                "comparison": {}, "reading": {}}, False

    async def compare(*_args, **_kwargs):
        return {}

    async def recorder(*_args, **_kwargs):
        calls.append(_args[6] if len(_args) > 6 else "unknown")
        return {"status": "unavailable", "plan": {}, "queries": [], "ranked": [], "limit": None}

    monkeypatch.setattr("paperwatch.application.fixtures", fixed)
    monkeypatch.setattr("paperwatch.application.exact", fixed)
    monkeypatch.setattr("paperwatch.application.triage", triage)
    monkeypatch.setattr("paperwatch.application.investigate", investigate)
    monkeypatch.setattr("paperwatch.application.compare", compare)
    monkeypatch.setattr("paperwatch.application.plan_run", recorder)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))

    async def run(run_id, mode, target=None):
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      (run_id, ids["topic_id"], ids["revision_id"], mode, "running"))
        await application.run(run_id, ids["topic_id"], ids["revision_id"], config,
                              mode, target, model)

    asyncio.run(run("fixture-run", "fixture"))
    asyncio.run(run("retry-run", "retry", candidate.version))
    assert calls == []
    assert store.rows("SELECT COUNT(*) AS n FROM run_plan")[0]["n"] == 0


def test_research_state_roundtrip_latest_and_cascade(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    for index, run in enumerate(("r1", "r2")):
        store.execute("INSERT INTO runs(id,topic,revision,mode,status,started) "
                      "VALUES(?,?,?,?,?,?)",
                      (run, ids["topic_id"], ids["revision_id"], "live", "completed",
                       f"2026-11-2{index}T00:00:00+00:00"))
        for rq_id in ("rq1",):
            store.save_state(run, ids["topic_id"], survey, rq_id, {
                "rq_id": rq_id, "summary": f"summary {index}",
                "coverage": {"papers": index, "facts": index},
                "open_questions": [], "changes": []}, "model")
    assert len(store.state_for_run("r2")) == 1
    latest = store.latest_state(ids["topic_id"], survey)
    assert latest[0]["state"]["summary"] == "summary 1"
    history = store.state_history(ids["topic_id"], survey)
    assert [row["run"] for row in history] == ["r2", "r1"]
    store.delete_run("r2")
    assert store.state_for_run("r2") == []
    store.delete_topic(ids["topic_id"])
    assert store.state_history(ids["topic_id"], survey) == []
    assert store.tasks(ids["topic_id"], survey) == []


def test_open_questions_upsert_and_resolve(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    store.upsert_open_questions(ids["topic_id"], survey, "rq1", ["gap a", "gap b"], "r1")
    assert [row["question"] for row in
            store.open_questions(ids["topic_id"], survey)] == ["gap a", "gap b"]
    assert store.resolve_question(ids["topic_id"], survey, "rq1", "gap a", "r2")
    assert [row["question"] for row in
            store.open_questions(ids["topic_id"], survey)] == ["gap b"]
    store.upsert_open_questions(ids["topic_id"], survey, "rq1", ["gap a"], "r3")
    assert {row["question"] for row in store.open_questions(ids["topic_id"], survey)} == {
        "gap a", "gap b"}


def test_tasks_lifecycle_attempts_and_drop(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    task = store.add_task(ids["topic_id"], survey, "verify", "gap text",
                          rq_id="rq1", run="r1")
    assert store.add_task(ids["topic_id"], survey, "verify", "gap text") == task
    for attempt in (1, 2):
        store.update_task(task, state="active", run="r1")
        store.finish_tasks("r1")
        row, = store.tasks(ids["topic_id"], survey)
        assert row["state"] == "pending" and row["attempts"] == attempt
    store.update_task(task, state="active", run="r1")
    store.finish_tasks("r1")
    row, = store.tasks(ids["topic_id"], survey)
    assert row["state"] == "dropped"
    store.update_task(task, state="active", run="r9")
    assert store.release_tasks("r9") == 1
    assert store.tasks(ids["topic_id"], survey)[0]["state"] == "pending"


def test_corrections_roundtrip_and_cascade(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "completed"))
    store.add_correction("run", ids["topic_id"], survey, "2401.15064v1", "decision",
                         "decision", "review", "include")
    rows = store.corrections("run")
    assert rows[0]["kind"] == "decision" and rows[0]["after"] == "include"
    store.delete_run("run")
    assert store.corrections("run") == []


def test_checkpoint_put_get_and_invalidation(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    version = paper().version
    store.checkpoint_put(version, ids["topic_id"], survey, "model", "analyze", "h1",
                         {"value": 1})
    assert store.checkpoint_get(version, ids["topic_id"], survey, "model", "analyze",
                                "h1") == {"value": 1}
    assert store.checkpoint_get(version, ids["topic_id"], survey, "other", "analyze",
                                "h1") is None
    assert store.checkpoint_get(version, ids["topic_id"], survey, "model", "analyze",
                                "h1", ttl_hours=-1) is None
    store.add_correction("run", ids["topic_id"], survey, version, "decision", "decision",
                         "review", "include")
    assert store.checkpoint_get(version, ids["topic_id"], survey, "model", "analyze",
                                "h1") is None


def test_planner_task_and_state_schemas_are_strict():
    from paperwatch.domain import PlannerDraft, StateDraft

    assert PlannerDraft(rationale="x").tasks == []
    task = {"kind": "read", "target": "2401.15064v1", "reason": "read"}
    assert PlannerDraft.model_validate({"rationale": "x", "tasks": [task]}).tasks[0].kind == "read"
    with pytest.raises(ValueError):
        PlannerDraft.model_validate({"rationale": "x", "tasks": [task] * 4})
    with pytest.raises(ValueError):
        PlannerDraft.model_validate({"rationale": "x",
                                     "tasks": [{"kind": "unknown", "target": "x"}]})
    state = {"rqs": [{"rq_id": "rq1", "summary": "s", "confidence": "high"}]}
    assert StateDraft.model_validate(state).rqs[0].confidence == "high"
    with pytest.raises(ValueError):
        StateDraft.model_validate({"rqs": []})
    with pytest.raises(ValueError):
        StateDraft.model_validate({"rqs": [{"rq_id": "rq1", "summary": "s",
                                           "confidence": "sure"}]})
    proposal = Proposal(claims=[], gap=None, search=None)
    assert proposal.supersedes == []


def test_plan_run_persists_tasks_and_rejects_unknown_read(tmp_path):
    from paperwatch.domain import PlannerDraft
    from paperwatch.planner import plan_run

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    candidate = paper()
    draft = PlannerDraft.model_validate({
        "rationale": "plan",
        "tasks": [{"kind": "read", "target": candidate.version, "reason": "focus"},
                  {"kind": "read", "target": "2401.99999v1", "reason": "unknown"}],
    })
    gateway = _plan_gateway(store, config, draft)
    asyncio.run(plan_run(gateway, store, "run", config, ids["topic_id"], survey,
                         "after_screen", wave=1,
                         units={"triage": None, "deep": None, "search": "0"},
                         base={candidate.version: candidate}, ranked=[], sources={}))
    rows = store.tasks(ids["topic_id"], survey)
    assert [row["kind"] for row in rows] == ["read"]
    assert store.rows("SELECT 1 FROM events WHERE stage='plan_task_rejected'")


def test_read_task_preferred_in_admission(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    first = paper()
    second = first.model_copy(update={"version": "2401.15065v1",
                                      "updated": "2026-11-28T00:00:00Z"})
    store.backlog_ingest(ids["topic_id"], survey, {
        first.version: {"paper": first, "sources": [], "origin": "base"},
        second.version: {"paper": second, "sources": [], "origin": "base"}})
    admitted = store.backlog_admit(ids["topic_id"], survey, 1,
                                   preferred={first.version})
    assert admitted[0]["version"] == first.version


def test_expand_task_runs_when_planner_unavailable(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.domain import PlannerQuery
    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    candidate = paper()
    query = PlannerQuery(rq_ids=["rq1"], term_groups=[["stepwise", "reward"]],
                         rationale="follow up")
    task = store.add_task(ids["topic_id"], survey, "expand",
                          query_text(query, config.categories),
                          payload=query.model_dump(), run=None)
    screened = []

    async def discover(*_args, **_kwargs):
        return {}, {}, [], {}

    async def fake_queries(*_args, **_kwargs):
        return {candidate.version: candidate}, [query]

    async def triage(_, candidate):
        screened.append(candidate.version)
        return Triage(signal="clear_negative", depth_needed=False, high_priority=False,
                      proposal=Proposal(claims=[], gap=None, search=None))

    async def investigate(*_args, **_kwargs):
        return {"decision": "skip", "priority": "normal", "reason": "V",
                "evidence_status": "complete", "facts": [], "relevance": [],
                "questions": {}, "rules": {}, "rule_details": [], "exclusions": [],
                "unresolved_gaps": [], "comparison": {}, "reading": {}}, False

    async def compare(*_args, **_kwargs):
        return {}

    monkeypatch.setattr("paperwatch.application.discover", discover)
    monkeypatch.setattr("paperwatch.application.run_queries", fake_queries)
    monkeypatch.setattr("paperwatch.application.triage", triage)
    monkeypatch.setattr("paperwatch.application.investigate", investigate)
    monkeypatch.setattr("paperwatch.application.compare", compare)
    application = Application(store)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    assert screened == [candidate.version]
    row, = store.tasks(ids["topic_id"], survey)
    assert row["state"] == "done"


def _research_gateway(store, config, calls, proposal, verification):
    from decimal import Decimal

    from paperwatch.tools import Gateway, Model

    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    gateway = Gateway(store, "run", config, model)

    async def ask(stage, instruction, data, schema, reserve_followup=0):
        calls.append(stage)
        if schema is Proposal:
            return proposal
        if schema is Verification:
            return verification
        raise AssertionError(f"unexpected schema {schema}")

    gateway.ask = ask
    return gateway


def _verification(config):
    rules = [RuleMatch(id=rule_id,
                       verdict="not_triggered" if rule_id.startswith("X") else "unknown",
                       claim_indices=[])
             for rule_id in config.rules()]
    relevance = [Relevance(id=q.rq_id, verdict="insufficient", claim_indices=[],
                          high_priority=False) for q in config.questions]
    return Verification(claims=[], rules=rules, relevance=relevance, repair_search=None)


def test_investigate_reuses_checkpoints(tmp_path, monkeypatch):
    from paperwatch.research import investigate
    from paperwatch.storage import Checkpointer

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    calls = []
    gateway = _research_gateway(store, config, calls,
                                Proposal(claims=[], gap=None, search=None),
                                _verification(config))
    initial = Triage(signal="likely_match", depth_needed=True, high_priority=False,
                     proposal=Proposal(claims=[], gap=None, search=None))

    async def fake_fetch(_gateway, _paper):
        return ["We score each step and select candidates. " * 20]

    monkeypatch.setattr("paperwatch.research.fetch_pages", fake_fetch)
    checkpointer = Checkpointer(store, ids["topic_id"], survey, gateway.model.name)
    asyncio.run(investigate(gateway, paper(), initial, True, checkpoints=checkpointer))
    assert calls == ["analyze", "verify"]
    asyncio.run(investigate(gateway, paper(), initial, True, checkpoints=checkpointer))
    assert calls == ["analyze", "verify"]
    assert len(store.rows("SELECT 1 FROM events WHERE stage='checkpoint_hit'")) == 2


def test_supersedes_validated_against_prior_facts(tmp_path, monkeypatch):
    from paperwatch.research import investigate

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    calls = []
    gateway = _research_gateway(
        store, config, calls,
        Proposal(claims=[], gap=None, search=None, supersedes=["valid", "bogus"]),
        _verification(config))
    initial = Triage(signal="likely_match", depth_needed=True, high_priority=False,
                     proposal=Proposal(claims=[], gap=None, search=None))

    async def fake_fetch(_gateway, _paper):
        return ["We score each step and select candidates. " * 20]

    monkeypatch.setattr("paperwatch.research.fetch_pages", fake_fetch)
    result, _ = asyncio.run(investigate(
        gateway, paper(), initial, True,
        prior_facts=[{"id": "valid", "statement": "old fact"}]))
    assert result["supersedes"] == ["valid"]
    assert store.rows("SELECT 1 FROM events WHERE stage='supersede_rejected'")


def _insert_result(store, run, version, result):
    store.execute("INSERT INTO items VALUES (?,?,?,?)",
                  (run, version, "verified", dump(result)))


def test_record_corrections_decision_relevance_card(tmp_path):
    from paperwatch.application import record_corrections

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    version = paper().version
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("old", ids["topic_id"], ids["revision_id"], "live", "completed"))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    before = {"paper": paper().model_dump(), "questions": questions, "origin": "live",
              "decision": "review", "priority": "normal",
              "relevance": [{"id": "rq1", "verdict": "insufficient",
                             "claim_indices": [], "high_priority": False}],
              "rules": {"R1.1": "unknown"}, "unresolved_gaps": ["old gap"],
              "reading": {"fields": {"method": {"text": "old method",
                                                "status": "verified"}}}}
    after = {"paper": paper().model_dump(), "questions": questions, "origin": "live",
             "decision": "include", "priority": "high",
             "relevance": [{"id": "rq1", "verdict": "supported",
                            "claim_indices": [0], "high_priority": True}],
             "rules": {"R1.1": "satisfied"}, "unresolved_gaps": [],
             "facts": [{"id": "f1", "statement": "new evidence",
                        "decision_basis": True, "rq_ids": ["rq1"],
                        "evidence": [{"id": "e1", "field": "pdf", "page_index": 1,
                                      "start": 0, "end": 5, "quote": "x",
                                      "source_hash": "new-page-hash"}]}],
             "reading": {"fields": {"method": {"text": "new method",
                                               "status": "verified"}}}}
    _insert_result(store, "old", version, before)
    _insert_result(store, "run", version, after)
    gateway = _plan_gateway(store, config, None)
    count = record_corrections(store, gateway, "run", config, ids["topic_id"], survey)
    kinds = {(row["kind"], row["field"]) for row in store.corrections("run")}
    assert ("decision", "decision") in kinds
    assert ("relevance", "rq1") in kinds
    assert ("rule", "R1.1") in kinds
    assert ("wording", "card.method") in kinds
    assert ("wording", "gap.removed") in kinds
    assert count >= 4


def test_build_state_merges_model_and_resolves_known_questions(tmp_path):
    from paperwatch.application import build_state_impl
    from paperwatch.domain import StateChange, StateDraft, StateRq

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("old", ids["topic_id"], ids["revision_id"], "live", "completed"))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    store.save_state("old", ids["topic_id"], survey, "rq1",
                     {"open_questions": ["known gap"]}, "old-model")
    _insert_result(store, "run", paper().version, {
        "paper": paper().model_dump(), "questions": questions, "origin": "live",
        "decision": "include",
        "relevance": [{"id": "rq1", "verdict": "supported", "claim_indices": [0],
                       "high_priority": True}],
        "facts": [{"id": "f1", "statement": "s", "decision_basis": True,
                   "rq_ids": ["rq1"], "evidence": []}],
        "rules": {"R1.1": "satisfied"}, "unresolved_gaps": ["known gap?"],
        "reading": {"level": "fulltext",
                    "fields": {"method": {"text": "m"},
                               "limitation": {"text": None}}}})
    store.upsert_open_questions(ids["topic_id"], survey, "rq1", ["known gap"], "old")
    draft = StateDraft(rqs=[StateRq(
        rq_id="rq1", summary="understanding S",
        resolved_questions=["known gap", "invented"],
        resolved_fact_ids=["f1"],
        changes=[StateChange(kind="converged", text="gap closed")],
        confidence="high")])
    gateway = _plan_gateway(store, config, draft)
    states = asyncio.run(build_state_impl(store, gateway, "run", config, ids["topic_id"],
                                          survey, []))
    state = states[0]
    assert state["summary"] == "understanding S" and state["confidence"] == "high"
    assert "known gap" not in state["open_questions"]
    assert state["coverage"]["facts"] == 1
    assert store.rows("SELECT 1 FROM events WHERE stage='state_rejected'")
    assert store.open_questions(ids["topic_id"], survey, state="open") == []


def test_build_state_falls_back_without_model(tmp_path):
    from paperwatch.application import build_state_impl
    from paperwatch.tools import ToolError

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    gateway = _plan_gateway(store, config, None)

    async def failing(*_args, **_kwargs):
        raise ToolError("down")

    gateway.ask = failing
    states = asyncio.run(build_state_impl(store, gateway, "run2", config,
                                          ids["topic_id"], survey, []))
    assert states[0]["summary"] is None
    assert store.state_for_run("run2")
    assert store.rows("SELECT 1 FROM events WHERE stage='state_unavailable'")


def test_timeline_shows_progression(tmp_path):
    from paperwatch.evaluate import timeline

    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    for index, papers in enumerate((1, 2, 3)):
        run = f"r{index}"
        store.execute("INSERT INTO runs(id,topic,revision,mode,status,started) "
                      "VALUES(?,?,?,?,?,?)",
                      (run, ids["topic_id"], ids["revision_id"], "live", "completed",
                       f"2026-11-2{index}T00:00:00+00:00"))
        store.save_state(run, ids["topic_id"], survey, "rq1", {
            "rq_id": "rq1", "summary": f"s{index}",
            "coverage": {"papers": papers, "facts": papers},
            "open_questions": [f"gap {index}"], "changes": []})
    rows = timeline(store, ids["topic_id"], 5)
    assert [entry["run"] for entry in rows] == ["r2", "r1", "r0"]
    assert rows[0]["rqs"][0]["state"]["delta"]["papers"] == 1
    assert rows[1]["rqs"][0]["state"]["delta"]["papers"] == 1


def test_state_tasks_corrections_endpoints_and_brief(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic()
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        store = client.app.state.service.store
        survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live",
                       "completed"))
        store.save_state("run", record["topic_id"], survey, "rq1", {
            "rq_id": "rq1", "summary": "state S", "confidence": "high",
            "coverage": {"papers": 1, "facts": 2, "include": 1, "review": 0, "skip": 0},
            "open_questions": ["open gap"], "changes": [{"kind": "new", "text": "new paper"}]})
        store.add_correction("run", record["topic_id"], survey, paper().version,
                             "decision", "decision", "review", "include")
        store.add_correction("run", record["topic_id"], survey, paper().version,
                             "wording", "card.method", "old phrase", "new phrase")
        store.add_correction("run", record["topic_id"], survey, paper().version,
                             "drift", "priority.priority", "high", "normal")
        store.add_task(record["topic_id"], survey, "verify", "open gap", rq_id="rq1")
        body = client.get("/api/runs/run/brief").text
        assert "## 研究状态" in body and "state S" in body
        assert "## 本轮修正" in body and "review → include" in body
        assert "### 措辞更新（wording）" in body
        assert "### 重分析漂移（drift）" in body
        assert client.get(f"/api/topics/{record['topic_id']}/state").json()["state"]
        assert client.get(f"/api/topics/{record['topic_id']}/tasks").json()["tasks"]
        assert client.get("/api/runs/run/corrections").json()["corrections"]
        assert client.get("/api/runs/run").json()["phase_label"] is None


def test_brief_without_state_has_no_new_sections(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "completed"))
    body = brief(store, "run")
    assert "## 研究状态" not in body and "## 本轮修正" not in body


def test_review_note_writes_note(tmp_path):
    with TestClient(workspace_app(tmp_path / "state.sqlite")) as client:
        config = topic()
        record = client.post("/api/topics", json=config.model_dump(mode="json")).json()
        store = client.app.state.service.store
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", record["topic_id"], record["revision_id"], "live",
                       "completed"))
        store.execute("INSERT INTO items VALUES (?,?,?,?)",
                      ("run", paper().version, "verified", dump({
                          "paper": paper().model_dump(), "questions": {},
                          "origin": "live", "decision": "include"})))
        response = client.post(f"/api/topics/{record['topic_id']}/reviews", json={
            "revision_id": record["revision_id"], "version_id": paper().version,
            "action": "note", "note": "look at section 4"})
        assert response.status_code == 201
        survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
        notes = store.notes(record["topic_id"], survey)
        assert notes and notes[0]["text"] == "look at section 4"


def test_application_passes_checkpointer_and_prior_facts(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.tools import Model

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    survey = question_key({q.rq_id: q.model_dump() for q in config.questions})
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    candidate = paper()
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("old", ids["topic_id"], ids["revision_id"], "live", "completed"))
    _insert_result(store, "old", candidate.version, {
        "paper": candidate.model_dump(), "questions": questions, "origin": "live",
        "decision": "review",
        "facts": [{"id": "f_old", "statement": "old fact", "decision_basis": True,
                   "rq_ids": ["rq1"], "evidence": []}]})
    captured = {}

    async def discover(*_args, **_kwargs):
        return {candidate.version: candidate}, {}, [], {}

    async def triage(*_args, **_kwargs):
        return Triage(signal="likely_match", depth_needed=True, high_priority=False,
                      proposal=Proposal(claims=[], gap=None, search=None))

    async def investigate(gateway, paper_obj, initial, deep, checkpoints=None,
                          prior_facts=None):
        captured["checkpoints"] = checkpoints
        captured["prior_facts"] = prior_facts
        return {"decision": "include", "priority": "high", "reason": "V",
                "evidence_status": "complete", "facts": [], "relevance": [],
                "questions": questions, "rules": {}, "rule_details": [], "exclusions": [],
                "unresolved_gaps": [], "comparison": {}, "reading": {}}, False

    async def compare(*_args, **_kwargs):
        return {}

    monkeypatch.setattr("paperwatch.application.discover", discover)
    monkeypatch.setattr("paperwatch.application.triage", triage)
    monkeypatch.setattr("paperwatch.application.investigate", investigate)
    monkeypatch.setattr("paperwatch.application.compare", compare)
    application = Application(store)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    assert captured["checkpoints"] is not None
    assert [fact["id"] for fact in captured["prior_facts"]] == ["f_old"]
    assert survey == question_key(questions)


def test_live_run_writes_state_and_brief_section(tmp_path, monkeypatch):
    from decimal import Decimal

    from paperwatch.application import build_state_impl
    from paperwatch.tools import Model, ToolError

    store = Store(tmp_path / "state.sqlite")
    config = topic().model_copy(update={"seeds": []})
    ids = store.save_topic(config)
    questions = {q.rq_id: q.model_dump() for q in config.questions}
    candidate = paper()

    async def discover(*_args, **_kwargs):
        return {candidate.version: candidate}, {}, [], {}

    async def triage(*_args, **_kwargs):
        return Triage(signal="likely_match", depth_needed=True, high_priority=False,
                      proposal=Proposal(claims=[], gap=None, search=None))

    async def investigate(*_args, **_kwargs):
        return {"decision": "include", "priority": "high", "reason": "V",
                "evidence_status": "complete",
                "facts": [{"id": "f1", "statement": "s", "decision_basis": True,
                           "rq_ids": ["rq1"], "evidence": []}],
                "relevance": [{"id": "rq1", "verdict": "supported",
                               "claim_indices": [0], "high_priority": True}],
                "questions": questions, "rules": {"R1.1": "satisfied"},
                "rule_details": [], "exclusions": [], "unresolved_gaps": [],
                "comparison": {}, "reading": {}}, False

    async def compare(*_args, **_kwargs):
        return {}

    async def state_fallback(*args, **kwargs):
        return await build_state_impl(*args, **kwargs)

    async def failing_ask(*_args, **_kwargs):
        raise ToolError("state down")

    monkeypatch.setattr("paperwatch.application.discover", discover)
    monkeypatch.setattr("paperwatch.application.triage", triage)
    monkeypatch.setattr("paperwatch.application.investigate", investigate)
    monkeypatch.setattr("paperwatch.application.compare", compare)
    monkeypatch.setattr("paperwatch.application.build_state", state_fallback)
    monkeypatch.setattr("paperwatch.tools.Gateway.ask", failing_ask)
    application = Application(store)
    model = Model("https://example.org", "test", "k", Decimal(0), Decimal(0))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "running"))
    asyncio.run(application.run("run", ids["topic_id"], ids["revision_id"], config,
                                "live", None, model))
    states = store.state_for_run("run")
    assert states and states[0]["state"]["coverage"]["facts"] == 1
    body = brief(store, "run")
    assert "## 研究状态" in body
