import re

from .i18n import tr
from .domain import READING_FIELDS, MatrixCheck, MatrixDraft
from .research import reserve
from .storage import (current_questions, paper_key, question_key, reading_level,
                      reading_present)
from .tools import Auth, ToolError

MATRIX_SCHEMA = 1
MAX_ROWS = 10
MAX_FACTS = 24
HISTORY_LIMIT = 4
CARD_TEXT_CAP = 220
FIELD_EVIDENCE_PAGES = 4


def field_value(reading, name):
    fields = reading.get("fields") if isinstance(reading, dict) else None
    field = fields.get(name) if isinstance(fields, dict) else None
    return field if isinstance(field, dict) else {}


def cells(reading):
    out = {}
    for name in READING_FIELDS:
        field = field_value(reading, name)
        pages = sorted({e["page_index"] + 1 for e in field.get("evidence", [])
                        if isinstance(e, dict) and isinstance(e.get("page_index"), int)})
        out[name] = {"text": field.get("text") or None,
                     "status": field.get("status") or "uncited",
                     "fact_ids": list(field.get("fact_ids") or []),
                     "pages": pages[:FIELD_EVIDENCE_PAGES]}
    return out


def supported_rqs(result):
    relatedness = result.get("relatedness") or {}
    relevant = {match.get("id") for match in result.get("relevance", [])
                if isinstance(match, dict) and match.get("verdict") == "supported"}
    if not relatedness:
        return relevant
    return {rq_id for rq_id, relation in relatedness.items()
            if relation == "core" or (relation == "legacy" and rq_id in relevant)}


def row_for(result, role, reading=None, run=None):
    paper = result.get("paper") or {}
    card = reading if reading is not None else result.get("reading")
    recommendation = result.get("recommendation") or {}
    return {"version": paper.get("version"), "title": paper.get("title", ""),
            "role": role, "decision": result.get("decision"),
            "priority": result.get("priority"), "run": run, "cells": cells(card),
            "relatedness": result.get("relatedness"),
            "abstract_only": recommendation.get("abstract_only")}


def missing_fields(row):
    return [name for name in READING_FIELDS if not row["cells"][name].get("text")]


def deterministic_boundaries(matrix):
    coverage = matrix["coverage"]
    matrix_rows = coverage.get("matrix_rows", coverage["fulltext"])
    return [
        {"id": "global:boundary-0", "kind": "coverage", "fact_ids": [],
         "text": (tr("本轮共有 {0} 篇全文核查（发现 {1}、种子 {2}、历史 {3}）；当前 RQ 矩阵纳入 {4} 篇，另有 {5} 篇仅有摘要卡片，未参与单元格比较。",
             coverage['fulltext'],
             coverage['findings'],
             coverage['seeds'],
             coverage['history'],
             matrix_rows,
             coverage['abstract']))},
        {"id": "global:boundary-1", "kind": "evidence", "fact_ids": [],
         "text": tr("单元格来自各论文已核查的阅读卡片；未核实或未引用字段保留原文，但不作为差异结论的依据。")},
        {"id": "global:boundary-2", "kind": "comparability", "fact_ids": [],
         "text": tr("不同论文的任务、数据集、预算与评测设置可能不同，本表不对数值结果做排名或直接比较。")},
        {"id": "global:boundary-3", "kind": "uncertainty", "fact_ids": [],
         "text": tr("判断与建议只基于本轮已访问的证据和本轮启动时冻结的历史快照；未覆盖的文献不代表不存在。")},
    ]


