import asyncio
import json
from decimal import Decimal
from pathlib import Path

from paperwatch import memory
from paperwatch.application import build_state_impl
from paperwatch.domain import StateDraft, StateRq, Topic
from paperwatch.storage import (Store, current_questions, depth_rank, paper_key,
                                pick_best, question_key, reading_level)
from paperwatch.tools import Gateway, Model


def topic():
    return Topic.model_validate_json(Path("fixtures/prm-topic.json").read_text(encoding="utf-8"))


def result(level="fulltext", decision="include", priority="high",
           card_text="method", source_hash="page-1", gaps=()):
    evidence = {"id": "e1", "field": "pdf", "page_index": 1, "start": 0,
                "end": 5, "quote": "quote", "source_hash": source_hash}
    return {
        "paper": {"version": "2401.15064v1", "title": "Fixture",
                  "abstract": "We score each step."},
        "decision": decision, "priority": priority,
        "facts": [{"id": "f1", "statement": "s", "decision_basis": True,
                   "rq_ids": ["rq1"], "evidence": [evidence]}],
        "relevance": [{"id": "rq1", "verdict": "supported",
                       "claim_indices": [0], "high_priority": True}],
        "rules": {"R1.1": "satisfied"},
        "unresolved_gaps": list(gaps),
        "reading": {"level": level, "verified": level == "fulltext",
                    "fields": {"method": {"text": card_text, "status": "verified",
                                          "fact_ids": ["f1"],
                                          "evidence": [evidence]}}},
    }


def test_state_rq_resolved_fact_ids_defaults_and_strictness():
    rq = StateRq.model_validate({"rq_id": "rq1", "summary": "s",
                                 "confidence": "low"})
    assert rq.resolved_fact_ids == []
    assert StateRq.model_validate({"rq_id": "rq1", "summary": "s",
                                   "resolved_fact_ids": ["f1"],
                                   "confidence": "low"}).resolved_fact_ids == ["f1"]


def test_evidence_key_ignores_order_quotes_and_offsets():
    first = result()
    second = result()
    second["facts"][0]["evidence"][0]["start"] = 100
    second["facts"][0]["evidence"][0]["end"] = 105
    second["facts"][0]["evidence"][0]["quote"] = "different quote"
    assert memory.evidence_key(first) == memory.evidence_key(second)
    assert memory.evidence_key(result(source_hash="page-2")) != memory.evidence_key(first)


def test_evidence_key_falls_back_without_reading():
    bare = {"paper": {"version": "1", "title": "T", "abstract": "A"}}
    assert memory.evidence_key(bare)


def test_card_wording_and_decision_drift_with_same_evidence():
    before = result(decision="review", priority="normal", card_text="old")
    after = result(decision="include", priority="high", card_text="new")
    candidates = {(item["kind"], item["field"]) for item in
                  memory.candidates(before, after, "2401.15064v1")}
    assert ("drift", "decision.decision") in candidates
    assert ("drift", "priority.priority") in candidates
    assert ("wording", "card.method") in candidates


def test_card_status_change_without_text_change_is_recorded():
    before = result()
    after = result()
    after["reading"]["fields"]["method"]["status"] = "unsupported"
    candidates = {(item["kind"], item["field"]) for item in
                  memory.candidates(before, after, "2401.15064v1")}
    assert ("wording", "card.method") in candidates


def test_new_evidence_makes_structural_change_genuine():
    before = result(decision="review", priority="normal")
    after = result(decision="include", priority="high", source_hash="page-2")
    candidates = {(item["kind"], item["field"]) for item in
                  memory.candidates(before, after, "2401.15064v1")}
    assert ("decision", "decision") in candidates
    assert ("priority", "priority") in candidates


def test_depth_regression_and_gap_are_not_genuine():
    before = result(level="fulltext", priority="high", gaps=("gap",))
    after = result(level="abstract", priority="normal", gaps=())
    candidates = {(item["kind"], item["field"]) for item in
                  memory.candidates(before, after, "2401.15064v1")}
    assert ("drift", "priority.priority") in candidates
    assert ("drift", "gap.removed") in candidates
    assert not any(kind == "priority" for kind, _ in candidates)


