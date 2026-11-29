import asyncio
import json
from decimal import Decimal
from pathlib import Path

import httpx
import pytest

from paperwatch.documents import Analysis
from paperwatch.domain import Proposal, Topic, TopicDraft
from paperwatch.storage import Store, dump
from paperwatch.tools import Gateway, Malformed, Model, Transient


def topic():
    return Topic.model_validate_json(Path("fixtures/prm-topic.json").read_text(encoding="utf-8"))


def gateway_for(tmp_path):
    return Gateway(Store(tmp_path / "state.sqlite"), "run", topic(),
                   Model("https://example.org", "m", "k", Decimal(0), Decimal(0)))


def payload(content, usage=None, finish="stop"):
    body = {"choices": [{"message": {"content": content}, "finish_reason": finish}],
            "usage": usage if usage is not None else
            {"prompt_tokens": 10, "completion_tokens": 5}}
    return body


class FakeResponse:
    def __init__(self, body, status=200):
        self.body, self.status_code = body, status

    def raise_for_status(self):
        if self.status_code >= 400:
            raise httpx.HTTPStatusError("bad", request=None, response=self)

    def json(self):
        return self.body


class SequenceClient:
    def __init__(self, steps):
        self.steps = list(steps)
        self.calls = 0

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        return False

    async def post(self, *args, **kwargs):
        self.calls += 1
        step = self.steps.pop(0)
        if isinstance(step, BaseException):
            raise step
        return FakeResponse(step)


def install(monkeypatch, steps):
    client = SequenceClient(steps)

    def factory(**kwargs):
        return client

    monkeypatch.setattr("paperwatch.tools.httpx.AsyncClient", factory)
    monkeypatch.setattr("paperwatch.tools.retry_delay", lambda attempt=1: 0)
    return client


def test_repair_avoids_schema_retry_and_keeps_raw(tmp_path, monkeypatch):
    gateway = gateway_for(tmp_path)
    content = '{"claims":[],,"gap":null,"search":null,"$defs":{}}'
    client = install(monkeypatch, [payload(content)])
    result = asyncio.run(gateway.ask("triage", "x", {}, Proposal))
    assert result.claims == []
    assert client.calls == 1
    events = gateway.store.rows("SELECT stage,data FROM events WHERE stage='schema_repaired'")
    assert events and "comma:duplicate" in events[0]["data"]
    row = gateway.store.responses("run")[0]
    assert row["status"] == "ok" and row["raw"] == content
    assert not gateway.store.rows("SELECT 1 FROM events WHERE stage='schema_retry'")


def test_field_retry_merges_only_invalid_top_level_field(tmp_path, monkeypatch):
    gateway = gateway_for(tmp_path)
    first = ('{"summary":[{"text":"s","start":1,"end":1,"rq_ids":[]}],'
             '"observations":[],"questions":[],'
             '"conflicts":[{"subject":"c","statements":['
             '{"text":"only","source":"x","start":1,"end":1,"rq_ids":[]}]}]}')
    install(monkeypatch, [payload(first), payload('{"conflicts":[]}')])
    result = asyncio.run(gateway.ask("document_analysis", "x", {}, Analysis))
    assert result.summary[0].text == "s"
    assert result.conflicts == []
    assert gateway.store.rows("SELECT 1 FROM events WHERE stage='field_retry'")
    assert len(gateway.store.rows("SELECT 1 FROM requests")) == 2
    assert not gateway.store.rows("SELECT 1 FROM events WHERE stage='schema_retry'")


def test_field_retry_merges_model_lists(tmp_path, monkeypatch):
    gateway = gateway_for(tmp_path)
    first = ('{"summary":[{"text":"s","start":1,"end":1,"rq_ids":[]}],'
             '"conflicts":[]}')
    repaired = ('{"observations":[{"text":"o","start":1,"end":1,"rq_ids":[]}],'
                '"questions":[{"text":"q","start":1,"end":1,"rq_ids":[]}]}')
    install(monkeypatch, [payload(first), payload(repaired)])
    result = asyncio.run(gateway.ask("document_analysis", "x", {}, Analysis))
    assert result.observations[0].text == "o"
    assert result.questions[0].text == "q"
    assert result.summary[0].text == "s"


def test_field_retry_failure_is_not_retried_again(tmp_path, monkeypatch):
    gateway = gateway_for(tmp_path)
    first = ('{"summary":[{"text":"s","start":1,"end":1,"rq_ids":[]}],'
             '"observations":[],"questions":[],'
             '"conflicts":[{"subject":"c","statements":['
             '{"text":"only","source":"x","start":1,"end":1,"rq_ids":[]}]}]}')
    install(monkeypatch, [payload(first), payload(first)])
    with pytest.raises(Malformed):
        asyncio.run(gateway.ask("document_analysis", "x", {}, Analysis))
    assert len(gateway.store.rows("SELECT 1 FROM requests")) == 2


def test_root_validator_error_uses_full_schema_retry(tmp_path, monkeypatch):
    gateway = gateway_for(tmp_path)
    invalid = ('{"mode":"focused","name":"n","questions":[{"rq_id":"rq1","text":"t",'
               '"relevance_criteria":"c","requirements":[],"priority":[]}],'
               '"queries":[{"rq_ids":["rq1"],"term_groups":[["a"]]}],'
               '"exclusions":[],"pending_confirmations":[]}')
    valid = ('{"mode":"focused","name":"n","questions":[{"rq_id":"rq1","text":"t",'
             '"relevance_criteria":"c","requirements":["r"],"priority":[]}],'
             '"queries":[{"rq_ids":["rq1"],"term_groups":[["a"]]}],'
             '"exclusions":[],"pending_confirmations":[]}')
    install(monkeypatch, [payload(invalid), payload(valid)])
    result = asyncio.run(gateway.ask("topic_draft", "x", {}, TopicDraft))
    assert result.questions[0].requirements == ["r"]
    assert gateway.store.rows("SELECT 1 FROM events WHERE stage='schema_retry'")
    assert not gateway.store.rows("SELECT 1 FROM events WHERE stage='field_retry'")


