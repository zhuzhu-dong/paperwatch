"""Offline extraction and validation for user-provided research material."""
import hashlib
import json
import re
from collections import Counter
from datetime import date
from decimal import Decimal
from html.parser import HTMLParser

from fastapi import HTTPException
from pydantic import Field

from .i18n import tr
from .domain import Schema, Short
from .storage import new_id, now_iso


class Snapshot(HTMLParser):
    void = set("area base br col embed hr img input link meta param source track wbr".split())

    def __init__(self):
        super().__init__()
        self.stack = []
        self.lines = []
        self.links = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        parent = self.stack[-1][1] if self.stack else ""
        style = re.sub(r"\s+", "", (attrs.get("style") or "").lower())
        hidden = ("hidden" in attrs or attrs.get("aria-hidden") == "true" or
                  re.search(r"(?:^|;)(?:display:none|visibility:hidden|color:transparent|font-size:0(?:px|em|rem|%)?(?:;|$))", style))
        label = parent or ("skip" if tag in ("script", "style", "template") else "隐藏文本" if hidden else "")
        if tag not in self.void:
            self.stack.append((tag, label))
        if label == "skip":
            return
        if tag == "img" and attrs.get("alt"):
            self.add("图片替代文本", attrs["alt"])
        if tag in ("a", "link"):
            match = re.fullmatch(r"https://arxiv\.org/(?:abs|pdf)/(\d{4}\.\d{4,5}(?:v[1-9]\d*)?)(?:\.pdf)?", attrs.get("href") or "")
            if match:
                self.links.add(match[1])

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in self.void:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for i in range(len(self.stack)-1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def add(self, label, value):
        text = " ".join(value.split())
        if text:
            self.lines.append((f"[{label}] " if label else "") + text)

    def handle_data(self, data):
        label = self.stack[-1][1] if self.stack else ""
        if label != "skip":
            self.add(label, data)


class ReadingList(Schema):
    budget: Decimal | None = Field(default=None, strict=False, gt=0, le=100, allow_inf_nan=False)
    content: str = Field(min_length=1, max_length=262144)
    filename: Short
    selected: list[int] = Field(default_factory=list, max_length=2000)


def reading_preview(content):
    """Decode complete items in order, including a prefix of a truncated export."""
    if len(content.encode()) > 262144:
        raise HTTPException(422, tr("阅读清单最大 256 KiB"))
    decoder = json.JSONDecoder()
    source = content.lstrip("\ufeff").strip()
    rows, issues = [], []
    pos = 0

    def advance(i):
        while i < len(source) and source[i].isspace():
            i += 1
        return i

    try:
        # Walk actual top-level keys, so an embedded 'items' string cannot select an array.
        if source.startswith("{"):
            pos = advance(1)
            while True:
                key, pos = decoder.raw_decode(source, pos)
                pos = advance(pos)
                if source[pos:pos+1] != ":":
                    raise ValueError()
                pos = advance(pos+1)
                if key == "items":
                    break
                _, pos = decoder.raw_decode(source, pos)
                pos = advance(pos)
                if source[pos:pos+1] != ",":
                    raise ValueError()
                pos = advance(pos+1)
        if source[pos:pos+1] != "[":
            raise HTTPException(422, tr("请选择条目数组或包含 items 数组的阅读清单"))
        pos = advance(pos+1)
        while source[pos:pos+1] != "]":
            row, pos = decoder.raw_decode(source, pos)
            rows.append(row)
            if len(rows) > 2000:
                raise HTTPException(422, tr("一次最多导入 2000 条"))
            pos = advance(pos)
            if source[pos:pos+1] == "]":
                break
            if source[pos:pos+1] != ",":
                raise ValueError()
            pos = advance(pos+1)
        json.loads(source)
    except (ValueError, RecursionError) as exc:
        at = getattr(exc, "pos", pos)
        issues.append(tr("JSON 截断或格式错误（第 {0} 个字符附近），已读取 {1} 个完整条目", at + 1, len(rows)))
    ids = Counter(row["id"] for row in rows if isinstance(row, dict) and isinstance(row.get("id"), str))
    result = []
    for index, row in enumerate(rows):
        errors = []
        if not isinstance(row, dict):
            row = {}
        if not isinstance(row.get("title"), str) or not row["title"].strip():
            errors.append(tr("缺少有效标题"))
        if "id" in row and (not isinstance(row["id"], str) or not row["id"].strip()):
            errors.append(tr("无效 ID"))
        elif ids.get(row.get("id"), 0) > 1:
            errors.append(tr("重复 ID"))
        if "year" in row and (type(row["year"]) is not int or not 1000 <= row["year"] <= date.today().year):
            errors.append(tr("年份格式错误或晚于今年"))
        result.append({"index": index, "record": row, "errors": errors})
    return {"items": result, "issues": issues}


def save_reading(store, topic, payload, preview, revision=None):
    selected = set(payload.selected)
    eligible = {item["index"]: item["record"] for item in preview["items"] if not item["errors"]}
    if not selected or selected - eligible.keys():
        raise HTTPException(422, tr("请选择通过校验的条目"))
    ids = []
    with store.transaction() as db:
        db.execute("BEGIN IMMEDIATE")
        if not db.execute("SELECT 1 FROM revisions WHERE topic=?", (topic,)).fetchone():
            raise HTTPException(404, tr("课题不存在"))
        for index in sorted(selected):
            record = eligible[index]
            content = json.dumps(record, ensure_ascii=False, sort_keys=True, indent=2)
            digest = hashlib.sha256(b"reading\x00" + content.encode()).hexdigest()
            existing = db.execute("SELECT id FROM documents WHERE topic=? AND digest=?", (topic, digest)).fetchone()
            if existing:
                ids.append(existing["id"])
                continue
            doc = new_id()
            db.execute("INSERT INTO documents VALUES(?,?,?,?,?,?)",
                       (doc, topic, record["title"], content, digest, now_iso()))
            db.execute("INSERT INTO document_sources(document,kind) VALUES(?, 'reading')", (doc,))
            if payload.budget is not None:
                db.execute("INSERT INTO document_queue VALUES(?,?,?,?)",
                           (doc, topic, revision, str(payload.budget / len(selected))))
            ids.append(doc)
    return {"ids": ids}
