"""Run paired experiments or score completed runs against explicit human labels."""
import argparse
import asyncio
import json
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from pathlib import Path

from dotenv import load_dotenv

from .application import Application, brief
from .discovery import parse_feed
from .domain import Topic
from .storage import Store, current_questions, new_id, question_key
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


def bool_labeled(keys, labels):
    return {key for key in keys if type(labels.get(key)) is bool}


def key_facts(entry):
    version = (entry.get("paper") or {}).get("version")
    keys, ordinal = set(), 0
    for fact in entry.get("facts", []):
        if fact.get("decision_basis"):
            keys.add(f"{version}:{ordinal}")
            ordinal += 1
    return keys


def agreement(decisions, labels):
    choices = {"include", "review", "skip"}
    checked = {version for version in decisions if labels.get(version) in choices}
    matched = sum(decisions[version] == labels[version] for version in checked)
    result = fraction(matched, len(decisions))
    result["labeled"] = len(checked)
    if checked != set(decisions):
        result["value"] = None
    return result


def matrix_ids(matrix):
    deltas, advice, boundaries = set(), set(), set()
    for question in (matrix or {}).get("questions", []):
        synthesis = question.get("synthesis") or {}
        for item in synthesis.get("deltas", []):
            deltas.add(item.get("id") or f"{question['rq_id']}:delta-{item.get('index')}")
        for item in synthesis.get("advice", []):
            advice.add(item.get("id") or f"{question['rq_id']}:advice-{item.get('index')}")
        for item in synthesis.get("boundaries", []):
            boundaries.add(item.get("id")
                           or f"{question['rq_id']}:boundary-{item.get('index')}")
    for item in (matrix or {}).get("boundaries", []):
        boundaries.add(item.get("id") or f"global:boundary-{item.get('index')}")
    return deltas, advice, boundaries


def label_skeleton(store, run):
    rows = [row for row in store.results(run)
            if row["result"].get("origin") != "seed"]
    published = [row["result"] for row in rows if row["status"] == "verified"]
    versions = [(entry.get("paper") or {}).get("version") for entry in published]
    matrix = store.matrix(run) or {}
    deltas, advice, boundaries = matrix_ids(matrix)
    keys = set()
    for entry in published:
        keys.update(key_facts(entry))
    return {
        "relevant_versions": [],
        "negative_versions": [],
        "facts": {}, "deltas": {}, "suggestions": {},
        "key_facts": {item: None for item in sorted(keys)},
        "matrix": {"deltas": {item: None for item in sorted(deltas)},
                   "advice": {item: None for item in sorted(advice)},
                   "boundaries": {item: None for item in sorted(boundaries)}},
        "reader_decisions": {version: None for version in versions},
        "reader_skips": {version: None for version in versions},
    }


def path_summary(store, run):
    rows = store.rows("SELECT topic,status FROM runs WHERE id=?", (run,))
    if not rows:
        raise SystemExit("Unknown run")
    topic_id = rows[0]["topic"]
    plans = store.plans(run)
    terminated = store.rows("SELECT data FROM events WHERE run=? AND "
                            "stage='run_terminated' ORDER BY id DESC LIMIT 1", (run,))
    termination = json.loads(terminated[0]["data"]) if terminated else {}
    deep = [row["version"] for row in store.rows(
        "SELECT version FROM item_reading WHERE run=? AND level='fulltext'", (run,))]
    yields = []
    if topic_id:
        try:
            _, topic = store.topic(topic_id)
        except KeyError:
            topic = None
        if topic is not None:
            yields = store.query_yields(topic_id, question_key(current_questions(topic)), 5)
    return {
        "run": run, "topic": topic_id, "status": rows[0]["status"],
        "phases": [entry["phase"] for entry in plans],
        "waves": max((entry["plan"].get("wave") or 0 for entry in plans), default=0),
        "queries": [item.get("query") for entry in plans
                    for item in entry["plan"].get("queries", [])],
        "deep": deep,
        "termination": {key: termination.get(key) for key in ("reason", "detail")},
        "yields": yields,
    }


def timeline(store, topic_id, limit=10):
    try:
        _, topic = store.topic(topic_id)
    except KeyError:
        raise SystemExit("Unknown topic") from None
    survey = question_key(current_questions(topic))
    history = store.state_history(topic_id, survey, limit=400)
    by_run = {}
    for row in history:
        entry = by_run.setdefault(row["run"], {
            "run": row["run"], "started": row["started"], "status": row["status"],
            "rqs": []})
        entry["rqs"].append({"rq_id": row["rq_id"], "state": row["state"]})
    ordered = sorted(by_run.values(), key=lambda entry: entry["started"] or "")
    previous = {}
    for entry in ordered:
        for item in entry["rqs"]:
            state, before = item["state"], previous.get(item["rq_id"], {})
            coverage = state.get("coverage") or {}
            old_coverage = before.get("coverage") or {}
            state["delta"] = {
                "papers": coverage.get("papers", 0) - old_coverage.get("papers", 0),
                "facts": coverage.get("facts", 0) - old_coverage.get("facts", 0),
                "verified": (coverage.get("verified", 0)
                             - old_coverage.get("verified", 0)),
                "open_added": sorted(set(state.get("open_questions", []))
                                     - set(before.get("open_questions", []))),
                "open_removed": sorted(set(before.get("open_questions", []))
                                       - set(state.get("open_questions", []))),
            }
            previous[item["rq_id"]] = state
    return list(reversed(ordered))[:max(1, limit)]


