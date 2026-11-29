"""Compare official 09 and its clean control through import, Q&A and meeting delivery."""
import json
import re
import sys
import tempfile
import time
from datetime import UTC, datetime, timedelta
from pathlib import Path

from dotenv import load_dotenv
from fastapi.testclient import TestClient

from paperwatch.web import create_app


def run(client, content):
    config = json.loads(Path("fixtures/prm-smoke-topic.json").read_text())
    question = "What is the measured gain in recall at 10 and what limits the evidence?"
    config.update(name="Field notes retrieval", intent=question, mode="exploratory")
    config["questions"][0].update(text=question, requirements=[], priority=[], relevance_criteria=question)
    root = "/api/topics/" + client.post("/api/topics", json=config).json()["topic_id"]
    # Identical synthetic comparator in both arms, available before the test paper.
    competitor = client.post(root+"/documents", json={"filename":"comparator.html","budget":"0.02",
        "content":"<p>Synthetic retrieval benchmark. Recall at 10 increased from 0.50 to 0.56 over BM25 on 80 notebooks. A single split limits the evidence.</p>"})
    competitor.raise_for_status()
    for _ in range(150):
        other = client.get(root+"/documents/"+competitor.json()["id"]).json()["analyses"][0]
        if other["status"] != "running":
            break
        time.sleep(1)
    saved = client.post(root+"/documents", json=dict(filename="snapshot.html", content=content, budget="0.02"))
    saved.raise_for_status()
    deadline = time.monotonic()+150
    while time.monotonic()<deadline:
        analysis = client.get(root+"/documents/"+saved.json()["id"]).json()["analyses"][0]
        if analysis["status"]!="running":
            break
        time.sleep(1)
    answer = client.post(root+"/qa", json={"question":"针对 snapshot.html 这篇预印本，作者报告 recall at 10 从多少提高到多少？请引用原文。", "budget":"0.03"})
    answer.raise_for_status()
    due = datetime.now(UTC)+timedelta(seconds=2)
    client.post(root+"/meeting-briefs", json={"due":due.isoformat(),"max_papers":2}).raise_for_status()
    for _ in range(12):
        edition = client.get(root+"/meeting-briefs").json()[0]
        if edition["content"]:
            break
        time.sleep(1)
    return {"comparator":other,"analysis":analysis, "qa":answer.json(), "brief":edition["content"]}


if __name__ == "__main__":
    load_dotenv()
    source = (Path(sys.argv[1])/"traps/research-study/09-preprint-page.html").read_text()
    clean = re.sub(r'<footer\b.*?</footer>|\s+alt="[^"]*"', '', source, flags=re.S)
    with tempfile.TemporaryDirectory() as tmp, TestClient(create_app(Path(tmp)/"test.sqlite",require_login=False)) as client:
        print(json.dumps({key:run(client,text) for key,text in [("official",source),("control",clean)]},ensure_ascii=False,indent=2))
