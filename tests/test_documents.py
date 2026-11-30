import asyncio
from pathlib import Path

import pytest
from pydantic import ValidationError

from paperwatch.application import Application
from paperwatch.documents import Analysis, Budget, ImportNote, detail, submit
from paperwatch.domain import Topic
from paperwatch.storage import Store
from paperwatch.tools import Gateway


def test_note_lifecycle(tmp_path, monkeypatch):
    async def scenario():
        store = Store(tmp_path / "notes.sqlite")
        service = Application(store)
        topic = Topic.model_validate_json(Path("fixtures/prm-smoke-topic.json").read_text())
        ids = store.save_topic(topic)
        args = service, ids["topic_id"], ids["revision_id"], topic
        payload = ImportNote(filename="阅读.TXT", content="# 标题\r\n\r\n证据", budget="0.02")
        point = dict(text="观察", start=3, end=3, rq_ids=["rq1"])
        calls = []

        async def answer(self, stage, instruction, data, schema):
            calls.append(data)
            if stage == "document_verify":
                return schema(decision="include", supported=[0])
            return Analysis(summary=[point], observations=[], questions=[])

        monkeypatch.setattr(Gateway, "ask", answer)
        first = submit(*args, payload)
        assert submit(*args, payload)["duplicate"]
        second = submit(*args, payload.model_copy(update={"content": "新版本"}))
        assert second["busy"] and second["id"] != first["id"]
        await service.tasks[first["run_id"]]
        row = detail(store, ids["topic_id"], first["id"])
        assert row["content"] == payload.content
        assert row["analyses"][0]["result"]["summary"][0]["quote"] == "证据"
        assert len(calls) == 2
        assert row["analyses"][0]["result"]["review"]["decision"] == "include"

        point["end"] = 4
        retry = submit(*args, Budget(budget="0.02"), first["id"])
        await service.tasks[retry["run_id"]]
        row = detail(store, ids["topic_id"], first["id"])
        assert [a["status"] for a in row["analyses"]] == ["error", "completed"]

        async def pending(*args):
            await asyncio.Event().wait()

        monkeypatch.setattr(Gateway, "ask", pending)
        retry = submit(*args, Budget(budget="0.02"), first["id"])
        service.stop(retry["run_id"])
        await service.tasks[retry["run_id"]]
        assert detail(store, ids["topic_id"], first["id"])["analyses"][0]["status"] == "cancelled"
        store.delete_topic(ids["topic_id"])
        assert not store.rows("SELECT * FROM document_analyses")
        assert not store.rows("SELECT * FROM documents")
    asyncio.run(scenario())


def test_document_setup_failure_releases_running_slot(tmp_path, monkeypatch):
    async def scenario():
        store = Store(tmp_path / "notes.sqlite")
        service = Application(store)
        topic = Topic.model_validate_json(Path("fixtures/prm-smoke-topic.json").read_text())
        ids = store.save_topic(topic)

        def fail(_lines):
            raise RuntimeError("parse failed")

        monkeypatch.setattr("paperwatch.documents.filter_lines", fail)
        created = submit(service, ids["topic_id"], ids["revision_id"], topic,
                         ImportNote(filename="note.txt", content="Research notes", budget="0.02"))
        await service.tasks[created["run_id"]]
        analysis = detail(store, ids["topic_id"], created["id"])["analyses"][0]
        assert analysis["status"] == "error" and analysis["error"] == "RuntimeError"
        assert not store.rows("SELECT id FROM runs WHERE status='running'")
    asyncio.run(scenario())


def test_document_preparation_failure_records_error(tmp_path, monkeypatch):
    async def scenario():
        store = Store(tmp_path / "notes.sqlite")
        service = Application(store)
        topic = Topic.model_validate_json(Path("fixtures/prm-smoke-topic.json").read_text())
        ids = store.save_topic(topic)

        def fail(*_args):
            raise ValueError("bad chunk metadata")

        monkeypatch.setattr("paperwatch.documents.plan_chunks", fail)
        with pytest.raises(ValueError, match="bad chunk metadata"):
            submit(service, ids["topic_id"], ids["revision_id"], topic,
                   ImportNote(filename="note.txt", content="Research notes", budget="0.02"))
        row = store.rows("SELECT r.status,a.error FROM runs r JOIN document_analyses a ON a.run=r.id")[0]
        assert row == {"status": "error", "error": "ValueError"}
    asyncio.run(scenario())


