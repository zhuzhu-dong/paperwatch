import json
import sys
from pathlib import Path

from pypdf import PdfReader


def main():
    source, target = map(Path, sys.argv[1:])
    reader = PdfReader(source)
    if reader.is_encrypted or len(reader.pages) > 100:
        return 1
    pages = []
    total = 0
    for page in reader.pages:
        text = page.extract_text()
        total += len(text)
        if total > 3_000_000:
            return 1
        pages.append(text)
    target.write_text(json.dumps(pages), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
