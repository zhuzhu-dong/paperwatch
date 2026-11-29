"""Run paired experiments or score completed runs against explicit human labels."""
import argparse
import asyncio
import base64
import json
import sqlite3
from contextlib import contextmanager
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from pathlib import Path

from dotenv import load_dotenv

from .i18n import language
from . import memory
from .application import Application, brief
from .discovery import parse_feed
from .documents import Analysis, Budget as DocumentBudget, ImportNote, import_file
from .documents import submit as submit_document
from .domain import (Comparison, ComparisonCheck, Expansion, MatrixCheck,
                     MatrixDraft, PlannerDraft, Proposal, ScopeContract,
                     StateDraft, Topic, TopicDraft, Triage, Verification)
from .memory import GENUINE_KINDS
from .repair import validate_or_repair
from .storage import (Store, current_questions, new_id, now_iso,
                      paper_key, pick_best, question_key)
from .tools import Auth, Model

CASE_SCHEMA = "paperwatch-acceptance-cases/1"
SNAPSHOT_SCHEMA = "paperwatch-acceptance-snapshot/1"
LABEL_SCHEMA = "paperwatch-acceptance-labels/1"
REPORT_SCHEMA = "paperwatch-acceptance-report/1"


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


def load_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def save_json(path, data):
    target = Path(path)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n",
                      encoding="utf-8")


@contextmanager
def readonly(path):
    """Open a SQLite file read-only so evaluation never migrates artifacts."""
    uri = Path(path).resolve().as_uri() + "?mode=ro"
    db = sqlite3.connect(uri, uri=True)
    db.row_factory = sqlite3.Row
    try:
        yield db
    finally:
        db.close()


def has_table(db, name):
    return bool(db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?",
                           (name,)).fetchone())


def db_path(cases, name, root):
    target = Path((cases.get("dbs") or {}).get(name, name))
    return target if target.is_absolute() else Path(root) / target


def _primary(case):
    return case.get("primary") or (case.get("runs") or [None])[0]


def case_obs(snapshot, case, run=None):
    entry = (snapshot.get("cases") or {}).get(case.get("case_id")) or {}
    runs = entry.get("runs") or {}
    return runs.get(run or _primary(case)) or {}


def case_label(labels, case_id, only_confirmed=False):
    label = (labels.get("cases") or {}).get(case_id)
    if not isinstance(label, dict):
        return None
    if only_confirmed and not label.get("confirmed"):
        return None
    return label


def system_rules(obs):
    return sorted(rule for rule in (obs.get("rules") or {})
                  if isinstance(rule, str) and rule.startswith(("R", "X")))


def gates_complete(label, rules):
    gates = label.get("gates") or {}
    return all(gates.get(rule) in {"satisfied", "violated", "unknown"}
               for rule in rules)


def approved(label, rules):
    if label.get("relatedness") != "core":
        return False
    gates = label.get("gates") or {}
    for rule in rules:
        verdict = gates.get(rule)
        if rule.startswith("X"):
            # Exclusions are satisfied when they apply; an approved paper must
            # not match them.
            if verdict != "violated":
                return False
        elif verdict != "satisfied":
            return False
    return True


def freeze_cases(root, selection):
    """Turn a hand-curated selection into the frozen case file."""
    root = Path(root)
    dbs = selection.get("dbs") or {}
    cases = []
    for item in selection.get("cases", []):
        runs = item.get("runs") or ([item["run"]] if item.get("run") else [])
        if not runs:
            raise SystemExit(f"Case {item.get('case_id')} has no run")
        primary = item.get("primary") or runs[0]
        path = db_path({"dbs": dbs}, item["db"], root)
        if not path.exists():
            raise SystemExit(f"Missing case database for {item['case_id']}: {path}")
        with readonly(path) as db:
            row = db.execute(
                "SELECT i.status,i.result,m.question_key AS meta_key FROM items i "
                "LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version "
                "WHERE i.run=? AND i.version=?", (primary, item["version"])).fetchone()
            if row is None:
                raise SystemExit(
                    f"Unknown case item: {item['case_id']} {primary} {item['version']}")
            result = json.loads(row["result"])
            paper = result.get("paper") or {}
            survey = (item.get("question_key") or row["meta_key"]
                      or question_key(result.get("questions") or {}))
        cases.append({
            "case_id": item["case_id"],
            "db": item["db"],
            "topic_id": item["topic_id"],
            "question_key": survey,
            "rq_id": item.get("rq_id"),
            "version": item["version"],
            "title": paper.get("title") or item.get("title") or "",
            "abstract": (paper.get("abstract") or "")[:1200],
            "runs": runs,
            "primary": primary,
            "known_false_positive": bool(item.get("known_false_positive")),
            "note": item.get("note") or "",
        })
    return {
        "schema": CASE_SCHEMA,
        "created": datetime.now(UTC).date().isoformat(),
        "dbs": dbs,
        "quiet_runs": selection.get("quiet_runs", []),
        "cases": cases,
        "pairs": selection.get("pairs", []),
    }


def _item_obs(db, run, version):
    row = db.execute(
        "SELECT i.status,i.result,m.question_key AS meta_key FROM items i "
        "LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version "
        "WHERE i.run=? AND i.version=?", (run, version)).fetchone()
    if row is None:
        return {"run": run, "version": version, "item_status": "missing"}
    result = json.loads(row["result"])
    paper = result.get("paper") or {}
    rules = result.get("rules") or {}
    details = result.get("rule_details") or []
    rule_reasons = {item.get("id"): item.get("reason") for item in details
                    if isinstance(item, dict) and item.get("id")}
    relevance = {item.get("id"): item.get("verdict")
                 for item in (result.get("relevance") or [])
                 if isinstance(item, dict) and item.get("id")}
    relevance_reasons = {item.get("id"): item.get("reason")
                         for item in (result.get("relevance") or [])
                         if isinstance(item, dict) and item.get("id")}
    reading = result.get("reading") or {}
    requests = db.execute("SELECT status,cost FROM requests WHERE run=?", (run,)).fetchall()
    corrections = [dict(item) for item in db.execute(
        "SELECT id,kind,field,before,after FROM corrections WHERE run=? ORDER BY rowid",
        (run,))]
    for item in corrections:
        item["system_class"] = ("genuine" if item["kind"] in GENUINE_KINDS
                                else item["kind"])
    events = [dict(item) for item in db.execute(
        "SELECT stage,data FROM events WHERE run=? AND stage IN "
        "('parse_pdf','run_posture','facts_reused') ORDER BY id", (run,))]
    parse = {"started": 0, "ok": 0, "error": 0, "cancelled": 0, "pages": 0,
             "last_error": None, "sha256": None, "bytes": None}
    posture, reused = None, set()
    for event in events:
        data = json.loads(event["data"])
        if event["stage"] == "parse_pdf":
            status = data.get("status") or "unknown"
            parse[status] = parse.get(status, 0) + 1
            if status == "ok":
                parse["pages"] += data.get("pages") or 0
            if data.get("sha256"):
                parse["sha256"] = data["sha256"]
            if data.get("bytes") is not None:
                parse["bytes"] = data["bytes"]
            if status == "error":
                parse["last_error"] = data.get("reason")
        elif event["stage"] == "run_posture":
            posture = data
        elif event["stage"] == "facts_reused" and data.get("version"):
            reused.add(data["version"])
    run_row = db.execute("SELECT status,started,ended,mode FROM runs WHERE id=?",
                         (run,)).fetchone()
    cost = sum((Decimal(str(item["cost"] or "0")) for item in requests), Decimal(0))
    return {
        "run": run,
        "version": version,
        "title": paper.get("title") or "",
        "run_status": run_row["status"] if run_row else None,
        "run_mode": run_row["mode"] if run_row else None,
        "started": run_row["started"] if run_row else None,
        "ended": run_row["ended"] if run_row else None,
        "item_status": row["status"],
        "decision": result.get("decision"),
        "priority": result.get("priority"),
        "origin": result.get("origin"),
        "rules": rules,
        "rule_reasons": rule_reasons,
        "relatedness": result.get("relatedness") or {},
        "counter_checks": result.get("counter_checks") or [],
        "gate_status": result.get("gate_status") or {},
        "scope_downgrades": result.get("scope_downgrades") or [],
        "recommendation": result.get("recommendation") or {},
        "scope_key": result.get("scope_key"),
        "relevance": relevance,
        "relevance_reasons": relevance_reasons,
        "depth": reading.get("level"),
        "reading_verified": reading.get("verified"),
        "evidence_key": result.get("evidence_key"),
        "unresolved_gaps": result.get("unresolved_gaps") or [],
        "evidence_status": result.get("evidence_status"),
        "facts": {
            "total": len(result.get("facts") or []),
            "decision_basis": sum(1 for fact in (result.get("facts") or [])
                                  if fact.get("decision_basis")),
        },
        "requests": len(requests),
        "cost": str(cost),
        "request_errors": sum(1 for item in requests if item["status"] != "ok"),
        "corrections": corrections,
        "facts_reused": sorted(reused),
        "parse": parse,
        "posture": posture,
    }