def _insert(store, run, result_value, status="completed"):
    config = topic()
    revision, _ = store.topic(store.rows("SELECT topic FROM runs WHERE id=?",
                                         (run,))[0]["topic"])
    store.execute("UPDATE runs SET status='running' WHERE id=?", (run,))
    questions = current_questions(config)
    assert store.item(run, result_value["paper"]["version"], "verified",
                      {**result_value, "questions": questions, "origin": "live"})
    store.execute("UPDATE runs SET status=? WHERE id=?", (status, run))


def test_selector_prefers_fulltext_over_later_abstract_same_version(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    for run in ("old", "new"):
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      (run, ids["topic_id"], ids["revision_id"], "live", "completed"))
    _insert(store, "old", result(level="fulltext", priority="high"))
    _insert(store, "new", result(level="abstract", priority="normal"))
    survey = question_key(current_questions(config))
    prior = store.prior_result(ids["topic_id"], survey, paper_key("2401.15064v1"),
                               exclude_run="new")
    assert prior["result"]["reading"]["level"] == "fulltext"
    rows = list(store.verified_results(ids["topic_id"], config))
    assert len(rows) == 1 and rows[0][1]["reading"]["level"] == "fulltext"
    history = store.reading_history(ids["topic_id"], config, survey)
    assert history and history[0]["reading"]["level"] == "fulltext"


def _state_scenario(tmp_path, relevance="supported", prior=True, fact_ids=("f1",),
                    reused=False):
    store = Store(tmp_path / "state.sqlite")
    config = topic()
    ids = store.save_topic(config)
    survey = question_key(current_questions(config))
    questions = current_questions(config)
    for run in ("old", "run"):
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      (run, ids["topic_id"], ids["revision_id"], "live", "completed"))
    if prior:
        store.save_state("old", ids["topic_id"], survey, "rq1",
                         {"open_questions": ["known gap"]}, "old-model")
        store.upsert_open_questions(ids["topic_id"], survey, "rq1",
                                    ["known gap"], "old")
    payload = result()
    payload["relevance"] = [{"id": "rq1", "verdict": relevance,
                             "claim_indices": [0] if relevance == "supported" else [],
                             "high_priority": True}]
    _insert(store, "run", payload)
    if reused:
        store.execute("INSERT INTO events(run,stage,data) VALUES('run','facts_reused',?)",
                      (json.dumps({"version": "2401.15064v1"}),))
    draft = StateDraft(rqs=[StateRq(
        rq_id="rq1", summary="s", resolved_questions=["known gap"],
        resolved_fact_ids=list(fact_ids), confidence="high")])
    gateway = Gateway(store, "run", config,
                      Model("https://example.org", "test", "k",
                            Decimal(0), Decimal(0)))

    async def ask(*_args, **_kwargs):
        return draft

    gateway.ask = ask
    states = asyncio.run(build_state_impl(store, gateway, "run", config,
                                          ids["topic_id"], survey, []))
    rows = store.rows("SELECT data FROM events WHERE run='run' AND stage='state_rejected'",
                      )
    return store, states[0], survey, ids, rows


def test_state_resolution_accepts_prior_question_with_run_fact(tmp_path):
    store, state, survey, ids, _ = _state_scenario(tmp_path)
    assert state["resolved_questions"] == ["known gap"]
    assert state["resolved_fact_ids"] == ["f1"]
    row = store.rows("SELECT evidence FROM open_questions WHERE topic=? AND question=?",
                     (ids["topic_id"], "known gap"))[0]
    assert "f1" in json.loads(row["evidence"])["fact_ids"]


def test_state_resolution_accepts_reused_run_fact(tmp_path):
    _, state, _, _, _ = _state_scenario(tmp_path, reused=True)
    assert state["resolved_questions"] == ["known gap"]


