import asyncio
import json
import sqlite3
from decimal import Decimal
from pathlib import Path

import httpx
import pytest

from paperwatch.domain import Paper, Proposal, Topic
from paperwatch.evaluate import (baseline_metrics, freeze_cases, label_skeleton_cases,
                                 snapshot_cases)
from paperwatch.evidence import fetch_pages
from paperwatch.storage import SCHEMA_VERSION, Store, dump
from paperwatch.tools import Gateway, Malformed, Model, ToolError, Transient


def topic():
    return Topic.model_validate_json(Path("fixtures/prm-topic.json").read_text(encoding="utf-8"))


def paper():
    return Paper(version="2401.15064v1", title="Fixture", abstract="We score each step.",
                 updated="2026-11-27T10:00:00Z", categories=["cs.AI"])


def model():
    return Model("https://example.org", "m", "k", Decimal(0), Decimal(0))


class FakeResponse:
    def __init__(self, payload, status=200):
        self.payload, self.status_code = payload, status

    def raise_for_status(self):
        if self.status_code >= 400:
            raise httpx.HTTPStatusError("bad", request=None, response=self)

    def json(self):
        return self.payload


class FakeClient:
    def __init__(self, payload=None, error=None):
        self.payload, self.error = payload, error

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        return False

    async def post(self, *args, **kwargs):
        if self.error:
            raise self.error
        return FakeResponse(self.payload)


def payload(content):
    return {"choices": [{"message": {"content": content}, "finish_reason": "stop"}],
            "usage": {"prompt_tokens": 10, "completion_tokens": 5}}


def gateway_for(tmp_path):
    return Gateway(Store(tmp_path / "state.sqlite"), "run", topic(), model())


