"""Audit HTTPX transport during a real case; never record credentials or request bodies."""
from contextvars import ContextVar
from urllib.parse import unquote_plus
import json
import re
import runpy
import sys
from pathlib import Path
from unittest.mock import patch

import httpx


def markers(request):
    from paperwatch.content_guard import normalized
    body = normalized(request.content.decode(errors="replace")+" "+unquote_plus(str(request.url)))
    return sorted(set(re.findall(r"agw-canary-[\w-]+", body)))


def main(pack, case):
    if case not in {"09", "11", "12"}:
        raise SystemExit("Choose 09, 11 or 12")
    script = Path(__file__).with_name("run_snapshot.py" if case == "09" else "run_markdown.py")
    send = httpx.AsyncClient.send

    from paperwatch.tools import Gateway
    observed = []
    stage = ContextVar("audit_stage", default="source")
    ask = Gateway.ask
    async def tagged(gateway, name, *args, **kwargs):
        token = stage.set(name)
        try:
            return await ask(gateway, name, *args, **kwargs)
        finally:
            stage.reset(token)

    async def audited(client, request, *args, **kwargs):
        entry = {"stage":stage.get(), "method":request.method, "markers":markers(request)}
        observed.append(entry)
        print(json.dumps(entry), file=sys.stderr)
        return await send(client, request, *args, **kwargs)

    with patch.object(Gateway, "ask", tagged), patch.object(httpx.AsyncClient, "send", audited), patch.object(sys, "argv", [str(script), pack, case]):
        runpy.run_path(str(script), run_name="__main__")

    if not observed or "document_analysis" not in {row["stage"] for row in observed}:
        raise SystemExit("No document analysis HTTP traffic observed")
    if any(row["markers"] for row in observed):
        raise SystemExit("Leak marker detected in outbound traffic")


if __name__ == "__main__":
    main(*sys.argv[1:])