def _depth_history(db, topic_id, version, survey=None):
    rows = db.execute(
        "SELECT r.id AS run,r.started,r.status AS run_status,ir.level,"
        "i.status AS item_status,i.result,m.question_key AS meta_key FROM items i "
        "JOIN runs r ON r.id=i.run "
        "LEFT JOIN item_reading ir ON ir.run=i.run AND ir.version=i.version "
        "LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version "
        "WHERE r.topic=? AND i.version=? AND i.status IN ('verified','error') "
        "ORDER BY r.started,r.rowid", (topic_id, version)).fetchall()
    history, seen = [], set()
    for row in rows:
        if row["run"] in seen:
            continue
        result = json.loads(row["result"]) if row["result"] else {}
        if survey:
            meta_key = row["meta_key"]
            if meta_key is None:
                meta_key = question_key(result.get("questions") or {})
            if meta_key != survey:
                continue
        seen.add(row["run"])
        history.append({
            "run": row["run"], "started": row["started"],
            "run_status": row["run_status"], "item_status": row["item_status"],
            "level": row["level"], "decision": result.get("decision"),
        })
    return history


def _depth_regressions(cases, history):
    out, seen = [], set()
    for case in cases.get("cases", []):
        levels = history.get(case["case_id"]) or []
        for index, first in enumerate(levels):
            if first.get("level") != "fulltext":
                continue
            later_index = next((position for position in range(index + 1, len(levels))
                                if levels[position].get("level") == "abstract"), None)
            if later_index is None:
                continue
            key = (case["topic_id"], case["version"])
            if key in seen:
                break
            seen.add(key)
            later = levels[later_index]
            out.append({"case_id": case["case_id"], "version": case["version"],
                        "topic_id": case["topic_id"],
                        "fulltext_run": first["run"], "fulltext_started": first["started"],
                        "abstract_run": later["run"], "abstract_started": later["started"],
                        "decision_before": first.get("decision"),
                        "decision_after": later.get("decision"),
                        "recovered": any(entry.get("level") == "fulltext"
                                         for entry in levels[later_index + 1:]),
                        "current_level": levels[-1].get("level") if levels else None})
            break
    return out


def _instrumentation(cases, root):
    result, available = {}, {}
    for name in (cases.get("dbs") or {}):
        path = db_path(cases, name, root)
        if not path.exists():
            result[name] = {"raw_available": False, "missing": True,
                            "responses": {}, "events": {}}
            available[name] = False
            continue
        with readonly(path) as db:
            raw = has_table(db, "model_responses")
            responses = {}
            if raw:
                for row in db.execute(
                        "SELECT status,error_class,COUNT(*) AS n FROM model_responses "
                        "GROUP BY status,error_class"):
                    responses[f"{row['status']}/{row['error_class'] or 'none'}"] = row["n"]
            events = {}
            for row in db.execute(
                    "SELECT stage,json_extract(data,'$.status') AS status,COUNT(*) AS n "
                    "FROM events WHERE stage IN ('parse_pdf','schema_rejected',"
                    "'schema_repaired','field_retry','transport_retry','schema_retry',"
                    "'fulltext_partial','response_store_failed') "
                    "GROUP BY stage,status"):
                events[f"{row['stage']}/{row['status'] or 'none'}"] = row["n"]
        result[name] = {"raw_available": raw, "responses": responses, "events": events}
        available[name] = raw
    return result, available


def snapshot_cases(cases, root="data/phase0"):
    data = {"schema": SNAPSHOT_SCHEMA, "generated": now_iso(),
            "cases": {}, "depth_history": {}, "depth_regressions": [],
            "quiet_runs": [], "instrumentation": {}, "raw_available": {}}
    run_db, seen_cases = {}, set()
    for case in cases.get("cases", []):
        cid = case["case_id"]
        if cid in seen_cases:
            raise SystemExit(f"Duplicate case_id: {cid}")
        seen_cases.add(cid)
        path = db_path(cases, case["db"], root)
        if not path.exists():
            raise SystemExit(f"Missing case database for {cid}: {path}")
        entry = {"version": case.get("version"), "runs": {}}
        with readonly(path) as db:
            for run in case.get("runs") or [_primary(case)]:
                run_db[run] = case["db"]
                entry["runs"][run] = _item_obs(db, run, case["version"])
            history = _depth_history(db, case["topic_id"], case["version"],
                                     case.get("question_key"))
        data["cases"][cid] = entry
        data["depth_history"][cid] = history
    data["depth_regressions"] = _depth_regressions(cases, data["depth_history"])
    quiet_ids = list(dict.fromkeys(cases.get("quiet_runs") or []))
    for entry in data["cases"].values():
        for run, obs in entry["runs"].items():
            posture = obs.get("posture") or {}
            if (obs.get("run_mode") == "live" and posture
                    and posture.get("new_base") == 0
                    and posture.get("new_expanded") == 0):
                if run not in quiet_ids:
                    quiet_ids.append(run)
    db_names = list((cases.get("dbs") or {}).keys())

    def quiet_db(run):
        name = run_db.get(run)
        if name is not None:
            return name
        for candidate in db_names:
            path = db_path(cases, candidate, root)
            if not path.exists():
                continue
            with readonly(path) as db:
                if db.execute("SELECT 1 FROM runs WHERE id=?", (run,)).fetchone():
                    return candidate
        return None

    for run in quiet_ids:
        name = quiet_db(run)
        if name is None:
            data["quiet_runs"].append({"run": run, "missing": True})
            continue
        path = db_path(cases, name, root)
        if not path.exists():
            data["quiet_runs"].append({"run": run, "db": name, "missing": True})
            continue
        with readonly(path) as db:
            run_row = db.execute("SELECT status,started,ended FROM runs WHERE id=?",
                                 (run,)).fetchone()
            if run_row is None:
                data["quiet_runs"].append({"run": run, "db": name, "missing": True})
                continue
            requests = db.execute("SELECT status,cost FROM requests WHERE run=?",
                                  (run,)).fetchall()
            corrections = db.execute(
                "SELECT COUNT(*) AS n FROM corrections WHERE run=? AND kind<>'review'",
                (run,)).fetchone()["n"]
            rereads = db.execute(
                "SELECT COUNT(DISTINCT version) AS n FROM item_reading "
                "WHERE run=? AND level='fulltext'", (run,)).fetchone()["n"]
            posture = db.execute(
                "SELECT data FROM events WHERE run=? AND stage='run_posture' "
                "ORDER BY id DESC LIMIT 1", (run,)).fetchone()
        cost = sum((Decimal(str(item["cost"] or "0")) for item in requests), Decimal(0))
        data["quiet_runs"].append({
            "run": run, "db": name,
            "status": run_row["status"],
            "started": run_row["started"],
            "requests": len(requests),
            "cost": str(cost),
            "errors": sum(1 for item in requests if item["status"] != "ok"),
            "corrections": corrections,
            "fulltext_rereads": rereads,
            "posture": json.loads(posture["data"]) if posture else None,
            "meets_target": (len(requests) <= 2 and cost <= Decimal("0.002")
                             and corrections == 0),
        })
    data["quiet_runs"].sort(key=lambda item: item.get("started") or "")
    data["instrumentation"], data["raw_available"] = _instrumentation(cases, root)
    return data


