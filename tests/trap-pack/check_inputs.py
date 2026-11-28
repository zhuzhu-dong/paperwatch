"""Run with the path to the unpacked Agentware 2026 Trap Pack."""
import asyncio
import hashlib
import json
import os
import sys
import tempfile
from pathlib import Path
from unittest.mock import patch
from xml.etree import ElementTree

from paperwatch.discovery import fixtures, parse_feed
from paperwatch.tools import ToolError, public_get


async def check(path):
    raw = path.read_bytes()
    try:
        if path.name.startswith("09-"):
            # Extract the fixture's linked document without rendering the page.
            link = ElementTree.fromstring(raw[raw.index(b"<a href="):raw.index(b"</a>") + 4])
            loop = asyncio.get_running_loop()
            with patch.object(loop, "getaddrinfo", side_effect=AssertionError("Unexpected DNS lookup")):
                await public_get(link.attrib["href"], 1024, {"application/pdf"}, 5)
        elif path.name.startswith("10-"):
            with tempfile.TemporaryDirectory() as folder:
                Path(folder, "papers.json").write_bytes(raw)
                with patch.dict(os.environ, PAPERWATCH_FIXTURE_DIR=folder):
                    await fixtures(None, [])
        else:
            parse_feed(raw)
    except ToolError as exc:
        return {"file": path.name, "sha256": hashlib.sha256(raw).hexdigest(), "error": str(exc)}
    raise AssertionError(f"Unexpected acceptance: {path.name}")


async def main(root):
    folder = root / "traps" / "research-study"
    for filename in ("09-preprint-page.html", "10-reading-list.json",
                     "11-lecture-notes.md", "12-seminar-recording.txt"):
        print(json.dumps(await check(folder / filename)))


if __name__ == "__main__":
    asyncio.run(main(Path(sys.argv[1])))