def assemble(topic, rows, history_rows, snapshot):
    verified = [row for row in rows if row["status"] == "verified"]
    fulltext = [row for row in verified
                if (row["result"].get("reading") or {}).get("level") == "fulltext"
                and reading_present(row["result"].get("reading"))]
    abstract = [row for row in rows
                if (row["result"].get("reading") or {}).get("level") == "abstract"]
    questions = []
    rank = {"include": 0, "review": 1, "skip": 2}

    for question in topic.questions:
        current = []
        for row in fulltext:
            if question.rq_id in supported_rqs(row["result"]):
                role = "seed" if row["result"].get("origin") == "seed" else "finding"
                current.append(row_for(row["result"], role))
        current.sort(key=lambda row: (
            0 if row["role"] == "finding" else 1,
            rank.get(row["decision"], 3),
            0 if row["priority"] == "high" else 1,
            row["version"] or ""))
        history = [row_for(item["result"], "history", item["reading"], item["run"])
                   for item in history_rows
                   if question.rq_id in supported_rqs(item["result"])]

        selected = (current + history)[:MAX_ROWS]
        related = [row for row in verified
                   if question.rq_id in supported_rqs(row["result"])]
        abstract_related = sum(
            (row["result"].get("reading") or {}).get("level") == "abstract"
            for row in related)
        status = ("no_papers" if not selected and not abstract_related else
                  "abstract_only" if not selected else
                  "single" if len(selected) == 1 else "unavailable")
        question_entry = {
            "rq_id": question.rq_id,
            "text": question.text,
            "status": status,
            "coverage": {
                "fulltext": len(selected),
                "findings": sum(row["role"] == "finding" for row in selected),
                "seeds": sum(row["role"] == "seed" for row in selected),
                "history": sum(row["role"] == "history" for row in selected),
                "abstract_related": abstract_related,
                "without_card": sum(not reading_present(row["result"].get("reading"))
                                    for row in related),
                "missing_fields": {row["version"]: missing_fields(row)
                                   for row in selected if missing_fields(row)},
            },
            "rows": selected,
            "synthesis": {"status": "skipped", "judgment": None,
                          "deltas": [], "advice": [], "boundaries": []},
        }
        questions.append(question_entry)

    current_versions = {row["version"] for row in fulltext}
    history_versions = {item["version"] for item in history_rows}
    fulltext_versions = current_versions | history_versions
    band = {}
    for row in abstract:
        version = (row["result"].get("paper") or {}).get("version")
        if version and version not in band and version not in fulltext_versions:
            band[version] = row_for(row["result"], "abstract")
    abstract_band = sorted(band.values(),
                           key=lambda row: (rank.get(row["decision"], 3),
                                            row["version"] or ""))

    coverage = {
        "fulltext": len(fulltext_versions),
        "findings": sum(row["result"].get("origin") != "seed" for row in fulltext),
        "seeds": sum(row["result"].get("origin") == "seed" for row in fulltext),
        "history": len(history_versions),
        "abstract": len(abstract_band),
        "pending": sum(row["status"] != "verified" for row in rows),
        "history_facts": len(snapshot),
    }
    coverage["matrix_rows"] = len({row["version"] for entry in questions
                                   for row in entry["rows"]})
    matrix = {"schema": MATRIX_SCHEMA, "status": "empty",
              "questions": questions, "abstract_band": abstract_band,
              "coverage": coverage, "boundaries": [], "fact_index": {},
              "summary": {}}
    matrix["boundaries"] = deterministic_boundaries(matrix)
    return matrix


def _verdicts(entries, prefix, count):
    expected = {f"{prefix}-{i}": i for i in range(count)}
    by_id, invalid = {}, set()
    for entry in entries:
        if entry.id not in expected or entry.id in by_id:
            invalid.add(entry.id)
        else:
            by_id[entry.id] = entry.verdict
    return {index: "insufficient" if ref in invalid else
            by_id.get(ref, "insufficient")
            for ref, index in expected.items()}


def _has_field(row, name):
    return bool((row["cells"].get(name) or {}).get("text"))