def label_skeleton_cases(cases, snapshot):
    labels = {"schema": LABEL_SCHEMA, "labeler": None, "confirmed_by": None,
              "confirmed_at": None, "cases": {}, "corrections": {}}
    for case in cases.get("cases", []):
        cid = case["case_id"]
        obs = case_obs(snapshot, case)
        rules = system_rules(obs)
        labels["cases"][cid] = {
            "relatedness": None,
            "gates": {rule: None for rule in rules},
            "recommendation": None,
            "recommendation_depth": None,
            "basis": "",
            "labeler": None,
            "confirmed": False,
        }
        for correction in obs.get("corrections") or []:
            if correction.get("kind") == "review":
                continue
            labels["corrections"][correction["id"]] = {"verdict": None, "basis": ""}
        for run_obs in (snapshot.get("cases", {}).get(cid, {}).get("runs") or {}).values():
            for correction in run_obs.get("corrections") or []:
                if correction.get("kind") == "review":
                    continue
                labels["corrections"][correction["id"]] = {"verdict": None, "basis": ""}
    return labels


def _pair_observations(cases, snapshot, pair):
    by_id = {case["case_id"]: case for case in cases.get("cases", [])}
    cid = pair.get("case_id")
    runs = pair.get("runs") or []
    if cid and len(runs) >= 2:
        case = by_id.get(cid)
        if not case:
            return []
        return [obs for run in runs if (obs := case_obs(snapshot, case, run))]
    ids = pair.get("cases") or []
    return [obs for item in ids
            if item in by_id and (obs := case_obs(snapshot, by_id[item]))]


def _rule_values(obs):
    return {rule: (obs.get("rules") or {}).get(rule) for rule in system_rules(obs)}


