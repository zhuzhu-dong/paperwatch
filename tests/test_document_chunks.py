import asyncio
import json
import sys
from pathlib import Path

import pytest

from paperwatch import pdf_worker
from paperwatch.documents import Analysis, analyze, merge_results, plan_chunks
from paperwatch.domain import Topic
from paperwatch.evidence import PageSet, parse_pages
from paperwatch.storage import Store, dump
from paperwatch.tools import Limit, ToolError


def topic():
    return Topic.model_validate_json(Path("fixtures/prm-topic.json").read_text(encoding="utf-8"))


def test_parse_pages_v2_and_legacy():
    page_set = parse_pages({"schema": "paperwatch-pdf-pages/1", "total_pages": 3,
                            "pages": ["a", "", "c"],
                            "failed": [{"index": 1, "reason": "ValueError"}],
                            "text_capped": False})
    assert isinstance(page_set, PageSet)
    assert page_set.pages == ("a", "", "c")
    assert page_set.failed == (1,)
    assert page_set.total == 3
    legacy = parse_pages(["a", "b"])
    assert legacy.pages == ("a", "b") and legacy.failed == ()


def test_pdf_worker_keeps_partial_pages(tmp_path, monkeypatch):
    class Good:
        def __init__(self, text):
            self.text = text

        def extract_text(self):
            return self.text

    class Bad:
        def extract_text(self):
            raise ValueError("broken page")

    class Reader:
        def __init__(self, _path):
            self.is_encrypted = False
            self.pages = [Good("first"), Bad(), Good("third")]

    source = tmp_path / "source.pdf"
    source.write_bytes(b"%PDF-1.4")
    target = tmp_path / "pages.json"
    monkeypatch.setattr(pdf_worker, "PdfReader", Reader)
    monkeypatch.setattr(sys, "argv", ["pdf_worker", str(source), str(target)])
    assert pdf_worker.main() == 0
    payload = json.loads(target.read_text(encoding="utf-8"))
    assert payload["pages"] == ["first", "", "third"]
    assert payload["failed"] == [{"index": 1, "reason": "ValueError"}]
    assert payload["total_pages"] == 3


def test_pdf_worker_caps_text_and_keeps_page_indexes(tmp_path, monkeypatch):
    class Good:
        def __init__(self, text):
            self.text = text

        def extract_text(self):
            return self.text

    class Reader:
        def __init__(self, _path):
            self.is_encrypted = False
            self.pages = [Good("aaa"), Good("bbb"), Good("ccc")]

    source = tmp_path / "source.pdf"
    source.write_bytes(b"%PDF-1.4")
    target = tmp_path / "pages.json"
    monkeypatch.setattr(pdf_worker, "PdfReader", Reader)
    monkeypatch.setattr(pdf_worker, "TEXT_LIMIT", 3)
    monkeypatch.setattr(sys, "argv", ["pdf_worker", str(source), str(target)])
    assert pdf_worker.main() == 0
    payload = json.loads(target.read_text(encoding="utf-8"))
    assert payload["text_capped"] is True
    assert payload["pages"] == ["aaa", "", ""]


def test_plan_chunks_by_page_and_line_fallback():
    counts = [2] * 8
    lines = [f"line {n}" for n in range(1, 17)]
    chunks = plan_chunks(lines, "pdf", {"line_counts": counts})
    assert len(chunks) == 2
    assert (chunks[0]["first"], chunks[0]["last"]) == (1, 8)
    assert chunks[0]["pages"] == (1, 4)
    assert (chunks[1]["first"], chunks[1]["last"]) == (9, 16)

    many = plan_chunks([f"l{n}" for n in range(1, 26)], "pdf",
                       {"line_counts": [1] * 25})
    assert len(many) == 6
    assert many[-1]["last"] == 24

    legacy = plan_chunks(["x" * 1000] * 30, "pdf", None)
    assert len(legacy) >= 2
    assert all(len(str(item)) for item in legacy)

    capped = plan_chunks(["x" * 1000] * 100, "pdf", None)
    assert len(capped) <= 6
    assert capped[-1]["last"] < 100

    html = plan_chunks(["a", "b"], "html", None)
    assert len(html) == 1 and html[0]["last"] == 2


def test_merge_results_caps_and_dedupes():
    first = {"summary": [{"text": "same", "start": 1, "end": 1, "rq_ids": [], "quote": "a"}],
             "observations": [{"text": f"o{i}", "start": 2, "end": 2, "rq_ids": [], "quote": "b"}
                              for i in range(6)],
             "questions": [], "conflicts": []}
    second = {"summary": [{"text": "same", "start": 1, "end": 1, "rq_ids": [], "quote": "a"}],
              "observations": [{"text": f"p{i}", "start": 3, "end": 3, "rq_ids": [], "quote": "c"}
                               for i in range(6)],
              "questions": [], "conflicts": []}
    merged = merge_results([first, second], [], [])
    assert len(merged["summary"]) == 1
    assert len(merged["observations"]) == 8
    assert "quote" in merged["observations"][0]


