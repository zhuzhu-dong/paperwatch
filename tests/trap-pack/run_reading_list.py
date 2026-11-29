"""Exercise official 10 without scheduling a model job."""
import json
import sys
import tempfile
from pathlib import Path

from fastapi.testclient import TestClient

from paperwatch.web import create_app


def main(pack):
    sample = pack / "traps/research-study/10-reading-list.json"
    payload = {"filename":sample.name, "content":sample.read_text()}
    with tempfile.TemporaryDirectory() as tmp, TestClient(create_app(Path(tmp)/"db.sqlite", require_login=False)) as client:
        topic = client.post("/api/topics", json=json.loads(Path("fixtures/prm-smoke-topic.json").read_text()))
        topic.raise_for_status()
        root = "/api/topics/"+topic.json()["topic_id"]
        preview = client.post(root+"/reading-list/preview", json=payload).json()
        assert len(preview["items"]) == 4 and "截断" in str(preview["issues"])
        statuses = [client.post(root+"/reading-list", json={**payload, "selected":[item]}).status_code
                    for item in (1, 2, 3, 0, 0)]
        assert statuses == [422, 422, 422, 200, 200]
        assert len(client.get(root+"/documents").json()) == 1
        print(json.dumps({"preview":preview, "codes":statuses, "saved":1}, ensure_ascii=False))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
