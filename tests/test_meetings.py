import time
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from paperwatch import meetings
from paperwatch.domain import Topic
from paperwatch.storage import Store, current_questions, dump
from paperwatch.web import create_app


@pytest.fixture
def project(tmp_path):
    path = tmp_path / "meet.sqlite"
    store = Store(path)
    topic = Topic.model_validate_json(Path("fixtures/prm-smoke-topic.json").read_bytes())
    ids = store.save_topic(topic)
    return path, store, topic, ids


def paper(project, version, *, when, priority="high", decision="include", origin="live", page=2):
    _, store, topic, ids = project
    run = "run-" + version
    store.execute("INSERT INTO runs(id,topic,revision,mode,status,ended) VALUES(?,?,?,'live','partial',?)",
                  (run, ids["topic_id"], ids["revision_id"], meetings.stamp(when)))
    fact = {"statement": "The authors report an improvement.", "rq_ids": ["rq1"], "decision_basis": True,
            "evidence": [{"id": "quote", "field": "pdf" if page is not None else "abstract",
                          "page_index": page, "quote": "Accuracy increased."}]}
    data = {"paper": {"version": version, "title": version}, "questions": current_questions(topic),
            "priority": priority, "decision": decision, "origin": origin, "facts": [fact]}
    store.execute("INSERT INTO items VALUES(?,?,'verified',?)", (run, version, dump(data)))


def test_deadline_snapshot_dedup_reopen_and_limit(project):
    path, store, _, ids = project
    tid = ids["topic_id"]
    now = datetime.now(UTC)
    for version, extras in [("2401.00001v1", {}), ("2401.00002v1", {"page": None, "priority": "normal"}),
                            ("2401.00003v1", {"origin": "seed"}), ("2401.00004v1", {}),
                            ("2401.00004v2", {"decision": "review"})]:
        paper(project, version, when=now, **extras)
    later = now + timedelta(days=3)
    paper(project, "2401.00005v1", when=later)
    due = now + timedelta(minutes=1)
    plan = meetings.Schedule(due=due, max_papers=1)
    identifier = meetings.schedule(store, tid, plan, now)["id"]
    assert meetings.schedule(store, tid, plan, now)["id"] == identifier
    meetings.deliver_due(store, now)
    assert meetings.editions(store, tid)[0]["content"] is None
    reopened = Store(path)
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(lambda _: meetings.deliver_due(reopened, later), range(2)))
    issue, = meetings.editions(store, tid)
    selected, = issue["content"]["papers"]
    assert selected["version"] == "2401.00001v1" and selected["page_index"] == 2
    assert selected["questions"] and selected["quote"] == "Accuracy increased."
    for offset in (2, 3):
        next_due = due + timedelta(minutes=offset)
        meetings.schedule(store, tid, meetings.Schedule(due=next_due), now)
        meetings.deliver_due(store, later)
    empty, second, first = meetings.editions(Store(path), tid)
    assert first == issue
    assert [p["version"] for p in second["content"]["papers"]] == ["2401.00002v1"]
    assert second["content"]["papers"][0]["page_index"] is None
    assert empty["content"] == {"topic_name": first["content"]["topic_name"], "papers": [], "summary": "本期没有新增推荐。"}


@pytest.mark.parametrize("locale,summary", [("zh-CN", "本期推荐 1 篇。其中 1 篇仅摘要级证据。"),
                                           ("en", "Recommended papers and materials: 1. Items with abstract-only evidence: 1.")])
def test_real_timer_and_api(project, locale, summary):
    path, _, _, ids = project
    root = "/api/topics/" + ids["topic_id"] + "/meeting-briefs"
    now = datetime.now(UTC)
    paper(project, "2401.00001v1", when=now)
    with TestClient(create_app(path, require_login=False)) as c:
        assert c.put("/api/account/language", json={"language": locale}).is_success
        assert c.post(root, json={"due": "2040-01-01T16:00"}).status_code == 422
        assert c.post(root, json={"due": (now-timedelta(seconds=1)).isoformat()}).status_code == 422
        payload = {"due": (now+timedelta(seconds=2)).isoformat(), "max_papers": 2}
        identifier = c.post(root, json=payload).json()["id"]
        assert c.post(root, json={**payload, "max_papers": 1}).status_code == 409
        end = time.monotonic()+12
        while time.monotonic()<end:
            issue, = c.get(root).json()
            if issue["delivered"]:
                break
            time.sleep(.2)
        assert issue["content"]["summary"] == summary
        assert issue["content"]["papers"][0]["version"] == "2401.00001v1"
        assert c.request("DELETE", root+"/"+identifier, json={}).status_code == 409
        future = c.post(root, json={"due": (now+timedelta(days=2)).isoformat()}).json()
        assert c.request("DELETE", root+"/"+future["id"], json={}).status_code == 204
    with TestClient(create_app(path, require_login=False)) as c:
        assert c.get(root).json() == [issue]
        assert c.request("DELETE", root.removesuffix("/meeting-briefs"), json={}).status_code == 204
        assert not c.app.state.service.store.rows("SELECT 1 FROM meeting_briefs")


def test_migrate_v8(project):
    path, store, _, ids = project
    store.execute("DROP TABLE meeting_briefs")
    store.execute("PRAGMA user_version=8")
    upgraded = Store(path)
    assert upgraded.topic(ids["topic_id"])[0] == ids["revision_id"]
    assert meetings.editions(upgraded, ids["topic_id"]) == []


def test_papers_and_notes_share_brief_and_qa(project):
    from paperwatch.qa import passages

    _, store, topic, ids = project
    tid = ids["topic_id"]
    now = datetime.now(UTC)
    paper(project, "2401.00001v1", when=now)
    for doc, decision in [("lecture.md", "include"), ("seminar.txt", "include"),
                          ("unchecked.txt", "review")]:
        store.execute("INSERT INTO documents VALUES(?,?,?,?,?,?)",
                      (doc, tid, doc, "Cache latency", doc, meetings.stamp(now)))
        store.execute("INSERT INTO runs(id,topic,revision,mode,status,ended) "
                      "VALUES(?,?,?,'document_analysis','completed',?)",
                      (doc, tid, ids["revision_id"], meetings.stamp(now)))
        review = {"decision": decision, "questions": current_questions(topic),
                  "points": [{"text": "Cache latency", "quote": "Cache latency", "start": 1,
                              "end": 1, "rq_ids": ["rq1"]}]}
        store.execute("INSERT INTO document_analyses(document,run,budget,result) VALUES(?,?,?,?)",
                      (doc, doc, "0.02", dump({"review": review})))
    assert passages(store, tid, topic, "Cache latency")[0]["field"] == "note"
    due = now + timedelta(minutes=1)
    meetings.schedule(store, tid, meetings.Schedule(due=due, max_papers=4), now)
    meetings.deliver_due(store, due)
    items = meetings.editions(store, tid)[0]["content"]["papers"]
    assert {p["title"] for p in items} == {"lecture.md", "seminar.txt", "2401.00001v1"}
    for item in items:
        if item["title"].endswith((".md", ".txt")):
            assert not item["abstract_only"]
            assert item["quote"] == "Cache latency"
            assert item["source_url"].endswith("document=" + item["title"] + "&line=1")