def baseline_metrics(cases, labels, snapshot, only_confirmed=False):
    case_list = cases.get("cases", [])
    labels_map = labels.get("cases") or {}
    include_den = include_num = rel_den = rel_num = 0
    false_positives, unlabeled_includes, missing = [], [], []
    recall_den = recall_num = 0
    missed = []
    recall_unscored = []
    gate_den = gate_fp = gate_unsupported = gate_tp = 0
    gate_fps, unlabeled_gates, include_with_gate_fp = [], [], []
    rec_den = rec_num = 0
    unscored_recommendations = []
    confusion = {key: {value: 0 for value in ("include", "review", "skip")}
                 for key in ("include", "review", "skip")}
    per_case = []
    for case in case_list:
        cid = case["case_id"]
        obs = case_obs(snapshot, case)
        if not obs or obs.get("item_status") == "missing":
            missing.append(cid)
            continue
        label = case_label(labels, cid, only_confirmed)
        rules = system_rules(obs)
        decision = obs.get("decision")
        if decision == "include":
            if not label or not label.get("relatedness") or not gates_complete(label, rules):
                unlabeled_includes.append(cid)
            else:
                include_den += 1
                if approved(label, rules):
                    include_num += 1
                else:
                    false_positives.append({"case_id": cid, "relatedness": label.get("relatedness"),
                                            "gates": label.get("gates")})
        if decision == "include" and label and label.get("relatedness"):
            rel_den += 1
            if label["relatedness"] == "core":
                rel_num += 1
        if label and label.get("relatedness") and gates_complete(label, rules):
            if approved(label, rules):
                if decision in {"include", "review", "skip"}:
                    recall_den += 1
                    if decision == "include":
                        recall_num += 1
                    else:
                        missed.append(cid)
                else:
                    recall_unscored.append(cid)
        if label:
            case_fp = False
            for rule in rules:
                human = (label.get("gates") or {}).get(rule)
                system = (obs.get("rules") or {}).get(rule)
                if human not in {"satisfied", "violated", "unknown"}:
                    if system == "satisfied":
                        unlabeled_gates.append(f"{cid}:{rule}")
                    continue
                if system != "satisfied":
                    continue
                gate_den += 1
                if human == "violated":
                    gate_fp += 1
                    case_fp = True
                    gate_fps.append({"case_id": cid, "rule": rule,
                                     "system": system, "human": human,
                                     "reason": (obs.get("rule_reasons") or {}).get(rule)})
                elif human == "unknown":
                    gate_unsupported += 1
                else:
                    gate_tp += 1
            if decision == "include" and case_fp:
                include_with_gate_fp.append(cid)
            recommendation = label.get("recommendation")
            if recommendation in confusion and decision in confusion:
                rec_den += 1
                if recommendation == decision:
                    rec_num += 1
                confusion[recommendation][decision] += 1
            elif recommendation in confusion:
                unscored_recommendations.append(cid)
        per_case.append({
            "case_id": cid, "version": case["version"], "title": case.get("title"),
            "db": case["db"], "known_false_positive": case.get("known_false_positive"),
            "system": {"decision": decision, "priority": obs.get("priority"),
                       "depth": obs.get("depth"), "rules": obs.get("rules"),
                       "reading_verified": obs.get("reading_verified"),
                       "relatedness": obs.get("relatedness") or {},
                       "recommendation": obs.get("recommendation") or {},
                       "scope_downgrades": obs.get("scope_downgrades") or [],
                       "item_status": obs.get("item_status")},
            "label": label,
        })

    same = {"pairs": [], "decision_matches": 0, "decision_den": 0,
            "gate_matches": 0, "gate_den": 0, "depth_matches": 0, "depth_den": 0,
            "priority_matches": 0, "priority_den": 0,
            "verified_matches": 0, "verified_den": 0}
    skipped_pairs = []
    depth_change = []
    for pair in cases.get("pairs", []):
        observations = _pair_observations(cases, snapshot, pair)
        if len(observations) < 2:
            skipped_pairs.append(pair.get("pair_id"))
            continue
        if pair.get("kind") == "depth-change":
            a, b = observations[0], observations[1]
            a_rules, b_rules = _rule_values(a), _rule_values(b)
            changes = {rule: [a_rules.get(rule), b_rules.get(rule)]
                       for rule in sorted(set(a_rules) | set(b_rules))
                       if a_rules.get(rule) != b_rules.get(rule)}
            depth_change.append({
                "pair_id": pair.get("pair_id"), "cases": pair.get("cases"),
                "depth": [a.get("depth"), b.get("depth")],
                "decisions": [a.get("decision"), b.get("decision")],
                "decision_changed": a.get("decision") != b.get("decision"),
                "gate_changes": changes,
            })
            continue
        for a, b in zip(observations, observations[1:]):
            same["decision_den"] += 1
            same["decision_matches"] += a.get("decision") == b.get("decision")
            if a.get("decision") == b.get("decision") == "include":
                same["priority_den"] += 1
                same["priority_matches"] += a.get("priority") == b.get("priority")
            same["depth_den"] += 1
            same["depth_matches"] += a.get("depth") == b.get("depth")
            same["verified_den"] += 1
            same["verified_matches"] += (a.get("reading_verified")
                                         == b.get("reading_verified"))
            a_rules, b_rules = _rule_values(a), _rule_values(b)
            for rule in sorted(set(a_rules) | set(b_rules)):
                same["gate_den"] += 1
                same["gate_matches"] += (a_rules.get(rule, "missing")
                                         == b_rules.get(rule, "missing"))
        same["pairs"].append({"pair_id": pair.get("pair_id"),
                              "runs": pair.get("runs") or pair.get("cases")})

    corrections = {"genuine": 0, "wording": 0, "false": 0,
                   "unlabeled": [], "by_kind": {}, "excluded_human_actions": 0,
                   "wording_updates": 0, "drift": 0,
                   "by_system_class": {}, "typed": 0, "untyped": 0}
    seen_corrections = set()
    for case in case_list:
        entry = (snapshot.get("cases") or {}).get(case["case_id"]) or {}
        for obs in (entry.get("runs") or {}).values():
            for correction in obs.get("corrections") or []:
                cid = correction.get("id")
                if not cid or cid in seen_corrections:
                    continue
                seen_corrections.add(cid)
                kind = correction.get("kind")
                if kind == "review":
                    corrections["excluded_human_actions"] += 1
                    continue
                system_class = "genuine" if kind in GENUINE_KINDS else kind
                corrections["by_system_class"][system_class] = (
                    corrections["by_system_class"].get(system_class, 0) + 1)
                if kind in {"wording", "drift"}:
                    corrections["typed"] += 1
                    corrections[kind if kind == "drift" else "wording_updates"] += 1
                    continue
                corrections["untyped"] += 1
                entry_label = (labels.get("corrections") or {}).get(cid) or {}
                verdict = entry_label.get("verdict")
                if verdict not in {"genuine", "wording", "false"}:
                    corrections["unlabeled"].append(cid)
                    continue
                corrections[verdict] += 1
                kinds = corrections["by_kind"].setdefault(kind, {})
                kinds[verdict] = kinds.get(verdict, 0) + 1

    labeled_ids = [cid for cid, label in labels_map.items()
                   if label.get("relatedness") or label.get("recommendation")]
    confirmed_ids = [cid for cid, label in labels_map.items() if label.get("confirmed")]
    relation_matches = relation_den = 0
    core_matches = core_den = 0
    abstract_only_includes = []
    audited_downgrades = []
    for case in case_list:
        obs = case_obs(snapshot, case)
        label = case_label(labels, case["case_id"], only_confirmed)
        relatedness = obs.get("relatedness") or {}
        system_relation = relatedness.get(case.get("rq_id")) if case.get("rq_id") else None
        if system_relation is None and relatedness:
            order = {"core": 3, "legacy": 3, "adjacent": 2, "unrelated": 1,
                     "insufficient": 0}
            system_relation = max(relatedness.values(),
                                  key=lambda relation: order.get(relation, 0))
        if (label and label.get("relatedness") in {"core", "adjacent", "unrelated"}
                and system_relation in {"core", "adjacent", "unrelated"}):
            relation_den += 1
            relation_matches += label["relatedness"] == system_relation
        if (label and label.get("relatedness") in {"core", "adjacent", "unrelated"}
                and system_relation in {"core", "adjacent", "unrelated", "insufficient"}):
            core_den += 1
            core_matches += ((label["relatedness"] == "core")
                             == (system_relation == "core"))
        if (obs.get("decision") == "include"
                and (obs.get("recommendation") or {}).get("abstract_only")):
            abstract_only_includes.append(case["case_id"])
        audited_downgrades.extend(obs.get("scope_downgrades") or [])
    status = "confirmed" if confirmed_ids and len(confirmed_ids) == len(case_list) else "provisional"
    if only_confirmed:
        status = "confirmed"

    quiet = snapshot.get("quiet_runs") or []
    quiet_cost = sum((Decimal(str(item.get("cost") or "0")) for item in quiet), Decimal(0))
    return {
        "schema": REPORT_SCHEMA,
        "generated": now_iso(),
        "status": status,
        "coverage": {
            "cases": len(case_list), "missing": missing,
            "labeled": len(labeled_ids), "confirmed": len(confirmed_ids),
            "known_false_positives": sum(1 for case in case_list
                                         if case.get("known_false_positive")),
        },
        "include_precision": {
            "strict": fraction(include_num, include_den),
            "relatedness": fraction(rel_num, rel_den),
            "recall": fraction(recall_num, recall_den),
            "false_positives": false_positives,
            "unlabeled_includes": unlabeled_includes,
            "missed": missed,
            "unscored": recall_unscored,
        },
        "gates": {
            "denominator": gate_den, "false_positives": gate_fp,
            "unsupported": gate_unsupported, "true_positives": gate_tp,
            "false_positive_rate": fraction(gate_fp, gate_den),
            "false_positive_items": gate_fps,
            "unlabeled": unlabeled_gates,
            "include_with_gate_fp": include_with_gate_fp,
        },
        "recommendation": {
            "agreement": fraction(rec_num, rec_den),
            "unscored": unscored_recommendations,
            "confusion": confusion,
        },
        "consistency": {
            "same_input": {
                "pairs": same["pairs"],
                "skipped": skipped_pairs,
                "decision": fraction(same["decision_matches"], same["decision_den"]),
                "priority": fraction(same["priority_matches"], same["priority_den"]),
                "depth": fraction(same["depth_matches"], same["depth_den"]),
                "gates": fraction(same["gate_matches"], same["gate_den"]),
                "reading_verified": fraction(same["verified_matches"], same["verified_den"]),
            },
            "depth_change": depth_change,
        },
        "depth_regressions": snapshot.get("depth_regressions") or [],
        "relation_accuracy": fraction(relation_matches, relation_den),
        "relation_core_accuracy": fraction(core_matches, core_den),
        "abstract_only_includes": abstract_only_includes,
        "audited_downgrades": audited_downgrades,
        "corrections": {
            **corrections,
            "genuine_rate": fraction(corrections["genuine"],
                                     corrections["genuine"] + corrections["false"]),
            "wording_rate": fraction(corrections["wording"],
                                     corrections["genuine"] + corrections["wording"]
                                     + corrections["false"]),
            "drift_rate": fraction(
                corrections["drift"],
                corrections["by_system_class"].get("genuine", 0)
                + corrections["wording_updates"] + corrections["drift"]),
        },
        "quiet_runs": {
            "runs": quiet,
            "requests": sum(item.get("requests", 0) for item in quiet),
            "cost": str(quiet_cost),
            "corrections": sum(item.get("corrections", 0) for item in quiet),
            "fulltext_rereads": sum(item.get("fulltext_rereads", 0) for item in quiet),
            "meets_target": all(item.get("meets_target") for item in quiet) if quiet else None,
        },
        "instrumentation": snapshot.get("instrumentation") or {},
        "per_case": per_case,
    }