def _seed_document(tmp_path, content, line_counts):
    store = Store(tmp_path / "doc.sqlite")
    config = topic()
    ids = store.save_topic(config)
    store.execute("INSERT INTO documents VALUES('doc',?,?,?,?,?)",
                  (ids["topic_id"], "note.pdf", content, "digest", "now"))
    store.execute("INSERT INTO document_pages VALUES('doc',?,?,?,?,?)",
                  (dump(line_counts), len(line_counts), "[]", 0, "now"))
    store.execute("INSERT INTO runs(id,topic,revision,mode,status) "
                  "VALUES('run',?,?,'document_analysis','running')",
                  (ids["topic_id"], ids["revision_id"]))
    store.execute("INSERT INTO document_analyses(document,run,budget) VALUES('doc','run','0.05')")
    return store, config


def _answer(store, config, fail_call=None, limit_call=None):
    calls = {"n": 0}

    async def answer(self, stage, instruction, data, schema, reserve_followup=0):
        calls["n"] += 1
        if limit_call == calls["n"]:
            raise Limit("budget")
        if fail_call == calls["n"]:
            raise ToolError("chunk failed")
        first = data["line_range"]["start"]
        return Analysis(summary=[{"text": f"s{first}", "start": first, "end": first,
                                  "rq_ids": []}], observations=[], questions=[])

    return answer, calls


def test_analyze_chunks_and_reports_full_coverage(tmp_path, monkeypatch):
    store, config = _seed_document(tmp_path, "\n".join(f"l{n}" for n in range(1, 17)),
                                   [2] * 8)
    answer, calls = _answer(store, config)

    async def scenario():
        monkeypatch.setattr("paperwatch.documents.Gateway.ask", answer)
        await analyze(store, "run", config, "\n".join(f"l{n}" for n in range(1, 17)),
                      "pdf", {"line_counts": [2] * 8, "failed": [], "text_capped": False})

    asyncio.run(scenario())
    row = store.rows("SELECT result,error FROM document_analyses WHERE run='run'")[0]
    result = json.loads(row["result"])
    assert calls["n"] == 2
    assert result["coverage"]["pages_analyzed"] == [1, 2, 3, 4, 5, 6, 7, 8]
    assert result["coverage"]["failed_chunks"] == []
    assert store.rows("SELECT status FROM runs WHERE id='run'")[0]["status"] == "completed"


def test_analyze_keeps_partial_result_when_a_chunk_fails(tmp_path, monkeypatch):
    store, config = _seed_document(tmp_path, "\n".join(f"l{n}" for n in range(1, 9)),
                                   [1] * 8)
    answer, calls = _answer(store, config, fail_call=2)

    async def scenario():
        monkeypatch.setattr("paperwatch.documents.Gateway.ask", answer)
        await analyze(store, "run", config, "\n".join(f"l{n}" for n in range(1, 9)),
                      "pdf", {"line_counts": [1] * 8, "failed": [], "text_capped": False})

    asyncio.run(scenario())
    row = store.rows("SELECT result,error FROM document_analyses WHERE run='run'")[0]
    result = json.loads(row["result"])
    assert calls["n"] == 2
    assert result["coverage"]["chunks_ok"] == 1
    assert result["coverage"]["pages_analyzed"] == [1, 2, 3, 4]
    assert result["coverage"]["uncovered_pages"] == [5, 6, 7, 8]
    assert result["scope"]
    assert store.rows("SELECT status FROM runs WHERE id='run'")[0]["status"] == "partial"


def test_analyze_stops_at_budget_and_marks_uncovered(tmp_path, monkeypatch):
    store, config = _seed_document(tmp_path, "\n".join(f"l{n}" for n in range(1, 9)),
                                   [1] * 8)
    answer, calls = _answer(store, config, limit_call=2)

    async def scenario():
        monkeypatch.setattr("paperwatch.documents.Gateway.ask", answer)
        await analyze(store, "run", config, "\n".join(f"l{n}" for n in range(1, 9)),
                      "pdf", {"line_counts": [1] * 8, "failed": [], "text_capped": False})

    asyncio.run(scenario())
    result = json.loads(store.rows(
        "SELECT result FROM document_analyses WHERE run='run'")[0]["result"])
    assert calls["n"] == 2
    assert len(result["coverage"]["failed_chunks"]) == 1
    assert result["coverage"]["uncovered_pages"] == [5, 6, 7, 8]
