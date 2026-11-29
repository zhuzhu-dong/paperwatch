"""Local workspace owner and revocable browser sessions."""
import hashlib
import hmac
import secrets
import time

from fastapi import HTTPException
from pydantic import Field

from .i18n import tr
from .domain import Schema


class Credentials(Schema):
    email: str = Field(min_length=3, max_length=254, pattern=r"^[^\s@]+@[^\s@]+$")
    password: str = Field(min_length=6, max_length=256)


class Profile(Schema):
    nickname: str = Field(default="", max_length=60)
    affiliation: str = Field(default="", max_length=120)
    interests: str = Field(default="", max_length=300)


class PasswordChange(Schema):
    current_password: str = Field(min_length=6, max_length=256)
    new_password: str = Field(min_length=6, max_length=256)


class DeleteAccount(Schema):
    password: str = Field(min_length=6, max_length=256)


def initialize(store):
    with store.transaction() as db:
        db.execute("CREATE TABLE IF NOT EXISTS workspace_owner(id INTEGER PRIMARY KEY CHECK(id=1),email TEXT,salt BLOB,verifier BLOB)")
        db.execute("CREATE TABLE IF NOT EXISTS owner_profile(id INTEGER PRIMARY KEY REFERENCES workspace_owner(id) ON DELETE CASCADE, nickname TEXT, affiliation TEXT, interests TEXT)")
        db.execute("CREATE TABLE IF NOT EXISTS browser_sessions(digest TEXT PRIMARY KEY,expires INTEGER)")


def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()


def signed_in(store, token):
    return bool(token and store.rows("SELECT 1 FROM browser_sessions WHERE digest=? AND expires>?", (digest(token), time.time())))


def password_hash(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=2**15, r=8, p=1, maxmem=64<<20)


def authenticate(store, credentials, register):
    email = credentials.email.strip().casefold()
    with store.transaction() as db:
        db.execute("BEGIN IMMEDIATE")
        owner = db.execute("SELECT * FROM workspace_owner").fetchone()
        if register and owner:
            raise HTTPException(409, tr("工作区已有账号，请登录"))
        salt = owner["salt"] if owner else secrets.token_bytes(16)
        verifier = password_hash(credentials.password, salt)
        if register:
            db.execute("INSERT INTO workspace_owner VALUES(1,?,?,?)", (email, salt, verifier))
        elif not owner or not hmac.compare_digest(verifier, owner["verifier"]) or email != owner["email"]:
            raise HTTPException(401, tr("邮箱或密码不正确"))
        token = secrets.token_urlsafe(32)
        db.execute("DELETE FROM browser_sessions WHERE expires<=?", (time.time(),))
        db.execute("INSERT INTO browser_sessions VALUES(?,?)", (digest(token), time.time()+86400))
        return token

def manage_profile(store, token, *, update=None, deletion=None):
    with store.transaction() as db:
        if update is not None or deletion is not None:
            db.execute("BEGIN IMMEDIATE")
        owner = db.execute("SELECT o.*,p.nickname,p.affiliation,p.interests FROM workspace_owner o "
                           "LEFT JOIN owner_profile p ON p.id=o.id WHERE EXISTS "
                           "(SELECT 1 FROM browser_sessions WHERE digest=? AND expires>?)",
                           (digest(token), time.time())).fetchone()
        if not owner:
            raise HTTPException(401, tr("请先登录"))
        if deletion is not None:
            verifier = password_hash(deletion.password, owner["salt"])
            if not hmac.compare_digest(verifier, owner["verifier"]):
                raise HTTPException(403, tr("密码不正确"))
            if db.execute("SELECT 1 FROM runs WHERE status IN ('running','draft')").fetchone():
                raise HTTPException(409, tr("请先结束当前任务再注销账号"))
            # All research records belong to the sole local workspace owner.
            tables = ("document_analyses", "documents", "stage_checkpoint", "corrections", "notes",
                      "tasks", "open_questions", "research_state", "run_query_yield", "run_plan",
                      "backlog", "cycles", "run_matrix", "item_reading", "item_meta", "schedule",
                      "reviews", "scans", "items", "requests", "events", "runs", "revisions",
                      "browser_sessions", "owner_profile", "workspace_language", "workspace_owner")
            for table in tables:
                db.execute(f"DELETE FROM {table}")
            return {"ok": True}
        fields = {key: owner[key] or "" for key in Profile.model_fields}
        if update is not None:
            fields = {key: value.strip() for key, value in update.model_dump().items()}
            db.execute("INSERT OR REPLACE INTO owner_profile VALUES(1,:nickname,:affiliation,:interests)", fields)
        return {"email": owner["email"], **fields}

def change_password(store, token, data):
    session = digest(token)
    with store.transaction() as db:
        db.execute("BEGIN IMMEDIATE")
        owner = db.execute("SELECT salt,verifier FROM workspace_owner WHERE EXISTS "
                           "(SELECT 1 FROM browser_sessions WHERE digest=? AND expires>?)",
                           (session, time.time())).fetchone()
        if not owner:
            raise HTTPException(401, tr("请先登录"))
        if not hmac.compare_digest(password_hash(data.current_password, owner["salt"]), owner["verifier"]):
            raise HTTPException(403, tr("当前密码不正确"))
        salt = secrets.token_bytes(16)
        db.execute("UPDATE workspace_owner SET salt=?,verifier=? WHERE id=1",
                   (salt, password_hash(data.new_password, salt)))
        db.execute("DELETE FROM browser_sessions WHERE digest<>?", (session,))