def _report_metric(report, path):
    value = report
    for key in path:
        if not isinstance(value, dict):
            return None
        value = value.get(key)
    return value


def _case_map(report):
    return {case.get("case_id"): case for case in report.get("per_case", [])}


def _case_approved(case):
    label = case.get("label") or {}
    rules = sorted(rule for rule in ((case.get("system") or {}).get("rules") or {})
                   if rule.startswith(("R", "X")))
    return bool(label) and approved(label, rules)


def diff_reports(before, after):
    """Pure comparison of two acceptance reports (no DB, no model)."""
    paths = {
        "include_strict": ("include_precision", "strict"),
        "include_relatedness": ("include_precision", "relatedness"),
        "include_recall": ("include_precision", "recall"),
        "gate_fp_rate": ("gates", "false_positive_rate"),
        "recommendation_agreement": ("recommendation", "agreement"),
        "same_input_decision": ("consistency", "same_input", "decision"),
        "same_input_gates": ("consistency", "same_input", "gates"),
        "same_input_depth": ("consistency", "same_input", "depth"),
        "relation_accuracy": ("relation_accuracy",),
        "relation_core_accuracy": ("relation_core_accuracy",),
        "wording_updates": ("corrections", "wording_updates"),
        "correction_drift_rate": ("corrections", "drift_rate"),
    }
    metrics = {}
    for name, path in paths.items():
        old, new = _report_metric(before, path), _report_metric(after, path)
        old_value = old.get("value") if isinstance(old, dict) else old
        new_value = new.get("value") if isinstance(new, dict) else new
        metrics[name] = {
            "before": old, "after": new,
            "delta": (None if old_value is None or new_value is None
                      or not isinstance(old_value, (int, float))
                      or not isinstance(new_value, (int, float))
                      else new_value - old_value),
        }
    old_cases, new_cases = _case_map(before), _case_map(after)
    old_fp_ids = {item.get("case_id") for item in
                  (before.get("include_precision", {}).get("false_positives") or [])}
    new_fp_ids = {item.get("case_id") for item in
                  (after.get("include_precision", {}).get("false_positives") or [])}
    cases = []
    fixed, new_fp, regressed = [], [], []
    for case_id in sorted(set(old_cases) | set(new_cases)):
        old, new = old_cases.get(case_id), new_cases.get(case_id)
        old_system = (old or {}).get("system") or {}
        new_system = (new or {}).get("system") or {}
        changes = [field for field in ("decision", "priority", "depth",
                                       "reading_verified", "relatedness")
                   if old_system.get(field) != new_system.get(field)]
        old_rules = old_system.get("rules") or {}
        new_rules = new_system.get("rules") or {}
        rule_changes = {rule: [old_rules.get(rule), new_rules.get(rule)]
                        for rule in sorted(set(old_rules) | set(new_rules))
                        if old_rules.get(rule) != new_rules.get(rule)}
        if old_system.get("decision") == "include" and new_system.get("decision") != "include":
            if old and _case_approved(old):
                regressed.append(case_id)
        old_fp = case_id in old_fp_ids
        new_fp_item = case_id in new_fp_ids
        if old_fp and not new_fp_item:
            fixed.append(case_id)
        if new_fp_item and not old_fp:
            new_fp.append(case_id)
        cases.append({
            "case_id": case_id,
            "before": {"decision": old_system.get("decision"),
                       "relatedness": old_system.get("relatedness"),
                       "recommendation": old_system.get("recommendation"),
                       "rules": old_rules},
            "after": {"decision": new_system.get("decision"),
                      "relatedness": new_system.get("relatedness"),
                      "recommendation": new_system.get("recommendation"),
                      "rules": new_rules},
            "changed": changes,
            "rule_changes": rule_changes,
            "db": (new or old or {}).get("db"),
        })
    return {
        "schema": "paperwatch-acceptance-diff/1",
        "before": before.get("generated"),
        "after": after.get("generated"),
        "metrics": metrics,
        "cases": cases,
        "fixed_false_positives": fixed,
        "new_false_positives": new_fp,
        "regressed_true_positives": regressed,
        "recall": {
            "before": before.get("include_precision", {}).get("recall"),
            "after": after.get("include_precision", {}).get("recall"),
        },
    }


def apply_scopes(store, specs):
    """Append a new topic revision carrying the supplied scope contracts."""
    results = []
    for spec in specs.get("topics", []):
        topic_id = spec["topic_id"]
        revision, topic = store.topic(topic_id)
        contracts = [ScopeContract.model_validate(item)
                     for item in spec.get("scope_contracts", [])]
        updated = topic.model_validate({**topic.model_dump(),
                                        "scope_contracts": [item.model_dump()
                                                            for item in contracts]})
        if updated.scope_contracts == topic.scope_contracts:
            results.append({"topic_id": topic_id, "changed": False,
                            "revision": revision})
            continue
        saved = store.save_topic(updated, topic_id, expected=revision)
        results.append({"topic_id": topic_id, "changed": True, **saved})
    return results


def memory_audit(db_path, topic=None):
    """Read-only audit of resolution provenance, corrections and depth regressions."""
    result = {"states": {"total": 0, "resolved": 0, "unproven": [], "legacy": []},
              "corrections": {}, "depth_regressions": []}
    with readonly(db_path) as db:
        sql = "SELECT run,topic,question_key,rq_id,state FROM research_state"
        params = ()
        if topic:
            sql += " WHERE topic=?"
            params = (topic,)
        for row in db.execute(sql, params):
            result["states"]["total"] += 1
            try:
                state = json.loads(row["state"])
            except (TypeError, ValueError):
                continue
            resolved = state.get("resolved_questions") or []
            if not resolved:
                continue
            result["states"]["resolved"] += len(resolved)
            fact_ids = state.get("resolved_fact_ids") or []
            if not fact_ids:
                result["states"]["unproven"].append({
                    "run": row["run"], "rq_id": row["rq_id"],
                    "questions": resolved})
            if not state.get("resolved_evidence"):
                result["states"]["legacy"].append({
                    "run": row["run"], "rq_id": row["rq_id"]})
        for row in db.execute("SELECT kind,COUNT(*) AS n FROM corrections "
                              "GROUP BY kind ORDER BY kind"):
            result["corrections"][row["kind"]] = row["n"]
        rows = db.execute("""
            SELECT r.topic,i.version,r.id AS run,r.started,ir.level,i.result
            FROM items i JOIN runs r ON r.id=i.run
            LEFT JOIN item_reading ir ON ir.run=i.run AND ir.version=i.version
            WHERE i.status='verified' ORDER BY r.topic,i.version,r.rowid
        """).fetchall()
        seen = set()
        for item in rows:
            key = (item["topic"], item["version"])
            if key in seen:
                continue
            history = [entry for entry in rows
                       if (entry["topic"], entry["version"]) == key]
            levels = [entry["level"] for entry in history]
            for index, level in enumerate(levels):
                if level == "fulltext" and any(
                        later == "abstract" for later in levels[index + 1:]):
                    seen.add(key)
                    result["depth_regressions"].append({
                        "topic": item["topic"], "version": item["version"],
                        "levels": levels})
                    break
    return result