def test_state_resolution_rejects_no_prior_or_invalid_fact_or_zero_coverage(tmp_path):
    _, state, _, _, rows = _state_scenario(tmp_path / "a", prior=False)
    assert state["resolved_questions"] == [] and rows
    _, state, _, _, rows = _state_scenario(tmp_path / "b", fact_ids=("missing",))
    assert state["resolved_questions"] == [] and rows
    _, state, _, _, rows = _state_scenario(tmp_path / "c", relevance="insufficient")
    assert state["resolved_questions"] == [] and rows


def test_pick_best_prefers_depth_then_version():
    entries = [
        {"version": "2401.1v1", "result": result(level="abstract"),
         "level": "abstract", "rowid": 2},
        {"version": "2401.1v2", "result": result(level="abstract"),
         "level": "abstract", "rowid": 3},
        {"version": "2401.1v1", "result": result(level="fulltext"),
         "level": "fulltext", "rowid": 1},
    ]
    best = pick_best(entries, key=lambda entry: paper_key(entry["version"]))
    chosen = best["2401.1"]
    assert chosen["level"] == "fulltext"
    assert depth_rank(chosen["result"]) > depth_rank(entries[1]["result"])
    assert reading_level(chosen["result"]) == "fulltext"


def test_library_returns_deepest_same_version(tmp_path):
    from fastapi.testclient import TestClient
    from paperwatch.web import create_app

    with TestClient(create_app(tmp_path / "app.sqlite", require_login=False)) as client:
        record = client.post("/api/topics",
                             json=topic().model_dump(mode="json")).json()
        store = client.app.state.service.store
        for run in ("old", "new"):
            store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                          (run, record["topic_id"], record["revision_id"],
                           "live", "completed"))
        _insert(store, "old", result(level="fulltext", priority="high"))
        _insert(store, "new", result(level="abstract", priority="normal"))
        items = client.get(f"/api/topics/{record['topic_id']}/library").json()["items"]
        assert len(items) == 1
        assert items[0]["reading"]["level"] == "fulltext"
        assert items[0]["priority"] == "high"


def test_library_collapses_versions_to_deepest(tmp_path):
    from fastapi.testclient import TestClient
    from paperwatch.web import create_app

    with TestClient(create_app(tmp_path / "app.sqlite", require_login=False)) as client:
        record = client.post("/api/topics",
                             json=topic().model_dump(mode="json")).json()
        store = client.app.state.service.store
        for run in ("old", "new"):
            store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                          (run, record["topic_id"], record["revision_id"],
                           "live", "completed"))
        _insert(store, "old", result(level="fulltext", priority="high"))
        newer = result(level="abstract", priority="normal")
        newer["paper"]["version"] = "2401.15064v2"
        _insert(store, "new", newer)
        items = client.get(f"/api/topics/{record['topic_id']}/library").json()["items"]
        assert len(items) == 1
        assert items[0]["paper"]["version"] == "2401.15064v1"
        assert items[0]["reading"]["level"] == "fulltext"
        exact = client.get(f"/api/topics/{record['topic_id']}/library",
                           params={"version_id": "2401.15064v2"}).json()["items"]
        assert len(exact) == 1
        assert exact[0]["paper"]["version"] == "2401.15064v2"


def test_memory_audit_flags_resolution_without_evidence(tmp_path):
    from paperwatch.evaluate import memory_audit

    path = tmp_path / "audit.sqlite"
    store = Store(path)
    config = topic()
    ids = store.save_topic(config)
    survey = question_key(current_questions(config))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                  ("run", ids["topic_id"], ids["revision_id"], "live", "completed"))
    store.save_state("run", ids["topic_id"], survey, "rq1", {
        "resolved_questions": ["q"], "resolved_fact_ids": [],
        "resolved_evidence": {}}, "m")
    audit = memory_audit(str(path))
    assert audit["states"]["resolved"] == 1
    assert audit["states"]["unproven"][0]["rq_id"] == "rq1"
