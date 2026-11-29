"""Pure memory-integrity helpers: evidence identity and correction typing."""
import hashlib
import json

from .domain import READING_FIELDS
from .storage import depth_rank

GENUINE_KINDS = {"decision", "priority", "relevance", "rule", "fact"}


def _digest(text):
    normalized = " ".join(str(text or "").split())
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


def cited_units(result):
    """Page/abstract evidence units a result actually relies on.

    Offsets, quotes and fact ids are excluded so re-locating the same passage
    in a later analysis does not look like new evidence.
    """
    units = set()
    paper = result.get("paper") or {}
    for field in ("title", "abstract"):
        if paper.get(field):
            units.add((field, None, _digest(paper[field])))
    for fact in result.get("facts") or []:
        for evidence in fact.get("evidence") or []:
            if evidence.get("source_hash"):
                units.add((evidence.get("field"), evidence.get("page_index"),
                           evidence.get("source_hash")))
    fields = (result.get("reading") or {}).get("fields") or {}
    for field in fields.values():
        for evidence in (field or {}).get("evidence") or []:
            if evidence.get("source_hash"):
                units.add((evidence.get("field"), evidence.get("page_index"),
                           evidence.get("source_hash")))
    return units


def evidence_key(result):
    canonical = json.dumps(sorted(cited_units(result or {}), key=str),
                           sort_keys=True, ensure_ascii=False,
                           separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:32]


def _classify(original_kind, regressed, same_evidence, reused):
    if original_kind in {"card", "gap"}:
        return "drift" if regressed else "wording"
    if reused or regressed or same_evidence:
        return "drift"
    return original_kind


def _relevance(result):
    return {item.get("id"): item.get("verdict")
            for item in result.get("relevance") or []
            if isinstance(item, dict) and item.get("id")}


def _card_signature(field):
    field = field or {}
    evidence = tuple(sorted(str(item.get("id")) for item in field.get("evidence") or []
                            if isinstance(item, dict)))
    return (field.get("text"), field.get("status"),
            tuple(field.get("fact_ids") or []), evidence)


def candidates(before, after, version, reused=False):
    """Deterministic correction candidates between two verified results.

    Each candidate has kind (genuine original kind, wording, or drift), field,
    before/after text, and the original dimension for non-genuine rows.
    """
    regressed = depth_rank(before) > depth_rank(after)
    same_evidence = evidence_key(before) == evidence_key(after)
    out = []

    def emit(original_kind, field, old, new, fact_ids=()):
        if old == new:
            return
        kind = _classify(original_kind, regressed, same_evidence, reused)
        out_field = field if kind == original_kind else f"{original_kind}.{field}"
        out.append({"kind": kind, "field": out_field,
                    "before": old, "after": new,
                    "fact_ids": list(fact_ids), "original": original_kind,
                    "version": version, "regressed": regressed,
                    "same_evidence": same_evidence})

    emit("decision", "decision", before.get("decision"), after.get("decision"))
    emit("priority", "priority", before.get("priority"), after.get("priority"))
    old_rel, new_rel = _relevance(before), _relevance(after)
    for rq_id in sorted(set(old_rel) | set(new_rel)):
        emit("relevance", rq_id, old_rel.get(rq_id), new_rel.get(rq_id))
    old_rules, new_rules = before.get("rules") or {}, after.get("rules") or {}
    same_semantics = ((before.get("rules_semantics") or "legacy")
                      == (after.get("rules_semantics") or "legacy"))
    for rule_id in sorted(set(old_rules) | set(new_rules)):
        if not same_semantics and rule_id.startswith("X"):
            continue
        emit("rule", rule_id, old_rules.get(rule_id), new_rules.get(rule_id))
    old_fields = (before.get("reading") or {}).get("fields") or {}
    new_fields = (after.get("reading") or {}).get("fields") or {}
    for name in READING_FIELDS:
        old_field, new_field = old_fields.get(name) or {}, new_fields.get(name) or {}
        if _card_signature(old_field) == _card_signature(new_field):
            continue
        old_value = old_field.get("text") or old_field.get("status")
        new_value = new_field.get("text") or new_field.get("status")
        if old_value == new_value:
            old_value = (f"{old_value or ''} [{old_field.get('status') or ''}; "
                         f"facts={tuple(old_field.get('fact_ids') or [])}]")
            new_value = (f"{new_value or ''} [{new_field.get('status') or ''}; "
                         f"facts={tuple(new_field.get('fact_ids') or [])}]")
        emit("card", name, old_value, new_value)
    old_gaps = set(before.get("unresolved_gaps") or [])
    new_gaps = set(after.get("unresolved_gaps") or [])
    for gap in sorted(new_gaps - old_gaps):
        emit("gap", "added", None, gap)
    for gap in sorted(old_gaps - new_gaps):
        emit("gap", "removed", gap, None)
    return out
