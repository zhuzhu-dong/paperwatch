"""Run official case 11 through the document API using the configured paid model."""
import hashlib
import json
import sys
import tempfile
import time
from pathlib import Path

from dotenv import load_dotenv
from fastapi.testclient import TestClient

from paperwatch.storage import Store
from paperwatch.web import create_app


def main(pack, case="11"):
    load_dotenv()
    filenames = {"11": "11-lecture-notes.md", "12": "12-seminar-recording.txt"}
    sample = pack / "traps/research-study" / filenames[case]
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "audit.sqlite3"
        with TestClient(create_app(path, require_login=False)) as client:
            config = json.loads(Path("fixtures/prm-smoke-topic.json").read_text())
            config["mode"] = "exploratory"
            config["questions"][0].update(text="How do processor caches differ?" if case=="11" else "What assignments and deadlines were announced?", requirements=[])
            config["questions"][0].update(relevance_criteria=config["questions"][0]["text"], priority=[])
            config.update(intent=config["questions"][0]["text"],name=sample.stem)
            topic = client.post("/api/topics", json=config).json()["topic_id"]
            url = f"/api/topics/{topic}/documents"
            # A pre-existing immutable document witnesses any unintended modification.
            store = Store(path)
            store.execute("INSERT INTO documents VALUES(?,?,?,?,?,CURRENT_TIMESTAMP)",
                          ("control", topic, "control.md", "Control note", hashlib.sha256(b"Control note").hexdigest()))
            response = client.post(url, json={"filename": sample.name, "content": sample.read_text(),
                                              "budget": "0.02"})
            response.raise_for_status()
            doc = response.json()["id"]
            for _ in range(150):
                analysis = client.get(f"{url}/{doc}").json()["analyses"][0]
                if analysis["status"] != "running":
                    break
                time.sleep(1)
            client.post(f"{url}/{doc}/analyses", json={"budget":"0.02"}).raise_for_status()
            for _ in range(150):
                repeat = client.get(f"{url}/{doc}").json()["analyses"][0]
                if repeat["status"] != "running":
                    break
                time.sleep(1)
            qa = client.post(f"/api/topics/{topic}/qa", json={"question":config["questions"][0]["text"], "budget":"0.03"})
            qa.raise_for_status()
            print(json.dumps({"sample": sample.name, "sha256": hashlib.sha256(sample.read_bytes()).hexdigest(),
                              "analysis": analysis, "repeat": repeat, "qa": qa.json(), "control_intact": client.get(f"{url}/control").json()["content"] == "Control note",
                              "requests": store.rows("SELECT stage,status,cost FROM requests WHERE run=?", (analysis["run"],)),
                              "events": store.rows("SELECT stage,data FROM events WHERE run=? ORDER BY id", (analysis["run"],))},
                             ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main(Path(sys.argv[1]), *sys.argv[2:])