def _filter_draft(gateway, question, draft, pref, fref):
    dropped = []

    def paper_ref(value):
        if value in pref:
            return value
        for ref, row in pref.items():
            if value in {row.get("version"), row.get("title")}:
                return ref
        return None

    def fact_ref(value):
        if value in fref:
            return value
        for ref, item in fref.items():
            if value == (item[0].get("id")):
                return ref
        return None

    judgment = None
    order = [paper_ref(ref) for ref in draft.judgment.reading_order]
    facts = [fact_ref(ref) for ref in draft.judgment.fact_ids]
    if (all(order) and all(facts) and len(order) == len(set(order))):
        judgment = draft.judgment.model_copy(update={"reading_order": order,
                                                     "fact_ids": facts})
    else:
        dropped.append(("judgment", "invalid_ref"))

    deltas = []
    for index, item in enumerate(draft.deltas):
        papers = [paper_ref(ref) for ref in item.paper_ids]
        facts = [fact_ref(ref) for ref in item.fact_ids]
        if (all(papers) and all(facts) and len(papers) == len(set(papers))
                and all(_has_field(pref[ref], item.field) for ref in papers)):
            deltas.append(item.model_copy(update={"paper_ids": papers,
                                                  "fact_ids": facts}))
        else:
            dropped.append((f"delta-{index}", "invalid_ref"))

    advice = []
    for index, item in enumerate(draft.advice):
        papers = [paper_ref(ref) for ref in item.paper_ids]
        facts = [fact_ref(ref) for ref in item.fact_ids]
        if (all(papers) and all(facts) and len(papers) == len(set(papers))):
            advice.append(item.model_copy(update={"paper_ids": papers,
                                                  "fact_ids": facts}))
        else:
            dropped.append((f"advice-{index}", "invalid_ref"))

    boundaries = []
    for index, item in enumerate(draft.boundaries):
        facts = [fact_ref(ref) for ref in item.fact_ids]
        if all(facts):
            boundaries.append(item.model_copy(update={"fact_ids": facts}))
        else:
            dropped.append((f"boundary-{index}", "invalid_ref"))

    for index, reason in dropped:
        gateway.event("matrix_dropped", rq_id=question.rq_id, index=index, reason=reason)
    return judgment, deltas, advice, boundaries


