"""Localize authored messages before inserting operator text or source evidence."""
import json
from contextvars import ContextVar
from importlib.resources import files

language = ContextVar("paperwatch_language", default="zh-CN")
_ENGLISH = json.loads(files("paperwatch").joinpath("en.json").read_text(encoding="utf-8"))


def tr(message, *values):
    template = _ENGLISH.get(message, message) if language.get() == "en" else message
    return template.format(*values) if values else template


def workspace_language(store):
    rows = store.rows("SELECT language FROM workspace_language WHERE id=1")
    return rows[0]["language"] if rows else "zh-CN"


def set_workspace_language(store, value):
    store.execute("INSERT OR REPLACE INTO workspace_language(id, language) VALUES(1, ?)", (value,))
