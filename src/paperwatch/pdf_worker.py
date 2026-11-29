import json
import sys
from pathlib import Path

from pypdf import PdfReader

PAGE_SCHEMA = "paperwatch-pdf-pages/1"
TEXT_LIMIT = 3_000_000
PAGE_LIMIT = 100


def main():
    source, target = map(Path, sys.argv[1:])
    reader = PdfReader(source)
    if reader.is_encrypted or len(reader.pages) > PAGE_LIMIT:
        return 1
    pages, failed = [], []
    total_chars = 0
    text_capped = False
    for index, page in enumerate(reader.pages):
        text = ""
        try:
            text = page.extract_text() or ""
        except Exception as exc:  # one unreadable page must not lose the rest
            failed.append({"index": index, "reason": type(exc).__name__})
        if text_capped:
            text = ""
        elif total_chars + len(text) > TEXT_LIMIT:
            text = text[:max(0, TEXT_LIMIT - total_chars)]
            total_chars = TEXT_LIMIT
            text_capped = True
        else:
            total_chars += len(text)
        pages.append(text)
    if not pages:
        return 1
    payload = {
        "schema": PAGE_SCHEMA,
        "total_pages": len(pages),
        "pages": pages,
        "failed": failed,
        "text_capped": text_capped,
        "chars": total_chars,
    }
    target.write_text(json.dumps(payload), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
