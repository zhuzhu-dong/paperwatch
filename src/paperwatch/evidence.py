import asyncio
import hashlib
import json
import os
import re
import sqlite3
import sys
import tempfile
import unicodedata
from contextlib import closing
from pathlib import Path

from .discovery import fixture_dir
from .domain import Evidence
from .tools import ToolError


def normalize(text):
    # Some PDF fonts emit UTF-16 surrogate code units instead of Unicode text.
    if re.search(r"[\ud800-\udfff]", text):
        text = text.encode("utf-16-le", errors="surrogatepass").decode("utf-16-le", errors="replace")
    text = unicodedata.normalize("NFC", text).translate(
        str.maketrans({"ﬀ": "ff", "ﬁ": "fi", "ﬂ": "fl", "ﬃ": "ffi", "ﬄ": "ffl", "\u00ad": ""}))
    return " ".join(text.split())


def locate(text, field, page=None, start=0, end=None, version=""):
    end = len(text) if end is None else end
    digest = hashlib.sha256(text.encode()).hexdigest()
    key = f"{version}:{field}:{page}:{start}:{end}:{digest}"
    return Evidence(id=hashlib.sha256(key.encode()).hexdigest()[:24], field=field,
                    page_index=page, start=start, end=end, quote=text[start:end],
                    source_hash=digest)


def search(pages, query, limit=5, version=""):
    tokens = list(dict.fromkeys(re.findall(r"[^\W_]+", query.casefold())))[:16]
    if not tokens:
        return []
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE VIRTUAL TABLE chunks USING fts5(text,page UNINDEXED,offset UNINDEXED)")
        positions = ((page_index, start) for page_index, page in enumerate(pages)
                     for start in range(0, len(page), 2160))
        db.executemany("INSERT INTO chunks VALUES (?,?,?)",
                       ((pages[i][start:start + 2400], i, start) for i, start in positions))
        expression = " OR ".join(f'"{token}"' for token in tokens)
        matches = db.execute("""
            SELECT page,offset,length(text) FROM chunks WHERE chunks MATCH ?
            ORDER BY bm25(chunks),rowid LIMIT ?
        """, (expression, limit)).fetchall()
    return [locate(pages[i], "pdf", i, start, start + length, version)
            for i, start, length in matches]


async def fetch_pages(gateway, paper):
    root = fixture_dir() if gateway.use_fixture else None
    pdf = None
    if root is not None:
        path = root / (paper.version.replace("/", "_") + ".pdf")
        if path.is_file():
            with path.open("rb") as handle:
                pdf = handle.read(20_000_001)
            gateway.event("get_fulltext", status="fixture", version=paper.version)
    if pdf is None:
        pdf = await gateway.source(f"https://arxiv.org/pdf/{paper.version}", 20_000_000,
                                   {"application/pdf"}, "get_fulltext")
    if len(pdf) > 20_000_000:
        raise ToolError("PDF exceeds size limit")
    if not pdf.startswith(b"%PDF-"):
        raise ToolError("Invalid PDF signature")
    with tempfile.TemporaryDirectory(dir=Path(gateway.store.path).resolve().parent) as temporary:
        source = Path(temporary) / "source.pdf"
        result = Path(temporary) / "pages.json"
        source.write_bytes(pdf)
        # The parser receives no provider credentials.
        env = {key: os.environ[key] for key in ("SYSTEMROOT", "WINDIR", "PATH", "TEMP", "TMP")
               if key in os.environ}
        gateway.event("parse_pdf", status="started", version=paper.version)
        with open(os.devnull, "wb") as discard:
            spawn = asyncio.create_task(asyncio.create_subprocess_exec(
                sys.executable, str(Path(__file__).with_name("pdf_worker.py")), str(source),
                str(result), stdout=discard, stderr=discard, env=env))
            try:
                process = await asyncio.shield(spawn)
            except asyncio.CancelledError:
                process = await spawn
                if process.returncode is None:
                    process.kill()
                await process.wait()
                raise
            try:
                async with asyncio.timeout(min(30, gateway.remaining())):
                    if await process.wait() != 0:
                        raise ToolError("PDF extraction failed")
            except TimeoutError:
                raise ToolError("PDF extraction timed out") from None
            finally:
                if process.returncode is None:
                    process.kill()
                    await process.wait()
        return [normalize(page) for page in json.loads(result.read_text(encoding="utf-8"))]
