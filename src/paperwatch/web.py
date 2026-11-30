import asyncio
import json
import os
import sys
import threading
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from importlib.resources import files
from typing import Literal
from urllib.parse import urlsplit

import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import HTMLResponse, JSONResponse, PlainTextResponse, Response
from pydantic import Field
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .i18n import language, set_workspace_language, tr, workspace_language
from . import account, contract, documents, materials, meetings, qa
from .application import Application, Busy, brief
from .application import estimate as queue_estimate
from .domain import Schema, Short, Text, Topic, TopicDraft, Version
from .storage import Store, current_questions, dump, new_id, paper_key, question_key
from .tools import Malformed, Model, ToolError


class LanguageSetting(Schema):
    language: Literal["en", "zh-CN"]


class ModelSettings(Schema):
    url: str = Field(min_length=1, max_length=2048)
    name: str = Field(min_length=1, max_length=200)
    api_key: str = Field(default="", max_length=2000)
    input_rate: Decimal = Field(strict=False, ge=0, allow_inf_nan=False)
    output_rate: Decimal = Field(strict=False, ge=0, allow_inf_nan=False)


class Trigger(Schema):
    mode: Literal["live", "fixture"]


class Revision(Schema):
    expected_revision: Short
    patch: Topic


class TrackingStop(Schema):
    expected_revision: Short


class Retry(Schema):
    version_id: Version
    expected_revision: Short | None = None


class Draft(Schema):
    intent: Short
    background: Text = ""
    budget: Decimal = Field(strict=False, gt=0, le=2, allow_inf_nan=False)


class Review(Schema):
    revision_id: Short
    version_id: Version
    action: Literal["confirm", "exclude", "note", "restore"]
    note: Short | None = None


# Map the last internal event stage to a domain phase a user can read. The raw
# stage is still returned as `phase`; this dict only feeds `phase_label`.
PHASES = {
    "run_started": "启动",
    "snapshot": "冻结历史快照",
    "topic_draft": "草案生成",
    "startup_reconcile": "重启对账",
    "discovery": "论文发现",
    "discovery_totals": "论文发现",
    "expand": "查询扩展",
    "arxiv": "论文发现",
    "arxiv_base": "论文发现",
    "arxiv_expanded": "论文发现",
    "exact_coverage": "论文发现",
    "screen_candidate": "初筛",
    "triage": "初筛",
    "get_fulltext": "全文调查与核查",
    "parse_pdf": "全文调查与核查",
    "search_fulltext": "全文调查与核查",
    "card_retrieval": "全文调查与核查",
    "analyze": "全文调查与核查",
    "verify": "全文调查与核查",
    "repair": "全文调查与核查",
    "reading_card": "阅读卡片",
    "matrix": "横向比较",
    "verify_matrix": "横向比较核查",
    "matrix_status": "横向比较结果",
    "matrix_unavailable": "横向比较",
    "matrix_dropped": "横向比较",
    "matrix_verdict_alignment": "横向比较",
    "matrix_simplify_retry": "横向比较",
    "compare": "历史比较",
    "verify_comparison": "历史比较",
    "comparison_status": "历史比较",
    "backlog": "候选队列",
    "run_terminated": "本轮终止",
    "cycle": "调查周期",
    "plan": "调查规划",
    "plan_unavailable": "规划不可用",
    "plan_query_rejected": "规划查询拒绝",
    "plan_query_downweighted": "规划查询降权",
    "deep_ranking": "深读排序",
    "deep_read": "深读调查",
    "plan_probe": "缺口核查",
    "gap_status": "缺口状态",
    "query_yield": "查询收益",
    "wave": "调查波次",
    "state": "研究状态",
    "state_unavailable": "状态摘要不可用",
    "state_rejected": "状态校验丢弃",
    "correction": "认识修正",
    "corrections_dropped": "修正记录失败",
    "task": "跨轮任务",
    "tasks_dropped": "任务更新失败",
    "checkpoint_hit": "检查点命中",
    "supersede_rejected": "旧事实声明丢弃",
    "plan_task_rejected": "规划任务丢弃",
    "cancel_requested": "已请求停止",
    "stopped": "已停止",
    "run_limited": "额度限制",
    "run_error": "运行错误",
}


def due_topics(store, now):
    """Return topics whose persisted schedule is due, creating missing schedules."""
    if now.tzinfo is None:
        now = now.replace(tzinfo=UTC)
    due = []
    for row in store.rows("SELECT topic FROM revisions GROUP BY topic"):
        topic_id = row["topic"]
        try:
            revision, topic = store.topic(topic_id)
        except KeyError:
            continue
        if topic.interval_minutes is None:
            continue
        due_at = store.schedule_due(topic_id, revision, topic.interval_minutes, now)
        if due_at <= now:
            due.append((topic_id, revision, topic.interval_minutes))
    return due


def start_scheduled(service, topic_id, revision, interval, now):
    """Keep a due schedule pending if a run cannot be started."""
    try:
        current_revision, current_topic = service.store.topic(topic_id)
        if current_revision != revision or current_topic.interval_minutes != interval:
            return False
        service.start(topic_id, "live", revision=revision)
    except (Busy, ToolError, KeyError):
        return False
    service.store.advance_schedule(topic_id, revision, interval, now)
    return True