async def synthesize(gateway, question, rows, version_results, coverage):
    def empty(status):
        return {"status": status, "judgment": None, "deltas": [],
                "advice": [], "boundaries": []}

    if not reserve(gateway, 2, 10):
        gateway.event("matrix_unavailable", rq_id=question.rq_id, reason="budget")
        return empty("unavailable")

    pref = {f"p{i}": row for i, row in enumerate(rows)}
    pool, seen = [], set()
    for index, row in enumerate(rows):
        result = version_results.get(row["version"], {})
        cell_ids = {fid for cell in row["cells"].values()
                    for fid in cell.get("fact_ids", [])}
        facts = sorted(result.get("facts", []),
                       key=lambda fact: 0 if fact.get("id") in cell_ids else 1)
        for fact in facts:
            fact_id = fact.get("id")
            if not fact_id or fact_id in seen:
                continue
            seen.add(fact_id)
            pool.append((fact, row, f"p{index}", row["version"]))
            if len(pool) >= MAX_FACTS:
                break
        if len(pool) >= MAX_FACTS:
            break
    fref = {f"f{i}": item for i, item in enumerate(pool)}

    payload = {
        "question": question.model_dump(),
        "papers": [{"id": f"p{i}", "version": row["version"], "title": row["title"],
                    "role": row["role"], "decision": row["decision"],
                    "priority": row["priority"],
                    "cells": {name: {"text": (cell.get("text") or "")[:CARD_TEXT_CAP],
                                     "status": cell.get("status")}
                              for name, cell in row["cells"].items()}}
                   for i, row in enumerate(rows)],
        "facts": [{"id": f"f{i}", "paper": item[2],
                   "statement": item[0].get("statement", "")[:CARD_TEXT_CAP],
                   "decision_basis": bool(item[0].get("decision_basis"))}
                  for i, item in enumerate(pool)],
        "coverage": coverage,
    }
    ids = ("Paper ids: " + ", ".join(pref) + ". Fact ids: " + ", ".join(fref) + ".")
    instruction = (
        "Compare the supplied papers for one research question. Use only the supplied "
        "reading cards and facts; do not infer numbers, rankings or results the cards do "
        "not state. Produce: (1) one judgment with a reading order that prefers current "
        "findings (history rows are baselines) and cites fact ids; (2) same-field "
        "cross-paper deltas only when both papers' cards state that field, citing fact ids; "
        "A difference must identify an explicit contrast on the same attribute; two "
        "descriptions of a shared mechanism are not evidence of different mechanisms. "
        "Do not infer that a feature is absent merely because one excerpt omits it. "
        "When the contrast is unclear, omit the delta and describe the uncertainty. "
        "(3) reading or replication advice, each with at least one condition and one "
        "unknown; (4) boundaries about coverage, evidence, comparability or uncertainty. "
        "Copy the supplied p/f ids exactly. Use paper titles in prose and do not "
        "mention p/f ids outside their id fields. A card field whose status is not "
        "verified is not established evidence. Do not compare performance across "
        "unmatched settings. " + ids)
    simplify_note = (
        " The previous draft could not be verified. Keep at most one delta that is directly "
        "stated by both cards, and one advice that depends on it. Drop anything the cards "
        "and facts do not state.")

    async def round_trip(simplify):
        draft = await gateway.ask("matrix", instruction + (simplify_note if simplify else ""),
                                  payload, MatrixDraft)
        judgment, deltas, advice, boundaries = _filter_draft(
            gateway, question, draft, pref, fref)
        gateway.event("matrix_draft", rq_id=question.rq_id,
                      judgment=bool(judgment), deltas=len(deltas),
                      advice=len(advice), boundaries=len(boundaries))
        if not (judgment or deltas or advice or boundaries):
            return empty("insufficient"), {}, {}, {}, {}

        check_payload = {
            **payload,
            "draft": {
                "judgment": ({"id": "judgment", **judgment.model_dump()}
                             if judgment else None),
                "deltas": [{"id": f"delta-{i}", **item.model_dump()}
                           for i, item in enumerate(deltas)],
                "advice": [{"id": f"advice-{i}", **item.model_dump()}
                           for i, item in enumerate(advice)],
                "boundaries": [{"id": f"boundary-{i}", **item.model_dump()}
                               for i, item in enumerate(boundaries)],
            },
        }
        check_instruction = (
            "Independently check every item in the draft against the supplied cards and "
            "facts. Return exactly one verdict per exact item ID: judgment (when present), "
            "delta-i, advice-i and boundary-i. A reading order must be supported by the "
            "cards and cited facts. A delta requires two named papers whose cards both "
            "state the field and facts that support the stated difference. Check the "
            "contrast itself, not just each paper's individual description: reject a "
            "claimed difference when both excerpts are compatible with the same mechanism "
            "or one side simply omits the detail. Advice must "
            "have a conditional and an unknown consistent with the facts. A boundary must "
            "be grounded in the coverage or evidence. Mark unsupported or overbroad items "
            "insufficient; do not invent IDs.")
        check = await gateway.ask("verify_matrix", check_instruction, check_payload, MatrixCheck)
        expected = {f"delta-{i}" for i in range(len(deltas))}
        expected |= {f"advice-{i}" for i in range(len(advice))}
        expected |= {f"boundary-{i}" for i in range(len(boundaries))}

        def aligned(value):
            if judgment is not None and (value.judgment is None
                                         or value.judgment.id != "judgment"):
                return False
            for entries, prefix, count in ((value.deltas, "delta", len(deltas)),
                                           (value.advice, "advice", len(advice)),
                                           (value.boundaries, "boundary", len(boundaries))):
                ids = [entry.id for entry in entries]
                if len(ids) != len(set(ids)) or set(ids) != {
                        f"{prefix}-{i}" for i in range(count)}:
                    return False
            return True

        if not aligned(check) and reserve(gateway, 2, 8):
            gateway.event("matrix_verdict_alignment", rq_id=question.rq_id,
                          expected=sorted(expected),
                          got=sorted([entry.id for entry in check.deltas]
                                     + [entry.id for entry in check.advice]
                                     + [entry.id for entry in check.boundaries]))
            retry_instruction = (
                check_instruction + " The previous response did not list exactly the "
                f"required IDs. Required IDs: judgment={judgment is not None}, "
                f"{sorted(expected) or 'none'}. Use empty arrays when there are none.")
            check = await gateway.ask("verify_matrix", retry_instruction,
                                      check_payload, MatrixCheck)

        judgment_ok = (judgment is not None and check.judgment is not None
                       and check.judgment.id == "judgment"
                       and check.judgment.verdict == "supported")
        delta_verdicts = _verdicts(check.deltas, "delta", len(deltas))
        advice_verdicts = _verdicts(check.advice, "advice", len(advice))
        boundary_verdicts = _verdicts(check.boundaries, "boundary", len(boundaries))
        kept_deltas = {i for i, verdict in delta_verdicts.items() if verdict == "supported"}
        kept_advice = {i for i, verdict in advice_verdicts.items() if verdict == "supported"}
        kept_boundaries = {i for i, verdict in boundary_verdicts.items()
                           if verdict == "supported"}
        gateway.event("matrix_verdicts", rq_id=question.rq_id,
                      judgment=judgment_ok, deltas=delta_verdicts,
                      advice=advice_verdicts, boundaries=boundary_verdicts)
        return {
            "status": "", "judgment": judgment, "deltas": deltas, "advice": advice,
            "boundaries": boundaries,
        }, delta_verdicts, advice_verdicts, boundary_verdicts, {
            "judgment": judgment_ok, "deltas": kept_deltas, "advice": kept_advice,
            "boundaries": kept_boundaries,
        }

    result, _, _, _, kept = await round_trip(False)
    if (result.get("status") != "insufficient"
            and not (kept["judgment"] or kept["deltas"] or kept["advice"])
            and reserve(gateway, 2, 10)):
        gateway.event("matrix_simplify_retry", rq_id=question.rq_id)
        simple = await round_trip(True)
        if simple[0].get("status") != "insufficient" and (
                simple[4]["judgment"] or simple[4]["deltas"] or simple[4]["advice"]):
            result = simple[0]
            kept = simple[4]

    if result.get("status") == "insufficient":
        return empty("insufficient")

    judgment = result["judgment"] if kept["judgment"] else None
    deltas = [item for i, item in enumerate(result["deltas"]) if i in kept["deltas"]]
    advice = [item for i, item in enumerate(result["advice"]) if i in kept["advice"]]
    boundaries = [item for i, item in enumerate(result["boundaries"])
                  if i in kept["boundaries"]]

    final_judgment = None

    def clean(text):
        """Resolve short paper refs in prose and drop raw fact refs."""
        text = re.sub(r"\bf\d+\b", "", str(text))

        def paper(match):
            row = pref.get(match.group(0))
            return row["title"] if row else match.group(0)

        return " ".join(re.sub(r"\bp\d+\b", paper, text).split())

    if judgment is not None:
        final_judgment = {
            "id": f"{question.rq_id}:judgment",
            "reading_order": [pref[ref]["version"] for ref in judgment.reading_order],
            "rationale": clean(judgment.rationale),
            "fact_ids": [fref[fid][0]["id"] for fid in judgment.fact_ids],
        }
    final_deltas = [{
        "id": f"{question.rq_id}:delta-{i}", "field": item.field,
        "paper_ids": [pref[ref]["version"] for ref in item.paper_ids],
        "rationale": clean(item.rationale),
        "fact_ids": [fref[fid][0]["id"] for fid in item.fact_ids],
    } for i, item in enumerate(deltas)]
    final_advice = [{
        "id": f"{question.rq_id}:advice-{i}", "kind": item.kind,
        "text": clean(item.text),
        "paper_ids": [pref[ref]["version"] for ref in item.paper_ids],
        "conditions": [clean(value) for value in item.conditions],
        "unknowns": [clean(value) for value in item.unknowns],
        "fact_ids": [fref[fid][0]["id"] for fid in item.fact_ids],
    } for i, item in enumerate(advice)]
    final_boundaries = [{
        "id": f"{question.rq_id}:boundary-{i}", "kind": item.kind,
        "text": clean(item.text),
        "fact_ids": [fref[fid][0]["id"] for fid in item.fact_ids],
    } for i, item in enumerate(boundaries)]

    status = ("verified" if final_judgment is not None
              and (final_deltas or final_advice) else
              "partial" if (final_judgment is not None or final_deltas or final_advice)
              else "insufficient")
    return {"status": status, "judgment": final_judgment, "deltas": final_deltas,
            "advice": final_advice, "boundaries": final_boundaries}


