import asyncio
import hashlib
from datetime import UTC, datetime
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from paperwatch.application import Application, brief
from paperwatch.discovery import discover, query_text, scan
from paperwatch.domain import Expansion, Paper, Proposal, Query, Relevance, RuleMatch, Topic, Triage, Verification
from paperwatch.evidence import locate, normalize, search
from paperwatch.research import compare, investigate, metadata
from paperwatch.storage import Store, dump
from paperwatch.tools import Gateway, Limit, ToolError
from paperwatch.web import create_app


def topic():
    return Topic.model_validate_json(Path("fixtures/prm-topic.json").read_text(encoding="utf-8"))


def paper():
    return Paper(version="2401.15064v1", title="Fixture", abstract="We score each step.",
                 updated="2026-11-27T10:00:00Z", categories=["cs.AI"])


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
                       {"paper": overflow.model_dump(), "discovery_sources": [source]})
            store.execute("UPDATE runs SET status='partial' WHERE id='prior'")
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      ("run", topic_id, revision, "live", "running"))

        async def discover(*_):
            expanded = {p.version: p for p in ((extra, second) if backlog else
                                                (extra, second, overflow))}
            return {base.version: base, newer.version: newer}, expanded, [], {extra.version: [source]}

        screened = []

        async def triage(_, candidate):
            screened.append(candidate.version)
            raise ToolError("Stop after observing initial screening")

        monkeypatch.setattr("paperwatch.application.discover", discover)
        monkeypatch.setattr("paperwatch.application.triage", triage)
        model = Model("https://example.org/chat", "test", "key", Decimal(0), Decimal(0))
        await application.run("run", topic_id, revision, config, "live", None, model)
        assert screened == [extra.version, second.version, newer.version]
        results = {row["version"]: row for row in store.results("run")}
        assert results[extra.version]["result"]["discovery_sources"] == [source]
        assert results[base.version]["status"] == "deferred"
        assert results[overflow.version]["status"] == "deferred"

    asyncio.run(run())


def test_web_revision_and_origin(tmp_path):
    with TestClient(create_app(tmp_path / "state.sqlite")) as client:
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
        assert [e["stage"] for e in store.rows("SELECT stage FROM events ORDER BY id")][-2:] == [
            "cancel_requested", "stopped"]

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
