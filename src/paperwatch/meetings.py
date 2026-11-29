"""One immutable reading brief per topic and meeting deadline."""
import json
import logging
from datetime import UTC

from fastapi import HTTPException
from pydantic import AwareDatetime, Field

from .domain import Schema
from .storage import best_rank, dump, new_id, paper_key, pick_best, reading_level


class Schedule(Schema):
    due: AwareDatetime = Field(strict=False)
    max_papers: int = Field(default=2, ge=1, le=10)


def stamp(time):
    return time.astimezone(UTC).isoformat(timespec="microseconds")


def schedule(store, topic_id, payload, now):
    due = stamp(payload.due)
    with store.transaction() as db:
        db.execute("BEGIN IMMEDIATE")
        revision = db.execute("SELECT id FROM revisions WHERE topic=? ORDER BY rowid DESC LIMIT 1",
                              (topic_id,)).fetchone()
        if not revision:
            raise HTTPException(404, "课题不存在")
        prior = db.execute("SELECT id,max_papers FROM meeting_briefs WHERE topic=? AND due=?",
                           (topic_id, due)).fetchone()
        if prior:
            if prior["max_papers"] != payload.max_papers:
                raise HTTPException(409, "该时间已有交付计划，推荐篇数与本次设置不同")
            return {"id": prior["id"]}
        if payload.due <= now:
            raise HTTPException(422, "交付时间必须晚于当前时间")
        identifier = new_id()
        db.execute("INSERT INTO meeting_briefs(id,topic,revision,due,max_papers) VALUES(?,?,?,?,?)",
                   (identifier, topic_id, revision["id"], due, payload.max_papers))
    return {"id": identifier}


def editions(store, topic_id):
    rows = store.rows("SELECT id,revision,due,max_papers,delivered,content FROM meeting_briefs "
                      "WHERE topic=? ORDER BY due DESC", (topic_id,))
    return [{**r, "content": json.loads(r["content"]) if r["content"] else None} for r in rows]


def reading_item(version, result, topic):
    questions = {q.rq_id: q.text for q in topic.questions}
    choices = []
    for fact in result.get("facts", []):
        rqs = [questions[r] for r in fact.get("rq_ids", []) if r in questions]
        if not rqs or not fact.get("statement"):
            continue
        for evidence in fact.get("evidence", []):
            if evidence.get("field") not in {"pdf", "abstract"} or not evidence.get("quote"):
                continue
            page = evidence.get("page_index")
            if evidence["field"] == "pdf" and (type(page) is not int or page < 0):
                continue
            choices.append(((bool(fact.get("decision_basis")), page is not None),
                            fact, rqs, evidence))
    if not choices:
        return None
    _, fact, rqs, evidence = max(choices, key=lambda choice: choice[0])
    recommendation = result.get("recommendation") or {}
    depth = recommendation.get("depth") or (result.get("reading") or {}).get("level")
    return {"version": version, "title": result["paper"]["title"], "questions": rqs,
            "reason": fact["statement"], "quote": evidence["quote"], "page_index": evidence.get("page_index"),
            "evidence_id": evidence.get("id"), "priority": result.get("priority"),
            "depth": depth, "abstract_only": bool(recommendation.get("abstract_only", depth != "fulltext"))}


def deliver(store, identifier, now):
    with store.transaction() as db:
        db.execute("BEGIN IMMEDIATE")
        plan = db.execute("SELECT * FROM meeting_briefs WHERE id=? AND due<=? AND delivered IS NULL",
                          (identifier, stamp(now))).fetchone()
        if not plan:
            return
        topic_id = plan["topic"]
        topic = store.revision(topic_id, plan["revision"])
        previous = db.execute("SELECT content FROM meeting_briefs WHERE topic=? AND delivered IS NOT NULL",
                              (topic_id,))
        used = {paper_key(p["version"]) for row in previous for p in json.loads(row["content"])["papers"]}
        # A later arXiv version can supersede a previously positive decision;
        # depth ranks above recency so a fulltext read is never displaced by a
        # later abstract-only pass.
        entries = []
        for version, result in store.verified_results(topic_id, topic, ended_by=plan["due"]):
            key = paper_key(version)
            if key in used or result.get("origin") == "seed":
                continue
            entries.append({"version": version, "result": result,
                            "level": reading_level(result), "rowid": 0})
        latest = pick_best(entries, key=lambda entry: paper_key(entry["version"]))
        papers = []
        for entry in sorted(latest.values(), key=best_rank, reverse=True):
            version, result = entry["version"], entry["result"]
            if result.get("decision") == "include":
                item = reading_item(version, result, topic)
                if item:
                    papers.append(item)
        papers.sort(key=lambda p: (p["priority"] != "high", p.get("abstract_only", False),
                                   p["page_index"] is None))
        selected = papers[:plan["max_papers"]]
        abstract = sum(1 for item in selected if item.get("abstract_only"))
        summary = f"本期推荐 {len(selected)} 篇。"
        if abstract:
            summary += f"其中 {abstract} 篇仅摘要级证据。"
        content = {"topic_name": topic.name, "papers": selected,
                   "summary": summary if selected else "本期没有新增推荐。"}
        db.execute("UPDATE meeting_briefs SET delivered=?,content=? WHERE id=?",
                   (stamp(now), dump(content), identifier))


def deliver_due(store, now):
    for row in store.rows("SELECT id FROM meeting_briefs WHERE delivered IS NULL AND due<=? ORDER BY due",
                          (stamp(now),)):
        try:
            deliver(store, row["id"], now)
        except Exception:
            logging.getLogger(__name__).exception("Meeting brief %s delivery failed", row["id"])
