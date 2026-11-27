import asyncio
import json
import os
from contextlib import asynccontextmanager
from decimal import Decimal
from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit

import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse, JSONResponse, PlainTextResponse
from pydantic import Field
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .application import Application, Busy, brief
from .domain import Schema, Short, Topic, Version
from .storage import Store, dump, new_id
from .tools import ToolError


class Trigger(Schema):
    mode: Literal["live", "fixture"]


class Revision(Schema):
    expected_revision: Short
    patch: Topic


class Retry(Schema):
    version_id: Version


class Draft(Schema):
    intent: Short
    budget: Decimal = Field(strict=False, gt=0, le=2, allow_inf_nan=False)


class Review(Schema):
    revision_id: Short
    version_id: Version
    action: Literal["confirm", "exclude", "note", "restore"]
    note: Short | None = None


def create_app(path=None):
    @asynccontextmanager
    async def lifespan(app):
        store = Store(path or os.getenv("PAPERWATCH_DB", "data/paperwatch.sqlite3"))
        app.state.service = Application(store)

        async def schedule():
            next_run = {}
            loop = asyncio.get_running_loop()
            while True:
                rows = store.rows("SELECT topic FROM revisions GROUP BY topic")
                for row in rows:
                    topic_id = row["topic"]
                    rev, topic = store.topic(topic_id)
                    if topic.interval_minutes is None:
                        continue
                    now = loop.time()
                    due = next_run.setdefault(rev, now + topic.interval_minutes * 60)
                    if due <= now:
                        next_run[rev] = now + topic.interval_minutes * 60
                        try:
                            app.state.service.start(topic_id, "live")
                        except (Busy, ToolError):
                            continue
                await asyncio.sleep(5)

        scheduler = asyncio.create_task(schedule())
        try:
            yield
        finally:
            scheduler.cancel()
            service = app.state.service
            tasks = list(service.tasks.values())
            for run in list(service.tasks):
                service.stop(run)
            await asyncio.gather(scheduler, *tasks, return_exceptions=True)

    app = FastAPI(title="PaperWatch", lifespan=lifespan)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "testserver"])

    @app.middleware("http")
    async def local_origin(request: Request, call_next):
        if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
            origin = request.headers.get("origin")
            if ((origin and urlsplit(origin).netloc != request.headers.get("host"))
                    or request.headers.get("sec-fetch-site") == "cross-site"
                    or request.headers.get("content-type", "").split(";")[0] != "application/json"):
                return JSONResponse({"detail": "Same-origin JSON required"}, status_code=403)
        result = await call_next(request)
        result.headers["X-Content-Type-Options"] = "nosniff"
        return result

    @app.exception_handler(ToolError)
    async def model_error(_request, exc):
        return JSONResponse({"detail": str(exc)}, status_code=503)

    @app.exception_handler(Busy)
    async def busy(_request, exc):
        return JSONResponse({"detail": str(exc)}, status_code=409)

    def service():
        return app.state.service

    def store():
        return service().store

    def get_topic(topic_id):
        try:
            return store().topic(topic_id)
        except KeyError:
            raise HTTPException(404, "Topic not found") from None

    def get_run(run_id):
        runs = store().rows("SELECT * FROM runs WHERE id=?", (run_id,))
        if not runs:
            raise HTTPException(404, "Run not found")
        return runs[0]

    @app.get("/", response_class=HTMLResponse)
    def home():
        return Path(__file__).with_name("index.html").read_text(encoding="utf-8")

    @app.get("/api/topics")
    def topics():
        return [{"topic_id": row["topic"], "revision_id": rev,
                 "config": topic.model_dump(mode="json")}
                for row in store().rows("SELECT topic FROM revisions GROUP BY topic")
                for rev, topic in [get_topic(row["topic"])]]

    @app.post("/api/topics/draft")
    async def draft(input: Draft):
        return await service().draft(input.intent, input.budget)

    @app.post("/api/topics", status_code=201)
    def create(input: Topic):
        return store().save_topic(input)

    @app.put("/api/topics/{topic_id}")
    def revise(topic_id: str, input: Revision):
        get_topic(topic_id)
        try:
            return store().save_topic(input.patch, topic_id, input.expected_revision)
        except ValueError:
            raise HTTPException(409, "Revision changed") from None

    @app.post("/api/topics/{topic_id}/runs", status_code=202)
    async def trigger(topic_id: str, input: Trigger):
        get_topic(topic_id)
        return {"run_id": service().start(topic_id, input.mode)}

    @app.post("/api/topics/{topic_id}/retry", status_code=202)
    async def retry(topic_id: str, input: Retry):
        get_topic(topic_id)
        known = store().rows("SELECT 1 FROM items i JOIN runs r ON r.id=i.run "
                             "WHERE r.topic=? AND i.version=?", (topic_id, input.version_id))
        if not known:
            raise HTTPException(404, "Paper has no run record for this topic")
        return {"run_id": service().start(topic_id, "retry", input.version_id)}

    @app.get("/api/topics/{topic_id}/runs")
    def runs(topic_id: str):
        get_topic(topic_id)
        return store().rows("SELECT id,status,mode,started,ended FROM runs "
                            "WHERE topic=? ORDER BY rowid DESC LIMIT 50", (topic_id,))

    @app.get("/api/runs/{run_id}")
    def status(run_id: str):
        row = get_run(run_id)
        row.pop("snapshot")
        row["counts"] = store().rows("SELECT status,COUNT(*) AS count FROM items "
                                    "WHERE run=? GROUP BY status", (run_id,))
        requests = store().rows("SELECT cost FROM requests WHERE run=?", (run_id,))
        row["cost"] = str(sum((Decimal(r["cost"]) for r in requests), Decimal(0)))
        phase = store().rows("SELECT stage FROM events WHERE run=? ORDER BY id DESC LIMIT 1",
                             (run_id,))
        row["phase"] = phase[0]["stage"] if phase else None
        return row

    @app.post("/api/runs/{run_id}/cancel")
    async def cancel(run_id: str):
        get_run(run_id)
        service().stop(run_id)
        return status(run_id)

    @app.get("/api/runs/{run_id}/events")
    def events(run_id: str, after: int = 0):
        get_run(run_id)
        rows = store().rows("SELECT * FROM events WHERE run=? AND id>? ORDER BY id LIMIT 100",
                            (run_id, after))
        return [{**row, "data": json.loads(row["data"])} for row in rows]

    @app.get("/api/runs/{run_id}/baseline")
    def baseline(run_id: str):
        return json.loads(get_run(run_id)["snapshot"] or "[]")

    @app.get("/api/runs/{run_id}/brief", response_class=PlainTextResponse)
    def report(run_id: str):
        if get_run(run_id)["status"] in {"running", "cancelled", "interrupted"}:
            raise HTTPException(409, "Brief unavailable")
        return brief(store(), run_id)

    @app.get("/api/evidence/{evidence_id}")
    def evidence(evidence_id: str):
        for row in store().rows("SELECT version,result FROM items WHERE status='verified'"):
            for fact in json.loads(row["result"])["facts"]:
                for value in fact["evidence"]:
                    if value["id"] == evidence_id:
                        page = value["page_index"]
                        url = (f"https://arxiv.org/pdf/{row['version']}#page={page+1}" if page is not None
                               else f"https://arxiv.org/abs/{row['version']}")
                        return {**value, "source_url": url}
        raise HTTPException(404, "Evidence not found")

    @app.get("/api/topics/{topic_id}/library")
    def library(topic_id: str, rq_id: str | None = None, offset: int = 0, limit: int = 20):
        revision, _ = get_topic(topic_id)
        data = []
        seen = set()
        for row in store().rows("SELECT i.version,i.result FROM items i JOIN runs r ON r.id=i.run "
                                "WHERE r.revision=? AND i.status='verified' ORDER BY i.rowid DESC",
                                (revision,)):
            if row["version"] not in seen:
                seen.add(row["version"])
                result = json.loads(row["result"])
                if not rq_id or any(r["id"] == rq_id and r["verdict"] == "supported"
                                    for r in result["relevance"]):
                    data.append(result)
        reviews = store().rows("SELECT data FROM reviews WHERE topic=? ORDER BY rowid DESC", (topic_id,))
        offset = max(offset, 0)
        return {"items": data[offset:offset + max(1, min(limit, 100))], "total": len(data),
                "reviews": [json.loads(r["data"]) for r in reviews]}

    @app.post("/api/topics/{topic_id}/reviews", status_code=201)
    def review(topic_id: str, input: Review):
        revision, _ = get_topic(topic_id)
        if revision != input.revision_id:
            raise HTTPException(409, "Revision changed")
        known = store().rows("SELECT 1 FROM items i JOIN runs r ON r.id=i.run "
                             "WHERE r.topic=? AND i.version=? AND i.status='verified'",
                             (topic_id, input.version_id))
        if not known:
            raise HTTPException(404, "Verified paper not found")
        identifier = new_id()
        store().execute("INSERT INTO reviews VALUES (?,?,?,?,?)",
                        (identifier, topic_id, input.version_id, input.action,
                         dump(input.model_dump())))
        return {"review_id": identifier}

    return app


def main():
    load_dotenv()
    uvicorn.run(create_app(), host="127.0.0.1", port=8000, workers=1)
