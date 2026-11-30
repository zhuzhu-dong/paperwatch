import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from paperwatch.evidence import locate
from paperwatch.storage import current_questions, dump
from paperwatch.tools import Gateway
from paperwatch.web import create_app


@pytest.fixture
def workspace(tmp_path):
    with TestClient(create_app(tmp_path / "qa.sqlite", require_login=False)) as client:
        config = json.loads(Path("fixtures/prm-smoke-topic.json").read_text(encoding="utf-8"))
        saved = client.post("/api/topics", json=config).json()
        topic_id = saved["topic_id"]
        store = client.app.state.service.store
        revision, topic = store.topic(topic_id)
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,'live','completed')",
                      ("research", topic_id, revision))
        for version, text in [("2401.00001v1", "Training improved accuracy."),
                              ("2401.00002v1", "Training reduced accuracy.")]:
            quote = locate(text, "pdf", 1, version=version).model_dump()
            item = {"questions": current_questions(topic), "paper": {"title": version},
                    "facts": [{"id": version, "statement": text, "rq_ids": ["rq1"], "evidence": [quote]}]}
            store.execute("INSERT INTO items VALUES(?,?,'verified',?)", ("research", version, dump(item)))
        yield client, "/api/topics/" + topic_id, config


def test_qa_setup_failure_releases_running_slot(workspace, monkeypatch):
    client, root, _ = workspace

    def fail(*_args, **_kwargs):
        raise RuntimeError("gateway failed")

    monkeypatch.setattr(Gateway, "__init__", fail)
    with pytest.raises(RuntimeError, match="gateway failed"):
        client.post(root + "/qa", json={"question": "What happened?"})
    store = client.app.state.service.store
    row = store.rows("SELECT status,ended FROM runs WHERE mode='topic_qa'")[0]
    assert row["status"] == "error" and row["ended"]
    assert not store.rows("SELECT id FROM runs WHERE status='running'")


def test_document_evidence_survives_failed_or_other_question_analysis(workspace):
    from paperwatch.qa import passages

    client, root, _ = workspace
    store = client.app.state.service.store
    topic_id = root.rsplit("/", 1)[-1]
    revision, topic = store.topic(topic_id)
    store.execute("INSERT INTO documents VALUES(?,?,?,?,?,?)",
                  ("doc", topic_id, "notes.txt", "A useful observation.", "digest", "2026-01-01"))
    point = {"text": "A useful observation", "quote": "A useful observation.",
             "start": 1, "end": 1, "rq_ids": ["rq1"]}
    review = {"decision": "include", "points": [point], "questions": current_questions(topic)}

    def add_analysis(run, started, result, status="completed"):
        store.execute("INSERT INTO runs(id,topic,revision,mode,status,started,ended) VALUES(?,?,?,'document_analysis',?,?,?)",
                      (run, topic_id, revision, status, started, started))
        store.execute("INSERT INTO document_analyses(document,run,budget,result) VALUES(?,?,?,?)",
                      ("doc", run, "0.02", dump(result) if result else None))

    add_analysis("good", "2026-01-01", {"review": review})
    add_analysis("failed", "2026-01-02", None, "error")
    add_analysis("other", "2026-01-03", {"review": {**review, "questions": {"other": {}}}})
    sources = passages(store, topic_id, topic, "useful observation")
    source = next(source for source in sources if source["version"] == "doc-doc")
    assert source["analysis_run"] == "good" and source["analyzed_at"] == "2026-01-01"

    add_analysis("skip", "2026-01-04", {"review": {**review, "decision": "skip", "points": []}})
    assert not any(source["version"] == "doc-doc"
                   for source in passages(store, topic_id, topic, "useful observation"))


def test_document_scoped_question_never_uses_other_sources(workspace, monkeypatch):
    client, root, _ = workspace
    store = client.app.state.service.store
    tid = root.rsplit("/", 1)[-1]
    revision, topic = store.topic(tid)
    store.execute("INSERT INTO documents VALUES(?,?,?,?,?,?)", ("doc", tid, "note.txt", "Useful evidence", "hash", "2026-01-01"))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status,started,ended) VALUES(?,?,?,'document_analysis','completed','2026-01-01','2026-01-01')", ("doc-run", tid, revision))
    point = {"text": "Useful evidence", "quote": "Useful evidence", "start": 1, "end": 1, "rq_ids": ["rq1"]}
    result = {"review": {"questions": current_questions(topic), "decision": "include", "points": [point]}}
    store.execute("INSERT INTO document_analyses(document,run,budget,result) VALUES(?,?,?,?)", ("doc", "doc-run", "0.02", dump(result)))

    async def reply(self, stage, instruction, data, schema, **kwargs):
        if stage == "qa_verify":
            return schema(supported=True)
        assert {s["version"] for s in data["sources"]} == {"doc-doc"}
        return schema(status="answered", points=[{"text": "Useful evidence", "refs": [1]}], gap="")

    monkeypatch.setattr(Gateway, "ask", reply)
    response = client.post(root + "/qa", json={"question": "What evidence?", "document_id": "doc"})
    assert response.status_code == 200
    assert response.json()["document_id"] == "doc"
    assert response.json()["document_title"] == "note.txt"
    assert response.json()["answer"]["points"][0]["citations"][0]["analysis_run"] == "doc-run"
    assert client.get(root + "/qa").json()[0]["document_id"] == "doc"
    assert client.post(root + "/qa", json={"question": "What?", "document_id": "missing"}).status_code == 404
    assert client.post(root + "/qa", json={"question": "What?", "document_id": "doc", "version_id": "2401.00001v1"}).status_code == 422
    store.execute("INSERT INTO documents VALUES(?,?,?,?,?,?)", ("empty", tid, "empty.txt", "No review", "hash2", "2026-01-01"))
    empty = client.post(root + "/qa", json={"question": "What?", "document_id": "empty"}).json()
    assert empty["answer"]["status"] == "insufficient" and empty["requests"] == 0


