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