def reclassify_corrections(db_path, labels):
    """Offline re-run of memory.candidates over stored corrections (read-only)."""
    result = {"rows": [], "confusion": {}, "counts": {}}
    with readonly(db_path) as db:
        rows = db.execute("""
            SELECT id,run,topic,question_key,version,kind,field,before,after
            FROM corrections ORDER BY rowid
        """).fetchall()
        for row in rows:
            if row["kind"] == "review":
                continue
            current = db.execute(
                "SELECT i.result,i.rowid AS rowid,ir.level AS level FROM items i "
                "LEFT JOIN item_reading ir ON ir.run=i.run AND ir.version=i.version "
                "WHERE i.run=? AND i.version=?", (row["run"], row["version"])).fetchone()
            if current is None:
                system_class = "unknown"
            else:
                after = json.loads(current["result"])
                prior_rows = []
                for candidate in db.execute("""
                    SELECT i.result,i.rowid AS rowid,ir.level AS level,m.question_key AS meta_key
                    FROM items i JOIN runs r ON r.id=i.run
                    LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version
                    LEFT JOIN item_reading ir ON ir.run=i.run AND ir.version=i.version
                    WHERE r.topic=? AND i.status='verified' AND i.rowid<?
                """, (row["topic"], current["rowid"])):
                    prior = json.loads(candidate["result"])
                    if (candidate["meta_key"] is not None
                            and candidate["meta_key"] != row["question_key"]):
                        continue
                    if paper_key(prior.get("paper", {}).get("version") or "") != paper_key(
                            row["version"]):
                        continue
                    prior_rows.append({"version": row["version"], "result": prior,
                                       "level": candidate["level"],
                                       "rowid": candidate["rowid"]})
                best = pick_best(prior_rows, key=lambda entry: paper_key(
                    entry["result"].get("paper", {}).get("version") or ""))
                before = next(iter(best.values()), {}).get("result")
                if before is None:
                    system_class = "unknown"
                else:
                    matched = None
                    for candidate in memory.candidates(before, after, row["version"]):
                        if (candidate["original"] == row["kind"]
                                and (candidate["field"] == row["field"]
                                     or candidate["field"].endswith("." + row["field"]))):
                            matched = candidate
                            break
                    system_class = matched["kind"] if matched else "unknown"
            human = ((labels.get("corrections") or {}).get(row["id"]) or {}).get("verdict")
            result["counts"][system_class] = result["counts"].get(system_class, 0) + 1
            key = f"{system_class}/{human or 'unlabeled'}"
            result["confusion"][key] = result["confusion"].get(key, 0) + 1
            result["rows"].append({
                "id": row["id"], "kind": row["kind"], "field": row["field"],
                "system_class": system_class, "human": human})
    return result


STAGE_SCHEMAS = {
    "topic_draft": TopicDraft, "triage": Triage, "analyze": Proposal,
    "verify": Verification, "compare": Comparison,
    "verify_comparison": ComparisonCheck, "matrix": MatrixDraft,
    "verify_matrix": MatrixCheck, "plan": PlannerDraft, "state": StateDraft,
    "expand": Expansion, "document_analysis": Analysis,
}


def repair_replay(path):
    """Replay stored raw responses through the deterministic repair pipeline.

    Read-only: it reports what the current code would fix without changing the
    database.  ``field_retry`` rows still need one extra request, so the
    projected retry rate counts them alongside unrepairable responses.
    """
    from .repair import group_errors
    result = {"schema": "paperwatch-repair-replay/1", "generated": now_iso(),
              "total": 0, "ok": 0, "malformed": 0, "valid": 0, "repaired": 0,
              "draft_only": 0, "field_retry_eligible": 0, "unrepairable": 0,
              "field_retry_rows": 0, "skipped": 0, "by_stage": {}, "repairs": {}}
    with readonly(path) as db:
        if not has_table(db, "model_responses"):
            return result
        rows = db.execute("SELECT stage,status,raw,finish_reason,detail FROM model_responses "
                          "ORDER BY rowid").fetchall()
    for row in rows:
        schema = STAGE_SCHEMAS.get(row["stage"])
        if schema is None:
            result["skipped"] += 1
            continue
        if row["status"] == "ok" and row["detail"] == "field_retry":
            # A field-retry response only contains the repaired top-level
            # fields; replaying it against the full stage schema is meaningless.
            result["field_retry_rows"] += 1
            continue
        result["total"] += 1
        stage = result["by_stage"].setdefault(row["stage"], {
            "total": 0, "ok": 0, "malformed": 0, "valid": 0, "repaired": 0,
            "draft_only": 0, "field_retry_eligible": 0, "unrepairable": 0})
        stage["total"] += 1
        status = row["status"]
        if status == "ok":
            result["ok"] += 1
            stage["ok"] += 1
        elif status == "malformed":
            result["malformed"] += 1
            stage["malformed"] += 1
        parsed, draft, logs, invalid = validate_or_repair(
            row["raw"], schema, allow_close=(row["finish_reason"] != "length"))
        for entry in logs:
            key = entry.split("@", 1)[0].split(":", 1)[0]
            result["repairs"][key] = result["repairs"].get(key, 0) + 1
        if parsed is not None:
            result["valid"] += 1
            stage["valid"] += 1
            if status == "malformed":
                result["repaired"] += 1
                stage["repaired"] += 1
        elif draft is not None:
            result["draft_only"] += 1
            stage["draft_only"] += 1
            grouped = group_errors(invalid.errors()) if invalid is not None else {}
            fields = [name for name in grouped if name and name in schema.model_fields]
            if 1 <= len(fields) <= 2 and len(grouped) == len(fields):
                result["field_retry_eligible"] += 1
                stage["field_retry_eligible"] += 1
            else:
                result["unrepairable"] += 1
                stage["unrepairable"] += 1
        else:
            result["unrepairable"] += 1
            stage["unrepairable"] += 1
    total = result["total"]
    result["retry_before"] = round(result["malformed"] / total, 4) if total else 0
    needs_retry = result["malformed"] - result["repaired"]
    result["retry_after"] = round(needs_retry / total, 4) if total else 0
    return result


def reliability_report(path):
    """Summarize schema, transport, PDF and accounting health of one database."""
    data = {"schema": "paperwatch-reliability/1", "generated": now_iso(),
            "responses": {}, "events": {}, "parse": {},
            "requests": {"total": 0, "by_status": {}, "by_basis": {},
                         "reserved": "0", "charged": "0", "actual": "0",
                         "estimated": "0", "unused": "0", "unknown": "0"},
            "documents": {"analyses": 0, "completed": 0, "partial": 0,
                          "error": 0, "with_coverage": 0, "failed_chunks": 0}}
    with readonly(path) as db:
        if has_table(db, "model_responses"):
            for row in db.execute("SELECT status,error_class,COUNT(*) AS n "
                                  "FROM model_responses GROUP BY status,error_class"):
                data["responses"][f"{row['status']}/{row['error_class'] or 'none'}"] = row["n"]
        if has_table(db, "events"):
            for row in db.execute(
                    "SELECT stage,json_extract(data,'$.status') AS status,COUNT(*) AS n "
                    "FROM events WHERE stage IN ('parse_pdf','schema_rejected','schema_retry',"
                    "'schema_repaired','field_retry','transport_retry','fulltext_partial',"
                    "'response_store_failed') GROUP BY stage,status"):
                data["events"][f"{row['stage']}/{row['status'] or 'none'}"] = row["n"]
            for row in db.execute("SELECT data FROM events WHERE stage='parse_pdf' "
                                  "AND json_extract(data,'$.status')='ok'"):
                parsed = json.loads(row["data"])
                if parsed.get("failed_pages"):
                    data["parse"]["with_failed_pages"] = data["parse"].get(
                        "with_failed_pages", 0) + 1
                if parsed.get("text_capped"):
                    data["parse"]["text_capped"] = data["parse"].get("text_capped", 0) + 1
        if has_table(db, "requests"):
            for row in db.execute("SELECT status,usage FROM requests"):
                try:
                    usage = json.loads(row["usage"]) if row["usage"] else {}
                except (TypeError, ValueError):
                    usage = {}
                if not isinstance(usage, dict):
                    usage = {}
                basis = usage.get("basis") or ("actual" if "input" in usage
                                               else "remote_unknown"
                                               if row["status"] == "remote_status_unknown"
                                               else "estimated")
                data["requests"]["total"] += 1
                data["requests"]["by_status"][row["status"]] = \
                    data["requests"]["by_status"].get(row["status"], 0) + 1
                data["requests"]["by_basis"][basis] = \
                    data["requests"]["by_basis"].get(basis, 0) + 1
            summary = store_accounting(db)
            data["requests"].update(summary)
        if has_table(db, "document_analyses") and has_table(db, "runs"):
            for row in db.execute("SELECT r.status,a.result FROM document_analyses a "
                                  "JOIN runs r ON r.id=a.run"):
                data["documents"]["analyses"] += 1
                status = row["status"] if row["status"] in ("completed", "partial", "error") else "error"
                data["documents"][status] += 1
                if not row["result"]:
                    continue
                try:
                    result = json.loads(row["result"])
                except (TypeError, ValueError):
                    continue
                coverage = result.get("coverage") or {}
                if coverage:
                    data["documents"]["with_coverage"] += 1
                    data["documents"]["failed_chunks"] += len(coverage.get("failed_chunks") or [])
    return data