def test_schema_v10_and_response_helpers(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    assert SCHEMA_VERSION == 11
    assert store.rows("PRAGMA user_version")[0]["user_version"] == 11
    assert store.rows("SELECT name FROM sqlite_master "
                      "WHERE type='table' AND name='model_responses'")
    store.record_response("r1", "run", "triage", "ok", "hello", None, None, "stop")
    assert store.response("r1")["raw"] == "hello"
    assert store.responses("run")[0]["status"] == "ok"
    store.record_response("r1", "run", "triage", "error", "x" * 70_000,
                          "transport", "boom", None)
    row = store.response("r1")
    assert row["truncated"] == 1 and len(row["raw"]) == 64_000


def test_raw_response_success(tmp_path, monkeypatch):
    gateway = gateway_for(tmp_path)
    content = '{"claims":[],"gap":null,"search":null}'
    monkeypatch.setattr("paperwatch.tools.httpx.AsyncClient",
                        lambda **kwargs: FakeClient(payload(content)))
    result = asyncio.run(gateway.ask("triage", "x", {}, Proposal))
    assert result.claims == []
    row = gateway.store.responses("run")[0]
    assert row["status"] == "ok" and row["error_class"] is None
    assert row["raw"] == content and row["finish_reason"] == "stop"


def test_raw_response_schema_failure_is_persisted(tmp_path, monkeypatch):
    gateway = gateway_for(tmp_path)
    content = '{"claims":"bad"}'
    monkeypatch.setattr("paperwatch.tools.httpx.AsyncClient",
                        lambda **kwargs: FakeClient(payload(content)))
    with pytest.raises(Malformed):
        asyncio.run(gateway._ask("triage", "x", {}, Proposal, 0))
    request = gateway.store.rows("SELECT * FROM requests")[0]
    assert request["status"] == "malformed"
    row = gateway.store.responses("run")[0]
    assert row["error_class"] == "schema" and row["raw"] == content
    event = json.loads(gateway.store.rows(
        "SELECT data FROM events WHERE stage='schema_rejected'")[0]["data"])
    assert event["request_id"] == request["id"]


def test_raw_response_transport_failure_is_persisted(tmp_path, monkeypatch):
    gateway = gateway_for(tmp_path)
    monkeypatch.setattr("paperwatch.tools.httpx.AsyncClient",
                        lambda **kwargs: FakeClient(error=httpx.ConnectError("boom")))
    with pytest.raises(Transient):
        asyncio.run(gateway._ask("triage", "x", {}, Proposal, 0))
    row = gateway.store.responses("run")[0]
    assert row["error_class"] == "transport" and row["raw"] == ""


def test_raw_response_timeout_is_classified(tmp_path, monkeypatch):
    gateway = gateway_for(tmp_path)
    monkeypatch.setattr("paperwatch.tools.httpx.AsyncClient",
                        lambda **kwargs: FakeClient(error=TimeoutError("slow")))
    with pytest.raises(Transient):
        asyncio.run(gateway._ask("triage", "x", {}, Proposal, 0))
    row = gateway.store.responses("run")[0]
    assert row["error_class"] == "timeout"


def test_raw_response_can_be_disabled(tmp_path, monkeypatch):
    monkeypatch.setenv("PAPERWATCH_RAW_RESPONSES", "0")
    gateway = gateway_for(tmp_path)
    content = '{"claims":[],"gap":null,"search":null}'
    monkeypatch.setattr("paperwatch.tools.httpx.AsyncClient",
                        lambda **kwargs: FakeClient(payload(content)))
    asyncio.run(gateway.ask("triage", "x", {}, Proposal))
    assert gateway.store.responses("run") == []


def test_parse_pdf_emits_completion_event(tmp_path, monkeypatch):
    from pypdf import PdfWriter

    monkeypatch.setenv("PAPERWATCH_FIXTURE_DIR", str(tmp_path))
    gateway = gateway_for(tmp_path)
    gateway.use_fixture = True
    writer = PdfWriter()
    writer.add_blank_page(width=72, height=72)
    writer.write(tmp_path / f"{paper().version}.pdf")
    assert asyncio.run(fetch_pages(gateway, paper())) == [""]
    events = [json.loads(row["data"]) for row in gateway.store.rows(
        "SELECT data FROM events WHERE stage='parse_pdf' ORDER BY id")]
    assert [item["status"] for item in events] == ["started", "ok"]
    assert events[-1]["pages"] == 1
    assert events[-1]["sha256"] and events[-1]["bytes"] > 0
    assert events[-1]["elapsed_ms"] >= 0


def test_parse_pdf_emits_error_and_cancel_events(tmp_path, monkeypatch):
    monkeypatch.setenv("PAPERWATCH_FIXTURE_DIR", str(tmp_path))
    (tmp_path / f"{paper().version}.pdf").write_bytes(b"%PDF-synthetic")
    gateway = gateway_for(tmp_path)
    gateway.use_fixture = True

    async def fail(*args, **kwargs):
        raise ToolError("PDF extraction timed out")

    monkeypatch.setattr("paperwatch.evidence.extract_pages", fail)
    with pytest.raises(ToolError):
        asyncio.run(fetch_pages(gateway, paper()))
    event = json.loads(gateway.store.rows(
        "SELECT data FROM events WHERE stage='parse_pdf' ORDER BY id")[-1]["data"])
    assert event["status"] == "error" and event["reason"] == "PDF extraction timed out"

    async def cancel(*args, **kwargs):
        raise asyncio.CancelledError

    monkeypatch.setattr("paperwatch.evidence.extract_pages", cancel)
    with pytest.raises(asyncio.CancelledError):
        asyncio.run(fetch_pages(gateway, paper()))
    event = json.loads(gateway.store.rows(
        "SELECT data FROM events WHERE stage='parse_pdf' ORDER BY id")[-1]["data"])
    assert event["status"] == "cancelled"


def _frozen_store(tmp_path):
    store = Store(tmp_path / "state.sqlite")
    ids = store.save_topic(topic())
    version = paper().version
    questions = {q.rq_id: q.model_dump() for q in topic().questions}
    for run, started in (("run1", "2026-11-01T00:00:00+00:00"),
                         ("run2", "2026-11-02T00:00:00+00:00")):
        store.execute("INSERT INTO runs(id,topic,revision,mode,status,started) "
                      "VALUES(?,?,?,?,?,?)",
                      (run, ids["topic_id"], ids["revision_id"], "live", "completed", started))
        level = "fulltext" if run == "run1" else "abstract"
        result = {"paper": paper().model_dump(), "questions": questions,
                  "decision": "include", "priority": "high",
                  "rules": {"R1.1": "satisfied"}, "rule_details": [],
                  "relevance": [{"id": "rq1", "verdict": "supported"}],
                  "reading": {"level": level, "verified": level == "fulltext"},
                  "facts": [{"id": "f1", "decision_basis": True}]}
        store.execute("INSERT INTO items VALUES(?,?,?,?)",
                      (run, version, "verified", dump(result)))
        store.execute("INSERT INTO item_reading VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
                      (run, version, None, level, int(level == "fulltext"), 1,
                       None, None, None, None, None, None, started))
        store.execute("INSERT INTO requests VALUES(?,?,?,?,?,?,?)",
                      (f"req-{run}", run, "triage", "0.01", "ok", "0.005", None))
    store.execute("INSERT INTO corrections(id,run,topic,question_key,version,kind,field,"
                  "before,after,fact_ids,created) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
                  ("corr1", "run2", ids["topic_id"], None, version, "card", "method",
                   "old", "new", None, "2026-11-02T00:00:00+00:00"))
    return ids, version


def test_freeze_snapshot_and_skeleton(tmp_path):
    ids, version = _frozen_store(tmp_path)
    selection = {
        "dbs": {"acceptance": "state.sqlite"},
        "cases": [{
            "case_id": "c1", "db": "acceptance", "topic_id": ids["topic_id"],
            "rq_id": "rq1", "version": version, "runs": ["run1", "run2"],
            "primary": "run1", "known_false_positive": True,
        }],
        "pairs": [{"pair_id": "c1-pair", "kind": "same-input",
                   "case_id": "c1", "runs": ["run1", "run2"]}],
    }
    frozen = freeze_cases(tmp_path, selection)
    case = frozen["cases"][0]
    assert case["title"] == "Fixture"
    assert case["question_key"] and case["known_false_positive"]

    snap = snapshot_cases(frozen, tmp_path)
    assert snap["cases"]["c1"]["runs"]["run1"]["decision"] == "include"
    assert snap["cases"]["c1"]["runs"]["run1"]["parse"]["ok"] == 0
    assert snap["depth_regressions"][0]["version"] == version
    assert snap["depth_regressions"][0]["fulltext_run"] == "run1"
    assert snap["raw_available"]["acceptance"] is True
    assert snap["instrumentation"]["acceptance"]["raw_available"] is True

    with sqlite3.connect(tmp_path / "state.sqlite") as db:
        assert db.execute("PRAGMA user_version").fetchone()[0] == 11

    skeleton = label_skeleton_cases(frozen, snap)
    assert skeleton["cases"]["c1"]["relatedness"] is None
    assert skeleton["cases"]["c1"]["gates"] == {"R1.1": None}
    assert "corr1" in skeleton["corrections"]


def test_approved_treats_exclusions_inversely():
    from paperwatch.evaluate import approved

    label = {"relatedness": "core",
             "gates": {"R1.1": "satisfied", "X1": "violated"}}
    assert approved(label, ["R1.1", "X1"])
    label["gates"]["X1"] = "satisfied"
    assert not approved(label, ["R1.1", "X1"])
    label["gates"]["X1"] = "unknown"
    assert not approved(label, ["R1.1", "X1"])


def test_depth_regression_requires_a_later_abstract_run():
    from paperwatch.evaluate import _depth_regressions

    cases = {"cases": [{"case_id": "c", "topic_id": "t", "version": "v"}]}
    upgrade = {"c": [{"run": "a", "started": "1", "level": "abstract"},
                     {"run": "b", "started": "2", "level": "fulltext"}]}
    assert _depth_regressions(cases, upgrade) == []
    regression = {"c": [{"run": "a", "started": "1", "level": "fulltext"},
                        {"run": "b", "started": "2", "level": "abstract"}]}
    result = _depth_regressions(cases, regression)
    assert result[0]["fulltext_run"] == "a" and result[0]["abstract_run"] == "b"
    assert result[0]["recovered"] is False
    assert result[0]["current_level"] == "abstract"
    recovery = {"c": [{"run": "a", "started": "1", "level": "fulltext"},
                      {"run": "b", "started": "2", "level": "abstract"},
                      {"run": "c", "started": "3", "level": "fulltext"}]}
    result = _depth_regressions(cases, recovery)
    assert result[0]["recovered"] is True
    assert result[0]["current_level"] == "fulltext"


def test_snapshot_marks_unknown_quiet_run_missing(tmp_path):
    ids, version = _frozen_store(tmp_path)
    frozen = freeze_cases(tmp_path, {
        "dbs": {"acceptance": "state.sqlite"},
        "cases": [{"case_id": "c1", "db": "acceptance", "topic_id": ids["topic_id"],
                   "version": version, "runs": ["run1"], "primary": "run1"}],
        "quiet_runs": ["missing-run"],
    })
    snap = snapshot_cases(frozen, tmp_path)
    assert snap["quiet_runs"] == [{"run": "missing-run", "missing": True}]


def test_baseline_skips_pairs_with_missing_runs():
    cases = {
        "cases": [{"case_id": "c1", "version": "v1", "title": "one", "db": "d",
                   "known_false_positive": False, "runs": ["r1", "missing"],
                   "primary": "r1"}],
        "pairs": [{"pair_id": "p1", "kind": "same-input", "case_id": "c1",
                   "runs": ["r1", "missing"]}],
    }
    snapshot = {"cases": {"c1": {"runs": {"r1": {
        "decision": "include", "priority": "high", "depth": "fulltext",
        "rules": {"R1.1": "satisfied"}, "reading_verified": True,
        "corrections": []}}}},
        "depth_regressions": [], "quiet_runs": [], "instrumentation": {}}
    labels = {"cases": {"c1": {"relatedness": "core",
                               "gates": {"R1.1": "satisfied"},
                               "recommendation": "include", "confirmed": True}},
              "corrections": {}}
    report = baseline_metrics(cases, labels, snapshot)
    assert report["consistency"]["same_input"]["skipped"] == ["p1"]
    assert report["consistency"]["same_input"]["decision"]["denominator"] == 0


def test_diff_reports_metric_and_case_transitions():
    from paperwatch.evaluate import diff_reports

    def case(case_id, decision, relatedness="core", rules=None, db="acceptance"):
        return {
            "case_id": case_id, "db": db,
            "system": {"decision": decision, "rules": rules or {"R1.1": "satisfied"}},
            "label": {"relatedness": relatedness,
                      "gates": {"R1.1": "satisfied"}, "confirmed": True},
        }

    def report(strict, fp, recall, cases):
        return {
            "generated": "x",
            "include_precision": {
                "strict": {"value": strict},
                "relatedness": {"value": strict},
                "recall": {"value": recall},
                "false_positives": [{"case_id": item} for item in fp],
            },
            "gates": {"false_positive_rate": {"value": 0.2}},
            "recommendation": {"agreement": {"value": 0.5}},
            "consistency": {"same_input": {
                "decision": {"value": 0.5}, "gates": {"value": 1.0},
                "depth": {"value": 1.0}}},
            "relation_accuracy": {"value": 0.5},
            "per_case": cases,
        }

    before = report(0.5, ["c2"], 0.8, [
        case("c1", "include"),
        case("c2", "include", "adjacent"),
        case("c3", "review", "adjacent")])
    after = report(0.8, ["c3"], 1.0, [
        case("c1", "skip"),
        case("c2", "skip", "adjacent"),
        case("c3", "include", "adjacent")])
    diff = diff_reports(before, after)
    assert diff["metrics"]["include_strict"]["delta"] == pytest.approx(0.3)
    assert diff["fixed_false_positives"] == ["c2"]
    assert diff["new_false_positives"] == ["c3"]
    assert diff["regressed_true_positives"] == ["c1"]
    assert diff["recall"]["after"]["value"] == 1.0
    by_id = {item["case_id"]: item for item in diff["cases"]}
    assert by_id["c2"]["changed"] == ["decision"]
    assert by_id["c2"]["rule_changes"] == {}


def test_baseline_metrics_counts_wording_and_drift_separately():
    cases = {"cases": [{"case_id": "c1", "version": "v1", "title": "one",
                        "db": "d", "known_false_positive": False,
                        "runs": ["r1"], "primary": "r1"}], "pairs": []}
    snapshot = {"cases": {"c1": {"runs": {"r1": {
        "decision": "include", "priority": "high", "depth": "fulltext",
        "rules": {"R1.1": "satisfied"}, "reading_verified": True,
        "corrections": [{"id": "w1", "kind": "wording"},
                        {"id": "d1", "kind": "drift"}]}}}},
        "depth_regressions": [], "quiet_runs": [], "instrumentation": {}}
    labels = {"cases": {"c1": {"relatedness": "core",
                               "gates": {"R1.1": "satisfied"},
                               "recommendation": "include", "confirmed": True}},
              "corrections": {}}
    report = baseline_metrics(cases, labels, snapshot)
    assert report["corrections"]["wording_updates"] == 1
    assert report["corrections"]["drift"] == 1
    assert report["corrections"]["by_system_class"] == {"wording": 1, "drift": 1}
    assert report["corrections"]["unlabeled"] == []


def test_diff_reports_int_metric_delta():
    from paperwatch.evaluate import diff_reports

    base = {"include_precision": {}, "gates": {}, "recommendation": {},
            "consistency": {"same_input": {}}, "relation_accuracy": None,
            "corrections": {"wording_updates": 14}, "per_case": []}
    after = {**base, "corrections": {"wording_updates": 7}}
    diff = diff_reports(base, after)
    assert diff["metrics"]["wording_updates"]["delta"] == -7


def test_baseline_metrics_precision_gates_consistency_and_corrections():
    cases = {
        "cases": [
            {"case_id": "c1", "version": "v1", "title": "one", "db": "d",
             "known_false_positive": False, "runs": ["r1", "r2"], "primary": "r1"},
            {"case_id": "c2", "version": "v2", "title": "two", "db": "d",
             "known_false_positive": True, "runs": ["r1"], "primary": "r1"},
            {"case_id": "c3", "version": "v3", "title": "three", "db": "d",
             "known_false_positive": False, "runs": ["r1"], "primary": "r1"},
            {"case_id": "c4", "version": "v4", "title": "four", "db": "d",
             "known_false_positive": False, "runs": ["r1"], "primary": "r1"},
        ],
        "pairs": [{"pair_id": "p1", "kind": "same-input", "case_id": "c1",
                   "runs": ["r1", "r2"]}],
    }

    def obs(decision, rules, depth="fulltext", verified=True, corrections=None):
        return {"decision": decision, "priority": "high", "depth": depth,
                "rules": rules, "reading_verified": verified,
                "corrections": corrections or []}

    snapshot = {
        "cases": {
            "c1": {"runs": {"r1": obs("include", {"R1.1": "satisfied"},
                                       corrections=[{"id": "corr1", "kind": "card"}]),
                            "r2": obs("include", {"R1.1": "satisfied"})}},
            "c2": {"runs": {"r1": obs("include", {"R1.1": "satisfied",
                                                  "R1.2": "satisfied"},
                                      depth="abstract", verified=False)}},
            "c3": {"runs": {"r1": obs("review", {"R1.1": "satisfied"},
                                      depth="abstract", verified=False)}},
            "c4": {"runs": {"r1": obs("include", {}, depth="abstract", verified=False)}},
        },
        "depth_regressions": [], "quiet_runs": [], "instrumentation": {},
    }
    labels = {
        "cases": {
            "c1": {"relatedness": "core", "gates": {"R1.1": "satisfied"},
                   "recommendation": "include", "confirmed": True},
            "c2": {"relatedness": "adjacent",
                   "gates": {"R1.1": "satisfied", "R1.2": "violated"},
                   "recommendation": "review", "confirmed": True},
            "c3": {"relatedness": "core", "gates": {"R1.1": "satisfied"},
                   "recommendation": "review", "confirmed": True},
            "c4": {"relatedness": "core", "gates": {},
                   "recommendation": "include", "confirmed": True},
        },
        "corrections": {"corr1": {"verdict": "wording"}},
    }
    report = baseline_metrics(cases, labels, snapshot)
    assert report["status"] == "confirmed"
    assert report["include_precision"]["strict"] == {
        "numerator": 2, "denominator": 3, "value": 2 / 3}
    assert report["include_precision"]["relatedness"]["value"] == 2 / 3
    assert report["include_precision"]["recall"]["value"] == 2 / 3
    assert report["include_precision"]["missed"] == ["c3"]
    assert report["gates"]["false_positives"] == 1
    assert report["gates"]["false_positive_rate"]["value"] == 0.25
    assert report["gates"]["include_with_gate_fp"] == ["c2"]
    assert report["recommendation"]["agreement"]["value"] == 0.75
    assert report["consistency"]["same_input"]["decision"]["value"] == 1.0
    assert report["consistency"]["same_input"]["gates"]["value"] == 1.0
    assert report["corrections"]["genuine_rate"]["value"] is None
    assert report["corrections"]["wording_rate"]["value"] == 1.0

@pytest.mark.parametrize("locale,expected", [("en", "English"), ("zh-CN", "Simplified Chinese")])
def test_model_language_preserves_source_text(tmp_path, monkeypatch, locale, expected):
    from paperwatch.i18n import language

    quote = "证据 {1}: original wording"
    gateway = gateway_for(tmp_path)

    class CaptureClient(FakeClient):
        async def post(self, *args, **kwargs):
            system, user = kwargs["json"]["messages"]
            assert f"Write user-facing prose in {expected}" in system["content"]
            assert "Keep source quotations verbatim" in system["content"]
            assert json.loads(user["content"])["quote"] == quote
            return await super().post(*args, **kwargs)

    content = '{"claims":[],"gap":null,"search":null}'
    monkeypatch.setattr("paperwatch.tools.httpx.AsyncClient", lambda **kwargs: CaptureClient(payload(content)))
    token = language.set(locale)
    try:
        asyncio.run(gateway.ask("triage", "Summarize the evidence.", {"quote": quote}, Proposal))
    finally:
        language.reset(token)