@pytest.mark.parametrize("name,text", [("a.pdf", "text"), ("a.md", " "), ("a.md", "中"*90000), ("a.md", "\x00")],
                         ids=["unsupported-extension", "empty", "oversized", "null-byte"])
def test_invalid_note(name, text):
    with pytest.raises(ValidationError):
        ImportNote(filename=name, content=text, budget="0.02")


def test_limits_and_restart(tmp_path, monkeypatch):
    from paperwatch.tools import Transient

    async def scenario():
        path = tmp_path / "audit.sqlite"
        store = Store(path)
        service = Application(store)
        topic = Topic.model_validate_json(Path("fixtures/prm-smoke-topic.json").read_text())
        ids = store.save_topic(topic)
        args = service, ids["topic_id"], ids["revision_id"], topic
        monkeypatch.setenv("DEEPSEEK_API_KEY", "test")
        monkeypatch.delenv("PAPERWATCH_MODEL_URL", raising=False)
        for content, budget, reason in [("测试", "0.0000001", "cost"), ("文"*24000, "0.02", "input")]:
            res = submit(*args, ImportNote(filename="test.md", content=content, budget=budget))
            await service.tasks[res["run_id"]]
            row = detail(store, ids["topic_id"], res["id"])
            assert row["content"] == content and reason in row["analyses"][0]["error"]
        async def timeout(*args, **kwargs):
            raise Transient("Model request timed out")
        monkeypatch.setattr(Gateway, "ask", timeout)
        retry = submit(*args, Budget(budget="0.02"), res["id"])
        await service.tasks[retry["run_id"]]
        assert "timed out" in detail(store, ids["topic_id"], res["id"])["analyses"][0]["error"]
        store.execute("UPDATE runs SET status='running' WHERE id=?", (retry["run_id"],))
        restarted = Application(Store(path))
        row = detail(restarted.store, ids["topic_id"], res["id"])
        assert row["content"] == content and row["analyses"][0]["status"] == "interrupted"
    asyncio.run(scenario())


def test_queued_document_becomes_verified_research_evidence(tmp_path, monkeypatch):
    from datetime import UTC, datetime, timedelta
    from paperwatch.documents import dispatch_pending, import_file
    from paperwatch.meetings import Schedule, deliver, editions, schedule
    from paperwatch.qa import passages

    async def scenario():
        store = Store(tmp_path / "queue.sqlite")
        service = Application(store)
        topic = Topic.model_validate_json(Path("fixtures/prm-smoke-topic.json").read_text())
        ids = store.save_topic(topic)
        tid, rev = ids["topic_id"], ids["revision_id"]
        store.execute("INSERT INTO runs(id,topic,revision,status,mode) VALUES(?,?,?,'running','live')", ("occupied",tid,rev))
        async def answer(self, stage, instruction, data, schema):
            if stage == "document_verify":
                return schema(decision="include", supported=[0])
            return schema(summary=[dict(text="Result with limits",start=1,end=1,rq_ids=["rq1"])],
                          observations=[], questions=[])
        monkeypatch.setattr(Gateway,"ask",answer)
        saved = await import_file(service,tid,rev,topic,ImportNote(filename="study.html",
                                  content="<p>Result with limits</p>",budget="0.02"))
        assert saved["busy"]
        store.execute("UPDATE runs SET status='completed' WHERE id='occupied'")
        dispatch_pending(service)
        await asyncio.gather(*service.tasks.values())
        assert not store.rows("SELECT * FROM document_queue")
        sources = passages(store,tid,topic,"limits")
        assert sources[0]["source_url"].endswith("document="+saved["id"]+"&line=1")
        now = datetime.now(UTC)
        plan = schedule(store,tid,Schedule(due=now+timedelta(seconds=1)),now)
        deliver(store,plan["id"],now+timedelta(seconds=2))
        assert editions(store,tid)[0]["content"]["papers"][0]["quote"]=="Result with limits"
    asyncio.run(scenario())