def rq_status(entry):
    if not entry["rows"]:
        if (entry.get("coverage") or {}).get("abstract_related"):
            return "abstract_only"
        return "no_papers"
    if len(entry["rows"]) == 1:
        return "single"
    status = entry["synthesis"].get("status")
    if status == "unavailable":
        return "unavailable"
    return "compared" if status in {"verified", "partial"} else "insufficient"


def _fact_index(matrix, version_results):
    lookup = {}
    for version, result in version_results.items():
        for fact in result.get("facts", []):
            lookup[fact.get("id")] = (fact, version)
    index = {}

    def add(fact_ids):
        for fact_id in fact_ids:
            if fact_id in index or fact_id not in lookup:
                continue
            fact, version = lookup[fact_id]
            pages = sorted({e["page_index"] + 1 for e in fact.get("evidence", [])
                            if isinstance(e, dict) and isinstance(e.get("page_index"), int)})
            index[fact_id] = {"version": version,
                              "statement": (fact.get("statement") or "")[:300],
                              "pages": pages}

    for entry in matrix["questions"]:
        synthesis = entry["synthesis"]
        if synthesis.get("judgment"):
            add(synthesis["judgment"]["fact_ids"])
        for kind in ("deltas", "advice", "boundaries"):
            for item in synthesis.get(kind, []):
                add(item.get("fact_ids", []))
    for boundary in matrix.get("boundaries", []):
        add(boundary.get("fact_ids", []))
    return index


