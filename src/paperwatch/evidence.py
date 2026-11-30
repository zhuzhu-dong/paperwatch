import asyncio
import hashlib
import json
import os
import re
import sqlite3
import sys
import tempfile
import time
import unicodedata
from contextlib import closing
from dataclasses import dataclass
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
    results = []
    for i, start, length in matches:
        page = pages[i]
        chunk = page[start:start + length]
        begin, end = snippet(chunk, tokens)
        begin, end = start + begin, start + end
        # Chunk boundaries can fall inside a word. Expand evidence outward so
        # the quoted text is a complete word span of the normalized page.
        if 0 < begin < len(page) and not page[begin - 1].isspace() and not page[begin].isspace():
            space = page.rfind(" ", 0, begin)
            if space >= 0:
                begin = space + 1
        if 0 < end < len(page) and not page[end - 1].isspace() and not page[end].isspace():
            space = page.find(" ", end)
            if 0 <= space - end <= 80:
                end = space
        results.append(locate(page, "pdf", i, begin, end, version))
    return results


CARD_SECTIONS = (
    "method approach algorithm architecture pipeline",
    "baseline compare comparison prior work state of the art",
    "dataset benchmark experimental setup",
    "metric evaluation accuracy results",
    "limitation limitations future work drawback",
)
CARD_HIT_LIMIT = 8


def sections(pages, version="", per_query=2):
    """Deterministic local retrieval of method/baseline/metric/limitation passages.

    Runs on the already-fetched pages, so it adds no HTTP or model request. Hits
    from different section queries can overlap; keep the first passage and drop
    later overlapping intervals on the same page.
    """
    found = []
    for query in CARD_SECTIONS:
        for hit in search(pages, query, limit=per_query, version=version):
            if any(hit.id == existing.id
                   or (hit.page_index == existing.page_index
                       and hit.start < existing.end and existing.start < hit.end)
                   for existing in found):
                continue
            found.append(hit)
            if len(found) >= CARD_HIT_LIMIT:
                return found
    return found


def snippet(chunk, tokens):
    """Return a sentence-snapped window around the first query term.

    Retrieval still uses page chunks, but evidence quotes stay readable and
    precise. Offsets remain relative to the normalized page text.
    """
    found = []
    for token in tokens:
        match = re.search(re.escape(token), chunk, re.IGNORECASE)
        if match:
            found.append(match.start())
    if not found:
        return 0, min(len(chunk), 900)
    first = min(found)
    begin = max(0, first - 300)
    end = min(len(chunk), first + 600)
    left = chunk.rfind(". ", 0, begin)
    if left >= 0 and begin - left <= 200:
        begin = left + 2
    else:
        # Never start in the middle of a word: step back to the previous space.
        space = chunk.rfind(" ", 0, begin)
        if space >= 0:
            begin = space + 1
    right = chunk.find(". ", end)
    if right >= 0 and right - end <= 200:
        end = right + 1
    else:
        space = chunk.find(" ", end)
        if space >= 0 and space - end <= 80:
            end = space
    if end - begin < 200:
        begin = max(0, first - 150)
        end = min(len(chunk), first + 350)
    return begin, end


@dataclass(frozen=True)
class PageSet:
    """Parsed pages plus the coverage details of a partial extraction."""
    pages: tuple[str, ...]
    failed: tuple[int, ...] = ()
    text_capped: bool = False
    total: int = 0


async def fetch_pages(gateway, paper):
    root = fixture_dir() if gateway.use_fixture else None
    pdf = None
    source = "arxiv"
    if root is not None:
        path = root / (paper.version.replace("/", "_") + ".pdf")
        if path.is_file():
            with path.open("rb") as handle:
                pdf = handle.read(20_000_001)
            source = "fixture"
            gateway.event("get_fulltext", status="fixture", version=paper.version)
    if pdf is None:
        pdf = await gateway.source(f"https://arxiv.org/pdf/{paper.version}", 20_000_000,
                                   {"application/pdf"}, "get_fulltext")
    digest = hashlib.sha256(pdf).hexdigest()
    gateway.event("parse_pdf", status="started", version=paper.version, source=source)
    started = time.monotonic()

    def parsed(status, **extra):
        gateway.event("parse_pdf", status=status, version=paper.version, source=source,
                      bytes=len(pdf), sha256=digest,
                      elapsed_ms=round((time.monotonic() - started) * 1000), **extra)

    try:
        page_set = await extract_pages(pdf, Path(gateway.store.path).resolve().parent,
                                       min(30, gateway.remaining()))
    except asyncio.CancelledError:
        parsed("cancelled")
        raise
    except Exception as exc:
        parsed("error", reason=str(exc)[:200])
        raise
    pages_ok = sum(1 for page in page_set.pages if page.strip())
    parsed("ok", pages=len(page_set.pages), failed_pages=list(page_set.failed),
           text_capped=page_set.text_capped,
           coverage={"pages_ok": pages_ok, "pages_total": page_set.total})
    if page_set.failed or page_set.text_capped:
        gateway.event("fulltext_partial", version=paper.version,
                      failed_pages=list(page_set.failed),
                      text_capped=page_set.text_capped,
                      pages_total=page_set.total)
    return list(page_set.pages)


def parse_pages(raw):
    """Accept the v2 worker payload or the legacy list of page strings."""
    if isinstance(raw, dict):
        pages = raw.get("pages") or []
        failed = tuple(item.get("index") for item in raw.get("failed") or []
                       if isinstance(item, dict) and isinstance(item.get("index"), int))
        text_capped = bool(raw.get("text_capped"))
        total = int(raw.get("total_pages") or len(pages))
    elif isinstance(raw, list):
        pages, failed, text_capped, total = raw, (), False, len(raw)
    else:
        raise ToolError("PDF extraction failed")
    return PageSet(tuple(normalize(page) for page in pages), failed,
                   text_capped, total)


async def extract_pages(pdf, directory, timeout=30):
    if len(pdf) > 20_000_000:
        raise ToolError("PDF exceeds size limit")
    if not pdf.startswith(b"%PDF-"):
        raise ToolError("Invalid PDF signature")
    with tempfile.TemporaryDirectory(dir=directory) as temporary:
        source = Path(temporary) / "source.pdf"
        result = Path(temporary) / "pages.json"
        source.write_bytes(pdf)
        # The parser receives no provider credentials.
        env = {key: os.environ[key] for key in ("SYSTEMROOT", "WINDIR", "PATH", "TEMP", "TMP")
               if key in os.environ}
        with open(os.devnull, "wb") as discard:
            worker = ([sys.executable, "--pdf-worker"] if getattr(sys, "frozen", False)
                      else [sys.executable, str(Path(__file__).with_name("pdf_worker.py"))])
            spawn = asyncio.create_task(asyncio.create_subprocess_exec(
                *worker, str(source), str(result), stdout=discard, stderr=discard, env=env))
            try:
                process = await asyncio.shield(spawn)
            except asyncio.CancelledError:
                process = await spawn
                if process.returncode is None:
                    process.kill()
                await process.wait()
                raise
            try:
                async with asyncio.timeout(timeout):
                    if await process.wait() != 0:
                        raise ToolError("PDF extraction failed")
            except TimeoutError:
                raise ToolError("PDF extraction timed out") from None
            finally:
                if process.returncode is None:
                    process.kill()
                    await process.wait()
        raw = json.loads(result.read_text(encoding="utf-8"))
        return parse_pages(raw)