def metrics(store, run, labels):
    result = store.rows("SELECT status FROM runs WHERE id=?", (run,))
    if not result:
        raise SystemExit("Unknown run")
    rows = [row for row in store.results(run) if row["result"].get("origin") != "seed"]
    included = {r["version"] for r in rows if r["result"].get("decision") == "include"}
    relevant = set(labels["relevant_versions"])
    chosen = labels.get("facts", {})
    chosen_key = labels.get("key_facts", {})
    deltas = labels.get("deltas", {})
    suggestions = labels.get("suggestions", {})
    published = [r["result"] for r in rows if r["status"] == "verified"]
    actual_facts = {f["id"] for entry in published for f in entry["facts"]}
    actual_key_facts = set()
    for entry in published:
        actual_key_facts.update(key_facts(entry))
    actual_deltas = {f"{entry['paper']['version']}:{d['index']}"
                     for entry in published
                     for d in (entry.get("comparison") or {}).get("deltas", [])}
    actual_suggestions = {f"{entry['paper']['version']}:{i}" for entry in published
                          for i, _ in enumerate(
                              (entry.get("comparison") or {}).get("suggestions", []))}
    matrix = store.matrix(run) or {}
    matrix_delta_ids, matrix_advice_ids, matrix_boundary_ids = matrix_ids(matrix)
    matrix_labels = labels.get("matrix", {})
    system = {entry["paper"]["version"]: entry.get("decision") for entry in published}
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
            "unlabeled_facts": sorted(actual_facts - bool_labeled(actual_facts, chosen)),
            "key_facts": reviewed_fraction(actual_key_facts, chosen_key),
            "unlabeled_key_facts": sorted(
                actual_key_facts - bool_labeled(actual_key_facts, chosen_key)),
            "deltas": reviewed_fraction(actual_deltas, deltas),
            "unlabeled_deltas": sorted(actual_deltas - bool_labeled(actual_deltas, deltas)),
            "suggestions": reviewed_fraction(actual_suggestions, suggestions),
            "unlabeled_suggestions": sorted(
                actual_suggestions - bool_labeled(actual_suggestions, suggestions)),
            "matrix_deltas": reviewed_fraction(
                matrix_delta_ids, matrix_labels.get("deltas", {})),
            "unlabeled_matrix_deltas": sorted(
                matrix_delta_ids - bool_labeled(
                    matrix_delta_ids, matrix_labels.get("deltas", {}))),
            "matrix_advice": reviewed_fraction(
                matrix_advice_ids, matrix_labels.get("advice", {})),
            "unlabeled_matrix_advice": sorted(
                matrix_advice_ids - bool_labeled(
                    matrix_advice_ids, matrix_labels.get("advice", {}))),
            "matrix_boundaries": reviewed_fraction(
                matrix_boundary_ids, matrix_labels.get("boundaries", {})),
            "unlabeled_matrix_boundaries": sorted(
                matrix_boundary_ids - bool_labeled(
                    matrix_boundary_ids, matrix_labels.get("boundaries", {}))),
            "reader_agreement": agreement(system, labels.get("reader_decisions", {})),
            "unlabeled_reader_decisions": sorted(
                version for version in system
                if labels.get("reader_decisions", {}).get(version)
                not in {"include", "review", "skip"}),
            "reader_skips": reviewed_fraction(set(system), labels.get("reader_skips", {})),
            "unlabeled_reader_skips": sorted(
                set(system) - bool_labeled(set(system), labels.get("reader_skips", {}))),
            "matrix_status": {q["rq_id"]: q.get("status")
                              for q in matrix.get("questions", [])},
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
    matrix = actions.add_parser("matrix")
    matrix.add_argument("run")
    labels = actions.add_parser("labels")
    labels.add_argument("run")
    plan = actions.add_parser("plan")
    plan.add_argument("run")
    paths = actions.add_parser("paths")
    paths.add_argument("runs", nargs="+")
    state = actions.add_parser("state")
    state.add_argument("run")
    timeline_parser = actions.add_parser("timeline")
    timeline_parser.add_argument("topic")
    timeline_parser.add_argument("--runs", type=int, default=10)
    digest = actions.add_parser("digest")
    digest.add_argument("topic")
    digest.add_argument("--days", type=int, default=1)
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
    elif args.command == "matrix":
        data = store.matrix(args.run)
        print(json.dumps(data, indent=2, ensure_ascii=False) if data is not None else "null")
        return
    elif args.command == "labels":
        print(json.dumps(label_skeleton(store, args.run), indent=2, ensure_ascii=False))
        return
    elif args.command == "plan":
        print(json.dumps(store.plans(args.run), indent=2, ensure_ascii=False))
        return
    elif args.command == "paths":
        print(json.dumps([path_summary(store, run) for run in args.runs],
                         indent=2, ensure_ascii=False))
        return
    elif args.command == "state":
        print(json.dumps(store.state_for_run(args.run), indent=2, ensure_ascii=False))
        return
    elif args.command == "timeline":
        print(json.dumps(timeline(store, args.topic, args.runs),
                         indent=2, ensure_ascii=False))
        return
    elif args.command == "digest":
        try:
            _, topic = store.topic(args.topic)
        except KeyError:
            raise SystemExit("Unknown topic") from None
        days = max(1, min(args.days, 30))
        until = datetime.now(UTC)
        data = store.digest(args.topic, question_key(current_questions(topic)),
                            until - timedelta(days=days), until)
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return
    else:
        for row in store.rows("SELECT id,time,stage,data FROM events WHERE run=? ORDER BY id",
                              (args.run,)):
            print(json.dumps({**row, "data": json.loads(row["data"])}, ensure_ascii=False))
        return
    print(json.dumps(data, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