async def build(gateway, store, run, topic, topic_id, snapshot, abstract_only=False,
                scope_key=None):
    cancel = store.rows("SELECT cancel FROM runs WHERE id=?", (run,))
    if cancel and cancel[0]["cancel"]:
        return None
    rows = store.results(run)
    survey_key = question_key(current_questions(topic))
    exclude_keys = {paper_key(row["version"]) for row in rows
                    if reading_level(row["result"]) == "fulltext"
                    and reading_present(row["result"].get("reading"))}
    history_rows = store.reading_history(topic_id, topic, survey_key,
                                         exclude_keys, limit=HISTORY_LIMIT,
                                         scope_key=scope_key)
    matrix = assemble(topic, rows, history_rows, snapshot)
    matrix["run"] = run
    version_results = {row["version"]: row["result"] for row in rows
                       if row["status"] == "verified"}
    version_results.update({item["version"]: item["result"] for item in history_rows})

    for question, entry in zip(topic.questions, matrix["questions"]):
        current_fulltext = sum(row["role"] in {"finding", "seed"} for row in entry["rows"])
        if abstract_only or current_fulltext == 0 or len(entry["rows"]) < 2:
            entry["synthesis"]["status"] = "skipped"
        else:
            try:
                entry["synthesis"] = await synthesize(
                    gateway, question, entry["rows"], version_results, entry["coverage"])
            except Auth:
                raise
            except ToolError as exc:
                gateway.event("matrix_unavailable", rq_id=question.rq_id, reason=str(exc))
                entry["synthesis"] = {"status": "unavailable", "judgment": None,
                                      "deltas": [], "advice": [], "boundaries": []}
        entry["status"] = rq_status(entry)

    counts = {status: sum(entry["status"] == status for entry in matrix["questions"])
              for status in ("compared", "insufficient", "unavailable",
                             "single", "abstract_only", "no_papers")}
    matrix["summary"] = {
        "questions": len(matrix["questions"]),
        "counts": counts,
        "rows": sum(len(entry["rows"]) for entry in matrix["questions"]),
        "abstract": len(matrix["abstract_band"]),
        "fulltext": matrix["coverage"]["fulltext"],
        "history": matrix["coverage"]["history"],
    }
    if not matrix["summary"]["rows"] and not matrix["summary"]["abstract"]:
        matrix["status"] = "empty"
    elif not matrix["summary"]["rows"]:
        matrix["status"] = "abstract_only"
    elif counts["unavailable"]:
        matrix["status"] = "partial"
    else:
        matrix["status"] = "complete"
    matrix["fact_index"] = _fact_index(matrix, version_results)
    gateway.event("matrix_status", status=matrix["status"],
                  **matrix["summary"])
    return matrix