def test_transport_retry_records_error_class_and_delay(tmp_path, monkeypatch):
    gateway = gateway_for(tmp_path)
    client = install(monkeypatch, [
        httpx.ConnectError("boom"),
        payload('{"claims":[],"gap":null,"search":null}')])
    result = asyncio.run(gateway.ask("triage", "x", {}, Proposal))
    assert result.claims == []
    assert client.calls == 2
    event = json.loads(gateway.store.rows(
        "SELECT data FROM events WHERE stage='transport_retry'")[0]["data"])
    assert event["error_class"] == "transport"
    assert event["delay_ms"] == 0


def test_usage_basis_actual_and_estimated(tmp_path, monkeypatch):
    gateway = gateway_for(tmp_path)
    install(monkeypatch, [payload('{"claims":[],"gap":null,"search":null}')])
    asyncio.run(gateway.ask("triage", "x", {}, Proposal))
    row = gateway.store.rows("SELECT usage FROM requests")[0]
    assert json.loads(row["usage"])["basis"] == "actual"

    other = gateway_for(tmp_path / "b")
    install(monkeypatch, [httpx.ConnectError("boom")])
    with pytest.raises(Transient):
        asyncio.run(other._ask("triage", "x", {}, Proposal, 0))
    row = other.store.rows("SELECT usage FROM requests")[0]
    assert json.loads(row["usage"])["basis"] == "estimated"


def test_cancelled_request_is_remote_unknown(tmp_path, monkeypatch):
    gateway = gateway_for(tmp_path)
    install(monkeypatch, [asyncio.CancelledError()])
    with pytest.raises(asyncio.CancelledError):
        asyncio.run(gateway._ask("triage", "x", {}, Proposal, 0))
    row = gateway.store.rows("SELECT status,usage FROM requests")[0]
    assert row["status"] == "remote_status_unknown"
    assert json.loads(row["usage"])["basis"] == "remote_unknown"


def test_accounting_splits_reserved_actual_estimated_and_unknown(tmp_path):
    store = Store(tmp_path / "ledger.sqlite")
    store.execute("INSERT INTO runs(id,status) VALUES('run','completed')")
    rows = [
        ("r1", "ok", "0.010", "0.004", {"input": 100, "output": 20, "basis": "actual"}),
        ("r2", "error", "0.020", "0.020", {"basis": "estimated"}),
        ("r3", "remote_status_unknown", "0.030", "0.030", {"basis": "remote_unknown"}),
        ("r4", "malformed", "0.010", "0.006", {"input": 80, "output": 10, "basis": "actual"}),
    ]
    for request, status, reserved, cost, usage in rows:
        store.execute("INSERT INTO requests VALUES(?,?,?,?,?,?,?)",
                      (request, "run", "triage", reserved, status, cost, dump(usage)))
    summary = store.accounting("run")
    assert summary["requests"] == 4
    assert summary["reserved"] == "0.070"
    assert summary["charged"] == "0.060"
    assert summary["actual"] == "0.010"
    assert summary["estimated"] == "0.050"
    assert summary["unknown"] == "0.030"
    assert summary["unused"] == "0.010"
    assert summary["by_basis"] == {"actual": 2, "estimated": 1, "remote_unknown": 1}


def test_reconcile_marks_started_requests_remote_unknown(tmp_path):
    store = Store(tmp_path / "crash.sqlite")
    store.execute("INSERT INTO runs(id,status) VALUES('run','running')")
    store.execute("INSERT INTO requests VALUES('r1','run','triage','0.010','started','0.010',NULL)")
    store.reconcile()
    row = store.rows("SELECT status,cost,usage FROM requests")[0]
    assert row["status"] == "remote_status_unknown"
    assert row["cost"] == "0.010"
    assert json.loads(row["usage"])["basis"] == "remote_unknown"


def test_repair_replay_and_reliability_report(tmp_path):
    from paperwatch.evaluate import reliability_report, repair_replay

    path = tmp_path / "replay.sqlite"
    store = Store(path)
    store.execute("INSERT INTO runs(id,status) VALUES('run','completed')")
    store.record_response("r1", "run", "triage", "malformed",
                          '{"signal":"likely_match","depth_needed":true,'
                          '"high_priority":false,,"proposal":{"claims":[],'
                          '"gap":null,"search":null}}',
                          "schema", "json_invalid")
    store.execute("INSERT INTO requests VALUES('r1','run','triage','0.01',"
                  "'malformed','0.004',?)",
                  (dump({"input": 10, "output": 2, "basis": "actual"}),))
    store.event("run", "schema_repaired", stage_name="triage")
    store.event("run", "parse_pdf", status="ok", failed_pages=[3], text_capped=False)
    store.event("run", "fulltext_partial", failed_pages=[3])

    replay = repair_replay(str(path))
    assert replay["total"] == 1 and replay["malformed"] == 1
    assert replay["repaired"] == 1 and replay["retry_after"] == 0

    report = reliability_report(str(path))
    assert report["events"]["schema_repaired/none"] == 1
    assert report["parse"]["with_failed_pages"] == 1
    assert report["requests"]["by_basis"]["actual"] == 1
