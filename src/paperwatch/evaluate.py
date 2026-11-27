"""Run paired experiments or score completed runs against explicit human labels."""
import argparse
import asyncio
import json
from decimal import Decimal
from pathlib import Path

from dotenv import load_dotenv

from .application import Application, brief
from .discovery import parse_feed
from .domain import Topic
from .storage import Store, new_id
from .tools import Auth, Model


async def pair(store, topic, model):
    service = Application(store)
    pairs = {}
    for sample in ("abstract", "complete"):
        config = topic.model_copy(update={"seeds": []}) if sample == "abstract" else topic
        ids = store.save_topic(config)
        run = new_id()
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,?,?)",
                      (run, ids["topic_id"], ids["revision_id"], "fixture", "running"))
        await service.run(run, ids["topic_id"], ids["revision_id"], config, "fixture",
                          None, model, abstract_only=sample == "abstract")
        pairs[sample] = run
    return pairs


def fraction(numerator, denominator):
    return {"numerator": numerator, "denominator": denominator,
            "value": numerator / denominator if denominator else None}


def reviewed_fraction(published, labels):
    checked = {key for key in published if type(labels.get(key)) is bool}
    result = fraction(sum(labels[key] for key in checked), len(published))
    result["labeled"] = len(checked)
    if checked != published:
        result["value"] = None
    return result


def metrics(store, run, labels):
    result = store.rows("SELECT status FROM runs WHERE id=?", (run,))
    if not result:
        raise SystemExit("Unknown run")
    rows = [row for row in store.results(run) if row["result"].get("origin") != "seed"]
    included = {r["version"] for r in rows if r["result"].get("decision") == "include"}
    relevant = set(labels["relevant_versions"])
    chosen = labels.get("facts", {})
    deltas = labels.get("deltas", {})
    suggestions = labels.get("suggestions", {})
    published = [r["result"] for r in rows if r["status"] == "verified"]
    actual_facts = {f["id"] for entry in published for f in entry["facts"]}
    actual_deltas = {f"{entry['paper']['version']}:{d['index']}"
                     for entry in published for d in entry["comparison"]["deltas"]}
    actual_suggestions = {f"{entry['paper']['version']}:{i}" for entry in published
                          for i, _ in enumerate(entry["comparison"]["suggestions"])}
    requests = store.rows("SELECT status,cost,usage FROM requests WHERE run=?", (run,))
    base, expanded = set(), set()
    for row in store.rows("SELECT data FROM events WHERE run=? AND stage='discovery'", (run,)):
        data = json.loads(row["data"])
        (expanded if data["origin"] == "expanded" else base).update(data["versions"])
    unique = expanded - base
    added_requests = store.rows("SELECT COUNT(*) AS n FROM events WHERE run=? "
                                "AND stage='arxiv_expanded' AND json_extract(data,'$.status')='started'",
                                (run,))[0]["n"]
    return {"run": run, "status": result[0]["status"], "candidates": len(rows),
            "precision": fraction(len(included & relevant), len(included)),
            "recall": fraction(len(included & relevant), len(relevant)),
            "missed": sorted(relevant - included),
            "expanded_unique": sorted(unique),
            "expanded_source_requests": added_requests,
            "expanded_unique_reviewed_relevant": sorted(unique & relevant),
            "expanded_unique_unlabeled": sorted(unique - relevant - set(labels.get("negative_versions", []))),
            "facts": reviewed_fraction(actual_facts, chosen),
            "unlabeled_facts": sorted(actual_facts - set(chosen)),
            "deltas": reviewed_fraction(actual_deltas, deltas),
            "unlabeled_deltas": sorted(actual_deltas - set(deltas)),
            "suggestions": reviewed_fraction(actual_suggestions, suggestions),
            "unlabeled_suggestions": sorted(actual_suggestions - set(suggestions)),
            "requests": len(requests), "errors": sum(r["status"] != "ok" for r in requests),
            "cost_usd": str(sum((Decimal(r["cost"]) for r in requests), Decimal(0)))}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--db", default="data/evaluation.sqlite3")
    actions = parser.add_subparsers(dest="command", required=True)
    experiment = actions.add_parser("pair")
    experiment.add_argument("topic", type=Path)
    experiment.add_argument("--versions", type=Path)
    score = actions.add_parser("score")
    score.add_argument("run")
    score.add_argument("labels", type=Path)
    report = actions.add_parser("brief")
    report.add_argument("run")
    trace = actions.add_parser("trace")
    trace.add_argument("run")
    manifest = actions.add_parser("manifest")
    manifest.add_argument("atom", type=Path, nargs="+")
    args = parser.parse_args()
    if args.command == "manifest":
        papers = {paper.version: paper.model_dump() for path in args.atom
                  for paper in parse_feed(path.read_bytes())}
        print(json.dumps(list(papers.values()), indent=2, ensure_ascii=True))
        return
    store = Store(args.db)
    if args.command == "pair":
        load_dotenv()
        config = json.loads(args.topic.read_text(encoding="utf-8"))
        if args.versions:
            config["fixture_versions"] = json.loads(args.versions.read_text(encoding="utf-8"))
        topic = Topic.model_validate(config)
        if not topic.fixture_versions:
            parser.error("Evaluation needs versioned candidates")
        try:
            model = Model.from_env()
        except Auth as exc:
            raise SystemExit(str(exc)) from None
        data = asyncio.run(pair(store, topic, model))
    elif args.command == "score":
        data = metrics(store, args.run, json.loads(args.labels.read_text(encoding="utf-8")))
    elif args.command == "brief":
        print(brief(store, args.run))
        return
    else:
        for row in store.rows("SELECT id,time,stage,data FROM events WHERE run=? ORDER BY id",
                              (args.run,)):
            print(json.dumps({**row, "data": json.loads(row["data"])}, ensure_ascii=False))
        return
    print(json.dumps(data, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