@pytest.mark.parametrize("scenario,expected", [
    ("answered", "answered"), ("conflict", "conflict"), ("insufficient", "insufficient"),
    ("fake_ref", "insufficient"), ("unsupported", "insufficient"), ("same_paper", "insufficient"),
])
def test_cited_answers(workspace, monkeypatch, scenario, expected):
    client, root, _ = workspace
    stages = []

    async def reply(self, stage, instruction, data, schema, **kwargs):
        stages.append(stage)
        if stage == "qa_verify":
            return schema(supported=scenario != "unsupported")
        sources = data["sources"]
        assert len(sources) == 2
        if scenario == "insufficient":
            return schema(status=scenario, points=[], gap="需要测试集规模。")
        points = [{"text": sources[0]["quote"], "refs": [99 if scenario == "fake_ref" else 1]}]
        conflict = scenario in {"conflict", "same_paper"}
        if conflict:
            points.append({"text": sources[1]["quote"], "refs": [1 if scenario == "same_paper" else 2]})
        return schema(status="conflict" if conflict else "answered", points=points, gap="")

    monkeypatch.setattr(Gateway, "ask", reply)
    result = client.post(root + "/qa", json={"question": "训练对准确率有何影响？"}).json()
    answer = result["answer"]
    assert answer["status"] == expected
    assert ("qa_verify" in stages) == (scenario in {"answered", "conflict", "unsupported"})
    if expected == "insufficient":
        assert answer["gap"] and not answer["points"]
    else:
        for point in answer["points"]:
            source, = point["citations"]
            located = client.get(root + "/evidence/" + source["evidence_id"]).json()
            assert source["quote"] == located["quote"]
            assert source["source_url"] == located["source_url"] and source["page"] == 2
    assert client.get(root + "/qa").json() == [result]
    assert client.get(root + "/history").json()["total"] == 1


def test_scope_exclusions_and_empty_library(workspace, monkeypatch):
    client, root, cfg = workspace
    store = client.app.state.service.store
    tid = root.split("/")[-1]
    for version in ("2401.00001v1", "2401.00002v1"):
        store.execute("INSERT INTO reviews VALUES(?,?,?,'exclude','{}')", (version, tid, version))
    def unexpected(*args, **kwargs):
        pytest.fail("empty library should not call model")
    monkeypatch.setattr(Gateway, "ask", unexpected)
    assert client.post(root + "/qa", json={"question": "  "}).status_code == 422
    result = client.post(root + "/qa", json={"question": "推荐哪篇？"}).json()
    assert result["answer"]["status"] == "insufficient" and result["cost"] == "0"
    other = client.post("/api/topics", json=cfg).json()["topic_id"]
    assert client.get(f"/api/topics/{other}/qa").json() == []
    assert client.post(f"/api/topics/{other}/qa", json={"question": "最新证据？"}).json()["requests"] == 0
    store.execute("UPDATE runs SET status='running' WHERE id='research'")
    assert client.post(root + "/qa", json={"question": "推荐哪篇？"}).status_code == 409


def test_paper_question_uses_only_selected_version_and_preserves_scope(workspace, monkeypatch):
    client, root, _ = workspace
    version = "2401.00001v1"
    async def reply(self, stage, instruction, data, schema, **kwargs):
        if stage == "qa_verify":
            return schema(supported=True)
        assert {source["version"] for source in data["sources"]} == {version}
        return schema(status="answered", points=[{"text": "Training improved accuracy.", "refs": [1]}], gap="")
    monkeypatch.setattr(Gateway, "ask", reply)
    result = client.post(root + "/qa", json={"question": "What happened?", "version_id": version}).json()
    assert result["version_id"] == version
    assert result["answer"]["points"][0]["citations"][0]["version"] == version
    assert client.get(root + "/qa").json()[0]["version_id"] == version


def test_paper_question_does_not_fall_back_to_other_sources(workspace, monkeypatch):
    client, root, _ = workspace
    def unexpected(*args, **kwargs):
        pytest.fail("missing scoped evidence must not call the model")
    monkeypatch.setattr(Gateway, "ask", unexpected)
    result = client.post(root + "/qa", json={"question": "What happened?", "version_id": "2401.00003v1"}).json()
    assert result["answer"]["status"] == "insufficient"
    assert result["requests"] == 0
    assert client.post(root + "/qa", json={"question": "What happened?", "version_id": "not-a-version"}).status_code == 422


def test_question_history_survives_settings_change_but_not_question_change(workspace):
    client, root, _ = workspace
    tid = root.split("/")[-1]
    store = client.app.state.service.store
    revision, topic = store.topic(tid)
    store.execute("INSERT INTO runs(id,topic,revision,mode,status,snapshot) VALUES(?,?,?,'topic_qa','completed',?)",
                  ("answer", tid, revision, dump({"question": "Earlier question?"})))
    saved = store.save_topic(topic.model_copy(update={"lookback_days": 3}), tid, expected=revision)
    entries = client.get(root + "/qa").json()
    assert len(entries) == 1 and entries[0]["prior_settings"] is True
    changed = topic.model_copy(update={"questions": [topic.questions[0].model_copy(update={"text": "A different question"})]})
    store.save_topic(changed, tid, expected=saved["revision_id"])
    assert client.get(root + "/qa").json() == []