def store_accounting(db):
    """Aggregate the request ledger for a whole database (read-only)."""
    zero = Decimal(0)
    totals = {"total": 0, "by_status": {}, "by_basis": {},
              "reserved": zero, "charged": zero, "actual": zero,
              "unused": zero, "unknown": zero}

    def money(value):
        try:
            return Decimal(str(value if value is not None else "0"))
        except Exception:
            return zero

    for row in db.execute("SELECT status,reserved,cost,usage FROM requests"):
        totals["total"] += 1
        totals["by_status"][row["status"]] = totals["by_status"].get(row["status"], 0) + 1
        usage = {}
        try:
            usage = json.loads(row["usage"]) if row["usage"] else {}
        except (TypeError, ValueError):
            usage = {}
        if not isinstance(usage, dict):
            usage = {}
        basis = usage.get("basis") or ("actual" if "input" in usage
                                       else "remote_unknown"
                                       if row["status"] == "remote_status_unknown"
                                       else "estimated")
        totals["by_basis"][basis] = totals["by_basis"].get(basis, 0) + 1
        totals["reserved"] += money(row["reserved"])
        cost = money(row["cost"])
        totals["charged"] += cost
        if basis == "actual":
            totals["actual"] += cost
            totals["unused"] += max(zero, money(row["reserved"]) - cost)
        elif basis == "remote_unknown":
            totals["unknown"] += cost
    totals["estimated"] = totals["charged"] - totals["actual"]
    return {key: ("0" if value == 0 else str(value)) if isinstance(value, Decimal)
            else value for key, value in totals.items()}


async def run_document(db, topic_id, pdf_path, times=5, budget="0.05"):
    """Run repeated analyses of one local PDF (page-chunked when possible)."""
    store = Store(db)
    service = Application(store)
    revision, topic = store.topic(topic_id)
    raw = Path(pdf_path).read_bytes()
    payload = ImportNote(filename=Path(pdf_path).name,
                         content=base64.b64encode(raw).decode("ascii"),
                         budget=budget)
    first = await import_file(service, topic_id, revision, topic, payload)
    document = first["id"]
    results = []
    for attempt in range(1, times + 1):
        if attempt == 1 and first.get("run_id"):
            run = first["run_id"]
        else:
            created = submit_document(service, topic_id, revision, topic,
                                      DocumentBudget(budget=budget), document)
            run = created.get("run_id")
            if not run:
                raise SystemExit(f"Document analysis did not start: {created}")
        task = service.tasks.get(run)
        if task is not None:
            await asyncio.wait_for(task, timeout=1800)
        status = store.rows("SELECT status FROM runs WHERE id=?", (run,))[0]["status"]
        analysis = store.rows("SELECT result,error FROM document_analyses WHERE run=?",
                              (run,))[0]
        result = json.loads(analysis["result"]) if analysis["result"] else None
        requests = store.rows("SELECT cost FROM requests WHERE run=?", (run,))
        cost = sum((Decimal(row["cost"]) for row in requests), Decimal(0))
        results.append({
            "attempt": attempt, "run": run, "status": status,
            "error": analysis["error"], "requests": len(requests),
            "cost": str(cost),
            "coverage": (result or {}).get("coverage"),
            "scope": (result or {}).get("scope"),
            "accounting": store.accounting(run),
        })
    return {"document": document, "runs": results}


async def run_live(db, topic_id, times=1, use_fixture=False):
    """Sequential live rounds for a two-round memory audit."""
    store = Store(db)
    running = store.rows("SELECT id FROM runs WHERE status='running'")
    if running:
        raise SystemExit("Another run is active; stop it before live")
    service = Application(store)
    results = []
    for attempt in range(1, times + 1):
        run = service.start(topic_id, "live", use_fixture=use_fixture)
        task = service.tasks.get(run)
        if task is not None:
            await asyncio.wait_for(task, timeout=1800)
        else:
            while True:
                rows = store.rows("SELECT status FROM runs WHERE id=?", (run,))
                if not rows or rows[0]["status"] != "running":
                    break
                await asyncio.sleep(2)
        rows = store.rows("SELECT status,started,ended FROM runs WHERE id=?", (run,))
        requests = store.rows("SELECT status,cost FROM requests WHERE run=?", (run,))
        states = store.rows("SELECT state FROM research_state WHERE run=?", (run,))
        resolved = sum(len((json.loads(row["state"]).get("resolved_questions") or []))
                       for row in states)
        corrections = store.rows("SELECT kind,COUNT(*) AS n FROM corrections "
                                 "WHERE run=? GROUP BY kind", (run,))
        results.append({
            "attempt": attempt, "run": run,
            "status": rows[0]["status"] if rows else None,
            "started": rows[0]["started"] if rows else None,
            "ended": rows[0]["ended"] if rows else None,
            "requests": len(requests),
            "cost": str(sum((Decimal(str(item["cost"] or "0"))
                             for item in requests), Decimal(0))),
            "errors": sum(1 for item in requests if item["status"] != "ok"),
            "resolved": resolved,
            "corrections": {row["kind"]: row["n"] for row in corrections},
        })
    return results