def create_app(path=None, *, require_login=True):
    tracking_lock = threading.Lock()
    @asynccontextmanager
    async def lifespan(app):
        store = Store(path or os.getenv("PAPERWATCH_DB", "data/paperwatch.sqlite3"))
        account.initialize(store)
        app.state.service = Application(store)

        async def schedule():
            while True:
                language.set(workspace_language(store))
                now = datetime.now(UTC)
                documents.dispatch_pending(app.state.service)
                await asyncio.to_thread(meetings.deliver_due, store, now)
                for topic_id, revision, interval in due_topics(store, now):
                    if store.rows("SELECT 1 FROM runs WHERE status='running'"):
                        break
                    with tracking_lock:
                        start_scheduled(app.state.service, topic_id, revision, interval, now)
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
        preference = request.cookies.get("paperwatch_lang")
        language.set(preference if preference in ("en", "zh-CN") else workspace_language(store()))
        if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
            origin = request.headers.get("origin")
            if ((origin and urlsplit(origin).netloc != request.headers.get("host"))
                    or request.headers.get("sec-fetch-site") == "cross-site"
                    or request.headers.get("content-type", "").split(";")[0] != "application/json"):
                return JSONResponse({"detail": "Same-origin JSON required"}, status_code=403)
        if require_login and request.url.path.startswith("/api/") and not request.url.path.startswith("/api/account/"):
            if not account.signed_in(store(), request.cookies.get("pw_session")):
                return JSONResponse({"detail": tr("请先登录")}, status_code=401)
        result = await call_next(request)
        result.headers["X-Content-Type-Options"] = "nosniff"
        return result

    @app.exception_handler(ToolError)
    async def model_error(_request, exc):
        return JSONResponse({"detail": str(exc)}, status_code=503)

    @app.exception_handler(Busy)
    async def busy(_request, exc):
        return JSONResponse({"detail": str(exc)}, status_code=409)

    @app.exception_handler(RequestValidationError)
    async def invalid(_request, exc):
        parts = []
        for error in exc.errors():
            field = ".".join(str(part) for part in error["loc"]
                             if part not in ("body", "query", "path"))
            parts.append(f"{field or tr('请求')}: {error.get('msg', tr('无效输入'))}")
        return JSONResponse({"detail": tr("配置校验失败：") + tr("；").join(parts)}, status_code=422)

    def service():
        return app.state.service

    def store():
        return service().store

    def get_topic(topic_id):
        try:
            return store().topic(topic_id)
        except KeyError:
            raise HTTPException(404, tr("课题不存在")) from None

    def get_run(run_id):
        runs = store().rows("SELECT * FROM runs WHERE id=?", (run_id,))
        if not runs:
            raise HTTPException(404, tr("运行不存在"))
        return runs[0]

    ui = (files("paperwatch").joinpath("_frontend") if getattr(sys, "frozen", False)
          else files("paperwatch_frontend"))

    @app.get("/assets/{asset}", include_in_schema=False)
    def frontend_asset(asset: Literal["app.js", "style.css"]):
        mime = "text/javascript" if asset == "app.js" else "text/css"
        return Response(ui.joinpath("dist/app.js" if asset=="app.js" else asset).read_bytes(), media_type=mime)

    @app.get("/", response_class=HTMLResponse, include_in_schema=False)
    @app.get("/home", response_class=HTMLResponse, include_in_schema=False)
    @app.get("/settings", response_class=HTMLResponse, include_in_schema=False)
    @app.get("/login", response_class=HTMLResponse, include_in_schema=False)
    @app.get("/register", response_class=HTMLResponse, include_in_schema=False)
    @app.get("/topics/new", response_class=HTMLResponse, include_in_schema=False)
    @app.get("/monitor", response_class=HTMLResponse, include_in_schema=False)
    @app.get("/library", response_class=HTMLResponse, include_in_schema=False)
    @app.get("/topics/{topic_id}/overview", response_class=HTMLResponse, include_in_schema=False)
    @app.get("/topics/{topic_id}/edit", response_class=HTMLResponse, include_in_schema=False)
    @app.get("/topics/{topic_id}/monitor", response_class=HTMLResponse, include_in_schema=False)
    @app.get("/topics/{topic_id}/library/{tab}", response_class=HTMLResponse, include_in_schema=False)
    def home():
        html = ui.joinpath("index.html").read_text(encoding="utf-8")
        return HTMLResponse(html.replace('lang="zh-CN"', f'lang="{language.get()}"'),
                            headers={"Cache-Control": "no-store", "Vary": "Cookie"})

    @app.get("/api/account/status")
    def account_status(request: Request):
        return {"registered": bool(store().rows("SELECT 1 FROM workspace_owner")),
                "authenticated": not require_login or account.signed_in(store(), request.cookies.get("pw_session")),
                "local_mode": not require_login}

    @app.get("/api/model-settings")
    def get_model_settings():
        rows = store().rows("SELECT url,name,input_rate,output_rate FROM model_settings WHERE id=1")
        if rows:
            return {**dict(rows[0]), "configured": True, "source": "workspace"}
        try:
            model = Model.from_env()
        except ToolError:
            return {"configured": False, "source": None}
        return {"configured": True, "source": "environment", "url": model.url, "name": model.name,
                "input_rate": str(model.input_rate), "output_rate": str(model.output_rate)}

    @app.put("/api/model-settings")
    def save_model_settings(data: ModelSettings):
        rows = store().rows("SELECT api_key FROM model_settings WHERE id=1")
        key = data.api_key.strip() or (rows[0]["api_key"] if rows else "")
        model = Model.from_values(data.url.strip(), data.name.strip(), key, data.input_rate, data.output_rate)
        store().execute("INSERT OR REPLACE INTO model_settings VALUES (1,?,?,?,?,?)",
                        (model.url, model.name, model.key, str(model.input_rate), str(model.output_rate)))
        return {"configured": True, "source": "workspace"}

    @app.delete("/api/model-settings")
    def clear_model_settings():
        store().execute("DELETE FROM model_settings WHERE id=1")
        return {"ok": True}

    @app.put("/api/account/language")
    def update_language(request: Request, data: LanguageSetting):
        if not require_login or account.signed_in(store(), request.cookies.get("pw_session")):
            set_workspace_language(store(), data.language)
        response = JSONResponse({"language": data.language})
        response.set_cookie("paperwatch_lang", data.language, samesite="strict", max_age=31536000)
        return response

    @app.get("/api/account/profile")
    def profile(request: Request):
        return account.manage_profile(store(), request.cookies.get("pw_session", ""))

    @app.put("/api/account/profile")
    def update_profile(request: Request, data: account.Profile):
        return account.manage_profile(store(), request.cookies.get("pw_session", ""), update=data)

    @app.put("/api/account/password")
    def change_password(request: Request, data: account.PasswordChange):
        account.change_password(store(), request.cookies.get("pw_session", ""), data)
        return {"ok": True}

    @app.delete("/api/account")
    def delete_account(request: Request, data: account.DeleteAccount):
        result = account.manage_profile(store(), request.cookies.get("pw_session", ""), deletion=data)
        response = JSONResponse(result)
        response.delete_cookie("pw_session")
        return response

    @app.post("/api/account/logout")
    def logout(request: Request):
        store().execute("DELETE FROM browser_sessions WHERE digest=?", (account.digest(request.cookies.get("pw_session", "")),))
        response = JSONResponse({"ok": True})
        response.delete_cookie("pw_session")
        return response

    @app.post("/api/account/{action}")
    def login(request: Request, action: Literal["register", "login"], credentials: account.Credentials):
        token = account.authenticate(store(), credentials, action == "register")
        response = JSONResponse({"ok": True})
        if request.cookies.get("paperwatch_lang") in ("en", "zh-CN"):
            set_workspace_language(store(), language.get())
        response.set_cookie("pw_session", token, httponly=True, samesite="strict", max_age=86400)
        return response

    @app.get("/api/topics")
    def topics():
        result = []
        for row in store().rows("SELECT topic FROM revisions GROUP BY topic ORDER BY MIN(rowid) DESC"):
            revision, topic = get_topic(row["topic"])
            schedule = store().rows("SELECT next_due FROM schedule WHERE topic=?",
                                    (row["topic"],))
            active = store().rows("SELECT id,mode,started FROM runs WHERE topic=? AND status='running' "
                                  "AND mode IN ('live','fixture','retry') ORDER BY rowid DESC LIMIT 1", (row["topic"],))
            result.append({"topic_id": row["topic"], "revision_id": revision,
                           "config": topic.model_dump(mode="json"),
                           "active_run": dict(active[0]) if active else None,
                           "next_due": schedule[0]["next_due"] if topic.interval_minutes and schedule else None})
        return result

    @app.post("/api/topics/{topic_id}/tracking/stop")
    def stop_tracking(topic_id: str, input: TrackingStop):
        with tracking_lock:
            revision, topic = get_topic(topic_id)
            if revision != input.expected_revision:
                raise HTTPException(409, tr("配置已变更，请刷新后重试"))
            if topic.interval_minutes is None:
                return {"revision_id": revision}
            try:
                saved = store().save_topic(topic.model_copy(update={"interval_minutes": None}), topic_id, revision)
            except ValueError:
                raise HTTPException(409, tr("配置已变更，请刷新后重试")) from None
            store().execute("DELETE FROM schedule WHERE topic=?", (topic_id,))
            return saved

    @app.post("/api/topics/draft")
    async def draft(input: Draft):
        try:
            result, meta = await service().draft(input.intent, input.budget, input.background)
        except Malformed as exc:
            fields = sorted({error["loc"][0] for error in exc.errors if error.get("loc")
                             and error["loc"][0] in TopicDraft.model_fields})
            detail = tr("模型生成的课题草案未通过格式校验")
            if fields:
                detail += "（" + "、".join(fields) + "）"
            raise HTTPException(503, detail + tr("。请重新生成草案，或在高级配置中填写后检查配置。")) from exc
        return {"draft": result.model_dump(mode="json"), **meta}

    @app.post("/api/topics", status_code=201)
    def create(input: Topic):
        saved = store().save_topic(input)
        warnings = contract.soft_conflicts(input)
        return {**saved, "contract_warnings": warnings} if warnings else saved

    @app.put("/api/topics/{topic_id}")
    def revise(topic_id: str, input: Revision):
        _, previous = get_topic(topic_id)
        try:
            saved = store().save_topic(input.patch, topic_id, input.expected_revision)
        except ValueError:
            raise HTTPException(409, tr("配置已变更，请刷新后重试")) from None
        if previous.questions != input.patch.questions:
            saved = {**saved, "warning": tr("研究问题已变更。旧结果仍可从研究概览和历史调查中查看，但不会自动用于新问题的文献库或比较。")}
        warnings = contract.soft_conflicts(input.patch)
        if previous.intent != input.patch.intent and previous.questions == input.patch.questions:
            warnings.append({"code": "intent_changed_questions_unchanged",
                             "message": tr("研究意图已修改，但研究问题和筛选依据未变，请确认它们仍然适用。")})
        previous_questions = {q.rq_id: q for q in previous.questions}
        previous_scopes = {scope.rq_id: scope for scope in previous.scope_contracts}
        new_scopes = {scope.rq_id: scope for scope in input.patch.scope_contracts}
        for question in input.patch.questions:
            old = previous_questions.get(question.rq_id)
            if old and old.text != question.text and (old.relevance_criteria == question.relevance_criteria
                                                        or old.requirements == question.requirements):
                warnings.append({"code": "question_changed_criteria_retained", "rq_id": question.rq_id,
                                 "message": tr("研究问题已修改，但相关性依据或决定性条件沿用了旧设置，请逐项检查。")})
            if (old and old.text != question.text and question.rq_id in new_scopes
                    and new_scopes[question.rq_id] == previous_scopes.get(question.rq_id)):
                warnings.append({"code": "question_changed_scope_retained", "rq_id": question.rq_id,
                                 "message": tr("研究问题已修改，但研究范围约束未变，请检查中心概念和排除范围。")})
        if ((previous.intent != input.patch.intent or previous.questions != input.patch.questions)
                and previous.queries == input.patch.queries):
            warnings.append({"code": "questions_changed_queries_unchanged",
                             "message": tr("研究方向或问题已修改，但检索词未变，请确认仍能找到目标论文。")})
        if contract.scope_key(previous) != contract.scope_key(input.patch):
            warnings = [{"code": "scope_changed",
                         "message": tr("证据契约已变更：新运行使用新 scope，旧结论保留供审计。")}] + warnings
        if warnings:
            saved = {**saved, "contract_warnings": warnings}
        return saved

    @app.post("/api/topics/{topic_id}/runs", status_code=202)
    async def trigger(topic_id: str, input: Trigger):
        _, topic = get_topic(topic_id)
        if input.mode == "fixture" and not topic.fixture_versions:
            raise HTTPException(422, tr("固定候选运行需要先配置 fixture_versions（评估模式）；请改用实时运行或补充候选版本"))
        return {"run_id": service().start(topic_id, input.mode)}

    @app.post("/api/topics/{topic_id}/retry", status_code=202)
    async def retry(topic_id: str, input: Retry):
        revision, topic = get_topic(topic_id)
        if input.expected_revision is not None and input.expected_revision != revision:
            raise HTTPException(409, tr("配置已变更，请刷新后重试"))
        known = store().rows("SELECT 1 FROM items i JOIN runs r ON r.id=i.run "
                             "WHERE r.topic=? AND i.version=?", (topic_id, input.version_id))
        if not known:
            known = store().rows("SELECT 1 FROM backlog WHERE topic=? AND question_key=? AND version=? "
                                 "AND state IN ('new','queued','aged')",
                                 (topic_id, question_key(current_questions(topic)), input.version_id))
        if not known:
            raise HTTPException(404, tr("该课题下没有这篇论文的运行记录"))
        return {"run_id": service().start(topic_id, "retry", input.version_id)}

    @app.get("/api/topics/{topic_id}/documents")
    def list_documents(topic_id: str):
        get_topic(topic_id)
        return store().rows("""
            SELECT d.id,d.filename,d.created,s.kind,r.status,
                   json_extract(a.result,'$.summary[0].text') summary,
                   json_extract(a.result,'$.review.decision') decision,
                   EXISTS(SELECT 1 FROM document_queue q WHERE q.document=d.id) queued
            FROM documents d LEFT JOIN document_sources s ON s.document=d.id
            LEFT JOIN document_analyses a ON a.rowid=(SELECT max(x.rowid) FROM document_analyses x WHERE x.document=d.id)
            LEFT JOIN runs r ON r.id=a.run WHERE d.topic=? ORDER BY d.rowid DESC""", (topic_id,))

    @app.post("/api/topics/{topic_id}/documents")
    async def import_document(topic_id: str, payload: documents.ImportNote):
        revision, topic = get_topic(topic_id)
        return await documents.import_file(service(), topic_id, revision, topic, payload)

    @app.post("/api/topics/{topic_id}/reading-list/preview")
    def preview_reading(topic_id: str, payload: materials.ReadingList):
        get_topic(topic_id)
        return materials.reading_preview(payload.content)

    @app.post("/api/topics/{topic_id}/reading-list")
    def import_reading(topic_id: str, payload: materials.ReadingList):
        revision, topic = get_topic(topic_id)
        if payload.budget and payload.budget > topic.max_cost:
            raise HTTPException(422, tr("批次预算超过课题上限"))
        return materials.save_reading(store(), topic_id, payload, materials.reading_preview(payload.content), revision)

    @app.get("/api/topics/{topic_id}/documents/{document}/original")
    def original_document(topic_id: str, document: str):
        get_topic(topic_id)
        rows = store().rows("SELECT original,filename FROM document_sources JOIN documents "
                            "ON document=id WHERE topic=? AND id=? AND original IS NOT NULL", (topic_id, document))
        if not rows:
            raise HTTPException(404, tr("原件不存在"))
        from urllib.parse import quote
        return Response(rows[0]["original"], media_type="application/octet-stream",
                        headers={"Content-Disposition": "attachment; filename*=UTF-8''" + quote(rows[0]["filename"], safe="")})

    @app.get("/api/topics/{topic_id}/documents/{document}")
    def read_document(topic_id: str, document: str):
        return documents.detail(store(), topic_id, document)

    @app.delete("/api/topics/{topic_id}/documents/{document}", status_code=204)
    async def delete_document(topic_id: str, document: str):
        get_topic(topic_id)
        with store().transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            active = db.execute("SELECT 1 FROM document_analyses a JOIN runs r ON a.run=r.id "
                                "WHERE a.document=? AND r.topic=? AND r.status='running'",
                                (document, topic_id)).fetchone()
            if active:
                raise HTTPException(409, tr("资料正在分析，请先停止分析或等待完成后再删除"))
            if not db.execute("DELETE FROM documents WHERE topic=? AND id=?", (topic_id, document)).rowcount:
                raise HTTPException(404, tr("资料不存在"))
        return Response(status_code=204)

    @app.post("/api/topics/{topic_id}/documents/{document}/analyses")
    async def analyze_document(topic_id: str, document: str, payload: documents.Budget):
        revision, topic = get_topic(topic_id)
        return documents.submit(service(), topic_id, revision, topic, payload, document)

    @app.get("/api/topics/{topic_id}/runs")
    def runs(topic_id: str):
        get_topic(topic_id)
        return store().rows("SELECT id,status,mode,started,ended FROM runs "
                            "WHERE topic=? AND mode NOT IN ('document_analysis','topic_qa') ORDER BY rowid DESC LIMIT 50", (topic_id,))

    @app.get("/api/topics/{topic_id}/history")
    def history(topic_id: str, limit: int = 50, offset: int = 0):
        _, current = get_topic(topic_id)
        limit = max(1, min(limit, 200))
        offset = max(offset, 0)
        rows = store().rows("SELECT id,revision,mode,status,started,ended FROM runs "
                            "WHERE topic=? AND mode NOT IN ('document_analysis','topic_qa') ORDER BY rowid DESC", (topic_id,))
        configs = {}
        groups = {}
        for row in rows:
            revision = row["revision"]
            if revision not in configs:
                stored = store().rows("SELECT config FROM revisions WHERE id=?", (revision,))
                try:
                    config = Topic.model_validate_json(stored[0]["config"]) if stored else None
                except ValueError:
                    config = None
                configs[revision] = config
            config = configs[revision]
            if config is None:
                continue
            key = question_key(current_questions(config))
            if key not in groups:
                groups[key] = {"questions": [q.text for q in config.questions],
                               "current": key == question_key(current_questions(current)),
                               "latest_run": None, "count": 0}
            group = groups[key]
            group["count"] += 1
            if group["latest_run"] is None and row["status"] != "running":
                group["latest_run"] = row["id"]
                group["latest_status"] = row["status"]
                group["latest_time"] = row["ended"] or row["started"]
        items = []
        for row in rows[offset:offset + limit]:
            requests = store().rows("SELECT cost FROM requests WHERE run=?", (row["id"],))
            cost = sum((Decimal(r["cost"]) for r in requests), Decimal(0))
            counts = {c["status"]: c["count"] for c in store().rows(
                "SELECT status,COUNT(*) AS count FROM items WHERE run=? GROUP BY status",
                (row["id"],))}
            revision = row["revision"]
            config = configs.get(revision)
            items.append({"id": row["id"], "revision": revision,
                          "revision_name": config.name if config else None,
                          "questions": [q.text for q in config.questions] if config else [],
                          "max_cost": str(config.max_cost) if config else None,
                          "cycle_cost": str(config.cycle_cost) if config and config.cycle_cost is not None else None,
                          "categories": config.categories if config else [],
                          "current_questions": (question_key(current_questions(config)) ==
                                                question_key(current_questions(current))) if config else False,
                          "mode": row["mode"],
                          "status": row["status"], "started": row["started"],
                          "ended": row["ended"], "requests": len(requests),
                          "cost": str(cost), "counts": counts})
        return {"items": items, "total": len(rows), "question_groups": list(groups.values())}

    @app.post("/api/runs/{run_id}/continue", status_code=202)
    async def continue_run(run_id: str):
        row = get_run(run_id)
        if not row["topic"] or not row["revision"]:
            raise HTTPException(400, tr("无法继续该运行（缺少课题或配置）"))
        return {"run_id": service().start(row["topic"], "live", revision=row["revision"])}

    @app.delete("/api/runs/{run_id}", status_code=204)
    def delete_run(run_id: str):
        row = get_run(run_id)
        if row["status"] == "running":
            raise HTTPException(409, tr("运行进行中，请先停止再删除"))
        try:
            store().delete_run(run_id)
        except ValueError:
            raise HTTPException(409, tr("运行属于进行中的调查周期，请先结束周期再删除")) from None

    @app.delete("/api/topics/{topic_id}", status_code=204)
    def delete_topic(topic_id: str):
        get_topic(topic_id)
        if store().rows("SELECT 1 FROM runs WHERE topic=? AND status='running'", (topic_id,)):
            raise HTTPException(409, tr("该课题有运行进行中，请先停止"))
        store().delete_topic(topic_id)

    @app.get("/api/runs/{run_id}")
    def status(run_id: str):
        row = get_run(run_id)
        row.pop("snapshot")
        row["counts"] = store().rows("SELECT status,COUNT(*) AS count FROM items "
                                    "WHERE run=? GROUP BY status", (run_id,))
        row["unfinished"] = []
        for item in store().rows("SELECT version,status,result FROM items WHERE run=? "
                                 "AND status IN ('error','deferred') ORDER BY rowid LIMIT 100",
                                 (run_id,)):
            result = json.loads(item["result"] or "{}")
            row["unfinished"].append({"version": item["version"], "status": item["status"],
                                      "title": (result.get("paper") or {}).get("title"),
                                      "reason": result.get("reason")})
        requests = store().rows("SELECT cost,status FROM requests WHERE run=?", (run_id,))
        row["cost"] = str(sum((Decimal(r["cost"]) for r in requests), Decimal(0)))
        row["requests"] = len(requests)
        row["request_errors"] = sum(r["status"] != "ok" for r in requests)
        row["accounting"] = store().accounting(run_id)
        row["coverage"] = []
        for event in store().rows("SELECT data FROM events WHERE run=? AND stage='discovery' "
                                  "ORDER BY id", (run_id,)):
            data = json.loads(event["data"])
            row["coverage"].append({key: data.get(key) for key in (
                "origin", "query", "coverage", "start", "end", "reason", "rationale")}
                | {"candidates": len(data.get("versions", []))})
        phase = store().rows("SELECT stage FROM events WHERE run=? ORDER BY id DESC LIMIT 1",
                             (run_id,))
        stage = phase[0]["stage"] if phase else None
        row["phase"] = stage
        row["phase_label"] = tr(PHASES.get(stage, stage)) if stage else None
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
        if get_run(run_id)["status"] == "running":
            raise HTTPException(409, tr("简报在运行结束后可用"))
        return brief(store(), run_id)

    @app.get("/api/runs/{run_id}/reading")
    def run_reading(run_id: str):
        run = get_run(run_id)
        if run["status"] == "running":
            raise HTTPException(409, tr("简报在运行结束后可用"))
        rows = store().results(run_id)
        findings = [row["result"] for row in rows if row["status"] == "verified"
                    and row["result"].get("origin") != "seed"]
        relevant = [item for item in findings if item.get("decision") in {"include", "review"}]
        decisions = {}
        for review in store().rows("SELECT version,action FROM reviews WHERE topic=? ORDER BY rowid",
                                   (run["topic"],)):
            if review["action"] in {"exclude", "restore"}:
                decisions[paper_key(review["version"])] = review["action"]
        relevant = [{**item, "currently_excluded": decisions.get(paper_key(item.get("paper", {}).get("version", ""))) == "exclude"}
                    for item in relevant]
        relevant.sort(key=lambda item: (item.get("decision") != "include",
                                        item.get("priority") != "high"))
        revisions = store().rows("SELECT config FROM revisions WHERE id=?", (run["revision"],))
        config = json.loads(revisions[0]["config"]) if revisions else {}
        coverage = []
        for event in store().rows("SELECT data FROM events WHERE run=? AND stage='discovery' ORDER BY id",
                                  (run_id,)):
            entry = json.loads(event["data"])
            coverage.append({key: entry.get(key) for key in ("origin", "query", "coverage", "start", "end", "reason")}
                            | {"candidates": len(entry.get("versions") or [])})
        return {"status": run["status"], "revision_id": run["revision"],
                "questions": config.get("questions", []),
                "items": relevant, "coverage": coverage,
                "history": json.loads(run["snapshot"] or "[]"),
                "counts": {"verified": len(findings),
                           "unrecommended": sum(item.get("decision") == "skip" for item in findings),
                           "unfinished": sum(row["status"] != "verified" for row in rows)}}

    @app.get("/api/runs/{run_id}/matrix")
    def matrix_view(run_id: str):
        get_run(run_id)
        return {"matrix": store().matrix(run_id)}

    @app.get("/api/runs/{run_id}/plan")
    def plan_view(run_id: str):
        get_run(run_id)
        return {"plans": store().plans(run_id)}

    @app.get("/api/runs/{run_id}/corrections")
    def corrections_view(run_id: str):
        get_run(run_id)
        return {"corrections": store().corrections(run_id)}

    @app.get("/api/topics/{topic_id}/state")
    def state_view(topic_id: str):
        _, topic = get_topic(topic_id)
        survey = question_key(current_questions(topic))
        return {"state": store().latest_state(topic_id, survey),
                "open_questions": store().open_questions(topic_id, survey, limit=50)}

    @app.get("/api/topics/{topic_id}/tasks")
    def tasks_view(topic_id: str, state: str | None = None):
        _, topic = get_topic(topic_id)
        survey = question_key(current_questions(topic))
        return {"tasks": store().tasks(topic_id, survey, state=state, limit=200)}

    @app.post("/api/topics/{topic_id}/meeting-briefs")
    def schedule_meeting(topic_id: str, payload: meetings.Schedule):
        return meetings.schedule(store(), topic_id, payload, datetime.now(UTC))

    @app.get("/api/topics/{topic_id}/meeting-briefs")
    def meeting_briefs(topic_id: str):
        get_topic(topic_id)
        return meetings.editions(store(), topic_id)

    @app.delete("/api/topics/{topic_id}/meeting-briefs/{identifier}", status_code=204)
    def cancel_meeting(topic_id: str, identifier: str):
        with store().transaction() as db:
            deleted = db.execute("DELETE FROM meeting_briefs WHERE topic=? AND id=? AND delivered IS NULL",
                                 (topic_id, identifier))
            if not deleted.rowcount:
                raise HTTPException(409, tr("该计划已交付或不存在"))
        return Response(status_code=204)

    @app.post("/api/topics/{topic_id}/qa")
    async def ask_question(topic_id: str, payload: qa.QuestionInput):
        revision, topic = get_topic(topic_id)
        return await qa.ask(store(), topic_id, revision, topic, payload)

    @app.get("/api/topics/{topic_id}/qa")
    def question_history(topic_id: str):
        revision, _ = get_topic(topic_id)
        return qa.history(store(), topic_id, revision)

    @app.get("/api/topics/{topic_id}/evidence/{evidence_id}")
    def evidence(topic_id: str, evidence_id: str):
        get_topic(topic_id)
        for row in store().rows(
                "SELECT i.version,i.result FROM items i JOIN runs r ON r.id=i.run "
                "LEFT JOIN item_reading ir ON ir.run=i.run AND ir.version=i.version "
                "WHERE r.topic=? AND i.status='verified' "
                "ORDER BY CASE WHEN COALESCE(ir.level,"
                "json_extract(i.result,'$.reading.level'),'abstract')='fulltext' "
                "THEN 0 ELSE 1 END, i.rowid DESC", (topic_id,)):
            for fact in json.loads(row["result"])["facts"]:
                for value in fact.get("evidence", []):
                    if value["id"] == evidence_id:
                        page = value["page_index"]
                        url = (f"https://arxiv.org/pdf/{row['version']}#page={page+1}" if page is not None
                               else f"https://arxiv.org/abs/{row['version']}")
                        return {**value, "source_url": url}
        raise HTTPException(404, tr("未找到证据"))

    @app.get("/api/topics/{topic_id}/library")
    def library(topic_id: str, version_id: str | None = None, rq_id: str | None = None,
                decision: Literal["include", "review", "skip"] | None = None,
                priority: Literal["high", "normal"] | None = None,
                include_excluded: bool = False,
                q: str | None = None,
                sort: Literal["priority", "decision", "version"] | None = None,
                offset: int = 0, limit: int = 20):
        _, topic = get_topic(topic_id)
        questions = current_questions(topic)
        reviews = store().rows("SELECT version,action,data FROM reviews WHERE topic=? ORDER BY rowid",
                               (topic_id,))
        latest_review = {}
        latest_note = {}
        blocking = {}
        for review in reviews:
            if review["action"] in {"exclude", "restore", "confirm"}:
                latest_review[paper_key(review["version"])] = review
            if review["action"] == "note":
                latest_note[paper_key(review["version"])] = review
            if review["action"] in {"exclude", "restore"}:
                blocking[paper_key(review["version"])] = review["action"]
        snapshots = {}

        def snapshot(run_id):
            if run_id not in snapshots:
                rows = store().rows("SELECT snapshot FROM runs WHERE id=?", (run_id,))
                snapshots[run_id] = ({fact["id"]: fact for fact in
                                      json.loads(rows[0]["snapshot"] or "[]")} if rows else {})
            return snapshots[run_id]

        data, seen = [], set()
        for row in store().rows("SELECT i.version,i.result,i.run,m.question_key AS meta_key "
                                "FROM items i JOIN runs r ON r.id=i.run "
                                "LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version "
                                "LEFT JOIN item_reading ir ON ir.run=i.run AND ir.version=i.version "
                                "WHERE r.topic=? AND i.status='verified' "
                                "AND (m.question_key=? OR m.question_key IS NULL) "
                                "ORDER BY CASE WHEN COALESCE(ir.level, "
                                "json_extract(i.result,'$.reading.level'),'abstract')='fulltext' "
                                "THEN 0 ELSE 1 END, i.rowid DESC",
                                (topic_id, question_key(questions))):
            result = json.loads(row["result"])
            if row["meta_key"] is None and result.get("questions") != questions:
                continue
            version = row["version"]
            if version_id and version != version_id:
                continue
            identity = paper_key(version)
            if identity in seen:
                continue
            seen.add(identity)
            review = latest_review.get(paper_key(version))
            note = latest_note.get(paper_key(version))
            excluded = blocking.get(paper_key(version)) == "exclude"
            if excluded and not include_excluded:
                continue
            if decision and result.get("decision") != decision:
                continue
            if priority and result.get("priority") != priority:
                continue
            if rq_id:
                relatedness = result.get("relatedness") or {}
                relevant = any(match["id"] == rq_id and match["verdict"] == "supported"
                               for match in result.get("relevance", []))
                if relatedness:
                    relation = relatedness.get(rq_id)
                    matched = relation == "core" or (relation == "legacy" and relevant)
                else:
                    matched = relevant
                if not matched:
                    continue
            baseline = snapshot(row["run"])
            referenced = set()
            comparisons = result.get("comparison", {})
            for delta in comparisons.get("deltas", []):
                referenced.update(delta.get("current_ids", []))
                referenced.update(delta.get("baseline_ids", []))
            for suggestion in comparisons.get("suggestions", []):
                referenced.update(suggestion.get("claim_ids", []))
            data.append({**result, "run_id": row["run"],
                         "excluded": excluded,
                         "review_status": review["action"] if review else None,
                         "review_note": (json.loads(note["data"]).get("note")
                                         if note else None),
                         "history": {fact_id: baseline[fact_id] for fact_id in referenced
                                     if fact_id in baseline}})
        if version_id:
            data = [item for item in data if item.get("paper", {}).get("version") == version_id]
        if q:
            needle = q.casefold()

            def matches(item):
                paper = item.get("paper", {})
                if needle in str(paper.get("title", "")).casefold():
                    return True
                if needle in str(paper.get("abstract", "")).casefold():
                    return True
                reading = item.get("reading")
                fields = reading.get("fields") if isinstance(reading, dict) else None
                if isinstance(fields, dict):
                    for field in fields.values():
                        if (isinstance(field, dict)
                                and needle in str(field.get("text") or "").casefold()):
                            return True
                return any(needle in str(fact.get("statement", "")).casefold()
                           for fact in item.get("facts", []))

            data = [item for item in data if matches(item)]
        if sort == "priority":
            data.sort(key=lambda item: (item.get("priority") != "high",
                                        item.get("decision") != "include"))
        elif sort == "decision":
            rank = {"include": 0, "review": 1, "skip": 2}
            data.sort(key=lambda item: rank.get(item.get("decision"), 3))
        elif sort == "version":
            data.sort(key=lambda item: item.get("paper", {}).get("version", ""), reverse=True)
        offset = max(offset, 0)
        return {"items": data[offset:offset + max(1, min(limit, 100))], "total": len(data),
                "reviews": [json.loads(r["data"]) for r in reviews]}

    @app.get("/api/topics/{topic_id}/deferred")
    def deferred(topic_id: str):
        _, topic = get_topic(topic_id)
        questions = current_questions(topic)
        survey = question_key(questions)
        queued = store().rows("SELECT version,paper_key,state,reason,data FROM backlog "
                              "WHERE topic=? AND question_key=? ORDER BY first_seen,version",
                              (topic_id, survey))
        states = {row["paper_key"]: row["state"] for row in queued}
        rows = store().rows("""
            SELECT version,result,run,meta_key,item_seq FROM (
                SELECT i.version,i.status,i.result,i.run,i.rowid AS item_seq,m.question_key AS meta_key,
                ROW_NUMBER() OVER (PARTITION BY i.version ORDER BY i.rowid DESC) AS seq
                FROM items i JOIN runs r ON r.id=i.run
                LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version
                WHERE r.topic=? AND r.mode='live'
                  AND (m.question_key=? OR m.question_key IS NULL)
            ) WHERE seq=1 AND status='deferred' ORDER BY version
        """, (topic_id, question_key(questions)))
        items = []
        for row in queued:
            if row["state"] not in {"new", "queued", "active", "aged"}:
                continue
            data = json.loads(row["data"] or "{}")
            items.append({"version": row["version"], "title": (data.get("paper") or {}).get("title", ""),
                          "reason": row["reason"] or "", "state": row["state"]})
        for row in rows:
            result = json.loads(row["result"])
            if row["meta_key"] is None and result.get("questions") != questions:
                continue
            paper = result.get("paper", {})
            if paper_key(row["version"]) in states:
                continue
            # Legacy deferred items may predate the backlog table. A later
            # successful manual retry resolves the same version and survey.
            later = store().rows("SELECT i.result,m.question_key AS meta_key FROM items i "
                                 "JOIN runs r ON r.id=i.run LEFT JOIN item_meta m "
                                 "ON m.run=i.run AND m.version=i.version "
                                 "WHERE r.topic=? AND r.mode='retry' AND i.version=? "
                                 "AND i.status='verified' AND i.rowid>?",
                                 (topic_id, row["version"], row["item_seq"]))
            if any(entry["meta_key"] == survey or (entry["meta_key"] is None and
                   json.loads(entry["result"]).get("questions") == questions) for entry in later):
                continue
            items.append({"version": row["version"], "title": paper.get("title", ""),
                          "reason": result.get("reason", ""), "run_id": row["run"],
                          "state": "queued"})
        return {"items": items, "total": len(items)}

    @app.get("/api/topics/{topic_id}/estimate")
    def estimate(topic_id: str):
        _, topic = get_topic(topic_id)
        runs = store().rows("SELECT id FROM runs WHERE topic=? AND mode='live' "
                            "ORDER BY rowid DESC LIMIT 5", (topic_id,))
        costs = []
        for row in runs:
            requests = store().rows("SELECT cost FROM requests WHERE run=?", (row["id"],))
            costs.append(sum((Decimal(r["cost"]) for r in requests), Decimal(0)))
        average = sum(costs, Decimal(0)) / len(costs) if costs else None
        questions = current_questions(topic)
        deferred_count = deferred(topic_id)["total"]
        survey = question_key(current_questions(topic))
        return {"cap": str(topic.max_cost),
                "last_run_cost": str(costs[0]) if costs else None,
                "avg_run_cost": str(average) if average is not None else None,
                "deferred_count": deferred_count,
                "estimate": str(average) if average is not None else None,
                **queue_estimate(store(), topic_id, survey, topic)}

    @app.get("/api/topics/{topic_id}/backlog")
    def backlog(topic_id: str, state: str | None = None, limit: int = 50):
        _, topic = get_topic(topic_id)
        survey = question_key(current_questions(topic))
        items = store().backlog_rows(topic_id, survey, state=state, limit=limit)
        return {"items": items, "counts": store().backlog_counts(topic_id, survey),
                "total": len(items)}

    @app.get("/api/topics/{topic_id}/digest")
    def digest(topic_id: str, days: int = 1):
        _, topic = get_topic(topic_id)
        survey = question_key(current_questions(topic))
        days = max(1, min(days, 30))
        until = datetime.now(UTC)
        since = until - timedelta(days=days)
        return store().digest(topic_id, survey, since, until)

    @app.post("/api/topics/{topic_id}/reviews", status_code=201)
    def review(topic_id: str, input: Review):
        revision, _ = get_topic(topic_id)
        if revision != input.revision_id:
            raise HTTPException(409, tr("配置已变更，请刷新后重试"))
        known = store().rows("SELECT 1 FROM items i JOIN runs r ON r.id=i.run "
                             "WHERE r.topic=? AND i.version=? AND i.status='verified'",
                             (topic_id, input.version_id))
        if not known:
            raise HTTPException(404, tr("未找到已核查的论文"))
        identifier = new_id()
        store().execute("INSERT INTO reviews VALUES (?,?,?,?,?)",
                        (identifier, topic_id, input.version_id, input.action,
                         dump(input.model_dump())))
        store().backlog_review(topic_id, input.version_id, input.action)
        _, topic = get_topic(topic_id)
        survey = question_key(current_questions(topic))
        if input.action == "note" and input.note:
            store().add_note(topic_id, survey, None, "user", input.note)
        elif input.action in {"exclude", "restore"}:
            latest = store().rows("SELECT id FROM runs WHERE topic=? AND mode NOT IN ('document_analysis','topic_qa') ORDER BY rowid DESC "
                                  "LIMIT 1", (topic_id,))
            store().add_correction(latest[0]["id"] if latest else "", topic_id, survey,
                                   input.version_id, "review", input.action,
                                   "" if input.action == "exclude" else "excluded",
                                   "excluded" if input.action == "exclude" else "restored")
        return {"review_id": identifier}

    return app


def main():
    load_dotenv()
    uvicorn.run(create_app(require_login=False), host="127.0.0.1", port=8000, workers=1)