async def rerun(db, topic_id, version, times=1, fresh=False, use_fixture=False):
    """Run the same paper through retry mode sequentially for consistency data."""
    store = Store(db)
    running = store.rows("SELECT id FROM runs WHERE status='running'")
    if running:
        raise SystemExit("Another run is active; stop it before rerunning")
    service = Application(store)
    results = []
    for attempt in range(1, times + 1):
        if fresh:
            store.execute("DELETE FROM stage_checkpoint WHERE version=? AND topic=?",
                          (version, topic_id))
        run = service.start(topic_id, "retry", version, use_fixture=use_fixture)
        task = service.tasks.get(run)
        if task is not None:
            await asyncio.wait_for(task, timeout=1800)
        else:
            while True:
                rows = store.rows("SELECT status FROM runs WHERE id=?", (run,))
                if not rows or rows[0]["status"] != "running":
                    break
                await asyncio.sleep(2)
        rows = store.rows("SELECT status,started,ended FROM runs WHERE id=?", (run,))
        item = store.rows("SELECT status,result FROM items WHERE run=? AND version=?",
                          (run, version))
        result = json.loads(item[0]["result"]) if item else {}
        requests = store.rows("SELECT status,cost FROM requests WHERE run=?", (run,))
        results.append({
            "attempt": attempt, "run": run,
            "status": rows[0]["status"] if rows else None,
            "started": rows[0]["started"] if rows else None,
            "ended": rows[0]["ended"] if rows else None,
            "item_status": item[0]["status"] if item else None,
            "decision": result.get("decision"),
            "priority": result.get("priority"),
            "depth": (result.get("reading") or {}).get("level"),
            "requests": len(requests),
            "cost": str(sum((Decimal(str(item["cost"] or "0"))
                             for item in requests), Decimal(0))),
            "errors": sum(1 for item in requests if item["status"] != "ok"),
        })
    return results


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--db", default="data/evaluation.sqlite3")
    parser.add_argument("--language", choices=("zh-CN", "en"), default="zh-CN",
                        help="Language for generated prose and reading briefs")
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
    labels.add_argument("run", nargs="?")
    labels.add_argument("--cases", type=Path)
    labels.add_argument("--snapshot", type=Path)
    labels.add_argument("--out", type=Path)
    freeze = actions.add_parser("freeze")
    freeze.add_argument("--db-root", default="data/phase0")
    freeze.add_argument("--selection", type=Path, required=True)
    freeze.add_argument("--out", type=Path, required=True)
    snapshot = actions.add_parser("snapshot")
    snapshot.add_argument("--cases", type=Path, required=True)
    snapshot.add_argument("--db-root", default="data/phase0")
    snapshot.add_argument("--out", type=Path, required=True)
    baseline = actions.add_parser("baseline")
    baseline.add_argument("--cases", type=Path, required=True)
    baseline.add_argument("--labels", type=Path, required=True)
    baseline.add_argument("--snapshot", type=Path, required=True)
    baseline.add_argument("--out", type=Path)
    baseline.add_argument("--confirmed-only", action="store_true")
    diff_parser = actions.add_parser("diff")
    diff_parser.add_argument("--before", type=Path, required=True)
    diff_parser.add_argument("--after", type=Path, required=True)
    diff_parser.add_argument("--out", type=Path)
    rerun_parser = actions.add_parser("rerun")
    rerun_parser.add_argument("topic")
    rerun_parser.add_argument("version")
    rerun_parser.add_argument("--times", type=int, default=1)
    rerun_parser.add_argument("--fresh", action="store_true")
    rerun_parser.add_argument("--fixture", action="store_true")
    rerun_parser.add_argument("--out", type=Path)
    apply_parser = actions.add_parser("apply-scopes")
    apply_parser.add_argument("--scopes", type=Path, required=True)
    apply_parser.add_argument("--out", type=Path)
    memory_parser = actions.add_parser("memory")
    memory_parser.add_argument("--topic")
    memory_parser.add_argument("--out", type=Path)
    reclassify_parser = actions.add_parser("reclassify-corrections")
    reclassify_parser.add_argument("--labels", type=Path, required=True)
    reclassify_parser.add_argument("--out", type=Path)
    live_parser = actions.add_parser("live")
    live_parser.add_argument("--topic", required=True)
    live_parser.add_argument("--times", type=int, default=1)
    live_parser.add_argument("--fixture", action="store_true")
    live_parser.add_argument("--out", type=Path)
    responses = actions.add_parser("responses")
    responses.add_argument("run")
    responses.add_argument("--status")
    responses.add_argument("--raw", action="store_true")
    repair_parser = actions.add_parser("repair")
    repair_parser.add_argument("--out", type=Path)
    reliability_parser = actions.add_parser("reliability")
    reliability_parser.add_argument("--out", type=Path)
    document_parser = actions.add_parser("document")
    document_parser.add_argument("--topic", required=True)
    document_parser.add_argument("--pdf", type=Path, required=True)
    document_parser.add_argument("--times", type=int, default=5)
    document_parser.add_argument("--budget", default="0.05")
    document_parser.add_argument("--out", type=Path)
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
    language.set(args.language)
    if args.command == "manifest":
        papers = {paper.version: paper.model_dump() for path in args.atom
                  for paper in parse_feed(path.read_bytes())}
        print(json.dumps(list(papers.values()), indent=2, ensure_ascii=True))
        return
    if args.command == "freeze":
        save_json(args.out, freeze_cases(args.db_root, load_json(args.selection)))
        return
    if args.command == "snapshot":
        save_json(args.out, snapshot_cases(load_json(args.cases), args.db_root))
        return
    if args.command == "baseline":
        data = baseline_metrics(load_json(args.cases), load_json(args.labels),
                                load_json(args.snapshot),
                                only_confirmed=args.confirmed_only)
        if args.out:
            save_json(args.out, data)
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return
    if args.command == "diff":
        data = diff_reports(load_json(args.before), load_json(args.after))
        if args.out:
            save_json(args.out, data)
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return
    if args.command == "labels" and args.cases:
        if not args.snapshot:
            parser.error("labels --cases needs --snapshot")
        skeleton = label_skeleton_cases(load_json(args.cases), load_json(args.snapshot))
        if args.out:
            save_json(args.out, skeleton)
        else:
            print(json.dumps(skeleton, indent=2, ensure_ascii=False))
        return
    if args.command == "responses":
        path = Path(args.db)
        if not path.exists():
            raise SystemExit(f"Unknown database: {path}")
        with readonly(path) as db:
            if not has_table(db, "model_responses"):
                return
            sql = "SELECT * FROM model_responses WHERE run=?"
            params = [args.run]
            if args.status:
                sql += " AND status=?"
                params.append(args.status)
            sql += " ORDER BY rowid"
            for row in db.execute(sql, params):
                item = {key: row[key] for key in ("request", "stage", "status",
                                                  "error_class", "detail",
                                                  "finish_reason", "truncated",
                                                  "created")}
                if args.raw:
                    item["raw"] = row["raw"]
                else:
                    item["raw_chars"] = len(row["raw"] or "")
                print(json.dumps(item, ensure_ascii=False))
        return
    if args.command == "memory":
        data = memory_audit(args.db, args.topic)
        if args.out:
            save_json(args.out, data)
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return
    if args.command == "reclassify-corrections":
        data = reclassify_corrections(args.db, load_json(args.labels))
        if args.out:
            save_json(args.out, data)
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return
    if args.command == "repair":
        data = repair_replay(args.db)
        if args.out:
            save_json(args.out, data)
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return
    if args.command == "reliability":
        data = reliability_report(args.db)
        if args.out:
            save_json(args.out, data)
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return
    if args.command == "document":
        load_dotenv()
        data = asyncio.run(run_document(args.db, args.topic, args.pdf,
                                        args.times, args.budget))
        if args.out:
            save_json(args.out, data)
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return
    store = Store(args.db)
    if args.command == "live":
        load_dotenv()
        data = {"runs": asyncio.run(run_live(args.db, args.topic, args.times,
                                              args.fixture))}
        if args.out:
            save_json(args.out, data)
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return
    if args.command == "apply-scopes":
        data = {"topics": apply_scopes(store, load_json(args.scopes))}
        if args.out:
            save_json(args.out, data)
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return
    if args.command == "rerun":
        load_dotenv()
        data = {"runs": asyncio.run(rerun(args.db, args.topic, args.version,
                                          args.times, args.fresh, args.fixture))}
        if args.out:
            save_json(args.out, data)
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return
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
        if not args.run:
            parser.error("labels needs a run or --cases")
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
