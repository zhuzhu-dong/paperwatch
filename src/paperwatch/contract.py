"""Pure evidence-contract policy: scope identity, centrality and decision audit.

This module deliberately has no store, model or async dependencies so the
contract can be table-tested and reused by the pipeline, web validation and
the acceptance harness.
"""
import hashlib
import json
import re

SCOPE_VERSION = 1
CENTRAL_MIN_OVERLAP = 2
CENTRAL_MIN_RATIO = 0.34

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has",
    "have", "in", "into", "is", "it", "its", "of", "on", "or", "that", "the",
    "their", "this", "to", "using", "via", "with", "which", "while", "without",
    "not", "no", "than", "then", "these", "those", "we", "our", "can", "may",
    "should", "must", "only", "also", "such", "more", "most", "less", "least",
}


def scope_map(topic):
    return {contract.rq_id: contract
            for contract in (getattr(topic, "scope_contracts", None) or [])}


def scope_payload(topic):
    contracts = []
    for contract in sorted(scope_map(topic).values(), key=lambda item: item.rq_id):
        data = contract.model_dump()
        for key in ("allowed_adjacent", "excluded_families",
                    "central_rules", "central_terms"):
            data[key] = sorted(data.get(key) or [])
        contracts.append(data)
    return {"version": SCOPE_VERSION, "contracts": contracts}


def scope_key(topic):
    payload = scope_payload(topic)
    if not payload["contracts"]:
        return None
    canonical = json.dumps(payload, sort_keys=True, ensure_ascii=False,
                           separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def terms(text):
    return {token for token in re.findall(r"[a-z0-9]+", (text or "").casefold())
            if token not in STOPWORDS and len(token) > 1}


def overlap(a, b):
    return len(terms(a) & terms(b))


def is_central_rule(rule_text, contract):
    concept = terms(contract.central_concept)
    for term in contract.central_terms:
        concept |= terms(term)
    rule = terms(rule_text)
    common = len(concept & rule)
    return (common >= CENTRAL_MIN_OVERLAP
            or (common >= 1 and common / max(1, len(rule)) >= CENTRAL_MIN_RATIO))


def central_rule_ids(topic):
    contracts = scope_map(topic)
    result = {}
    for index, question in enumerate(topic.questions, 1):
        contract = contracts.get(question.rq_id)
        if contract is None:
            result[question.rq_id] = set()
        elif contract.central_rules:
            result[question.rq_id] = set(contract.central_rules)
        else:
            result[question.rq_id] = {
                f"R{index}.{j}" for j, text in enumerate(question.requirements, 1)
                if is_central_rule(text, contract)}
    return result


def relation_for(scope_entries, rq_id, contract=None):
    match = scope_entries.get(rq_id)
    if match is not None:
        return match.relation
    return "legacy" if contract is None else "insufficient"


def paper_text(evidence):
    parts = []
    for item in evidence or []:
        if item.get("field") in {"title", "abstract"}:
            parts.append(item.get("quote") or "")
    return " ".join(parts)


def cap_relation(relation, text, excluded_families):
    """Never promote; only demote a core relation when the paper text names an
    explicitly excluded neighbouring family."""
    haystack = (text or "").casefold()
    hits = [family for family in (excluded_families or [])
            if family and family.casefold() in haystack]
    if hits and relation == "core":
        return "adjacent", hits
    return relation, hits


def _supported(verification):
    return {index for index, verdict in enumerate(verification.claims)
            if verdict == "supported"}


def _counter_blocking(contract, counter, supported):
    return bool(contract is not None and counter is not None
                and counter.verdict == "counterevidence"
                and counter.claim_indices
                and set(counter.claim_indices) <= supported)


def audit_verification(topic, verification, text=""):
    """Return effective rule verdicts, per-RQ relations and downgrade records.

    New relation/counter logic is opt-in per RQ: without a ScopeContract the
    RQ keeps legacy behaviour. X exclusions keep their production semantics
    (violated = exclusion hit) until the Phase 2 memory pass.
    """
    contracts = scope_map(topic)
    scope_entries = {item.rq_id: item for item in verification.scope}
    counters = {item.rq_id: item for item in verification.counter}
    supported = _supported(verification)
    central = central_rule_ids(topic)
    effective = {item.id: item.verdict for item in verification.rules}
    relations, downgraded, per_rq = {}, [], {}

    for question in topic.questions:
        contract = contracts.get(question.rq_id)
        relation = ("legacy" if contract is None
                    else relation_for(scope_entries, question.rq_id, contract))
        if contract is not None:
            relation, capped = cap_relation(relation, text,
                                            contract.excluded_families)
        else:
            capped = []
        counter = counters.get(question.rq_id)
        blocking = _counter_blocking(contract, counter, supported)
        if blocking and relation in {"core", "legacy"}:
            relation = "adjacent"
        relations[question.rq_id] = relation
        if contract is not None and relation != "core":
            for rule_id in central[question.rq_id]:
                if effective.get(rule_id) == "satisfied":
                    effective[rule_id] = "violated" if blocking else "unknown"
                    downgraded.append({
                        "rule": rule_id,
                        "before": "satisfied",
                        "after": effective[rule_id],
                        "reason": ("Blocking counter-evidence"
                                   if blocking else
                                   "Adjacent or insufficient relation to the central concept"),
                    })
        per_rq[question.rq_id] = {
            "relation": relation,
            "capped": capped,
            "blocking": blocking,
            "counter": counter,
            "central_rules": sorted(central[question.rq_id]),
        }
    return {"relations": relations, "rules": effective, "counter": counters,
            "downgraded": downgraded, "per_rq": per_rq, "supported": supported}


def evaluate(topic, verification, level, text=""):
    """Deterministic evidence-contract decision.

    `decision` stays the final include/review/skip action. Relatedness,
    gate status, recommendation depth and counter evidence are additive.
    """
    audited = audit_verification(topic, verification, text)
    contracts = scope_map(topic)
    relevance = {item.id: item for item in verification.relevance}
    effective = audited["rules"]
    exclusions = {key: value for key, value in effective.items()
                  if key.startswith("X")}
    per_rq = {}
    downgraded_by_rq = {}
    for item in audited["downgraded"]:
        downgraded_by_rq.setdefault(item["rule"], []).append(item)

    qualifying = []
    gaps = []
    any_core = False
    any_gap = False
    for index, question in enumerate(topic.questions, 1):
        contract = contracts.get(question.rq_id)
        relation = audited["relations"][question.rq_id]
        requirements = [f"R{index}.{j}"
                        for j in range(1, len(question.requirements) + 1)]
        gate_ok = all(effective.get(rule) == "satisfied" for rule in requirements)
        gate_unknown = any(effective.get(rule) in {"unknown", None}
                           for rule in requirements)
        match = relevance.get(question.rq_id)
        relevance_supported = match is not None and match.verdict == "supported"
        relevance_insufficient = match is None or match.verdict == "insufficient"
        legacy = contract is None
        relation_ok = True if legacy else relation == "core"
        blocking = audited["per_rq"][question.rq_id]["blocking"]
        eligible = relation_ok and relevance_supported and gate_ok and not blocking
        core = legacy or relation == "core"
        any_core = any_core or core
        any_gap = (any_gap or gate_unknown or relevance_insufficient
                   or relation in {"insufficient", "adjacent"})
        if eligible:
            qualifying.append(question.rq_id)
        if relation == "insufficient" or relevance_insufficient:
            gaps.append(question.text)
        elif relation in {"adjacent", "unrelated"}:
            gaps.append(f"{question.text} (not a core instance: {relation})")
        for rule, verdict in zip(question.requirements, requirements):
            if effective.get(verdict) in {"unknown", None}:
                gaps.append(rule)
        if blocking:
            gaps.append(f"{question.text} (blocking counter-evidence)")
        per_rq[question.rq_id] = {
            "relation": relation,
            "legacy": legacy,
            "rules": {rule: effective.get(rule) for rule in requirements},
            "gate_ok": gate_ok,
            "gate_unknown": gate_unknown,
            "eligible": eligible,
            "blocking": blocking,
            "high": bool(match and match.high_priority) and eligible,
            "status": ("blocked" if blocking else
                       "not_applicable" if not requirements else
                       "satisfied" if gate_ok else
                       "unknown" if gate_unknown else "violated"),
        }

    depth_ok = level == "fulltext" or all(
        contracts.get(rq_id) is None for rq_id in qualifying)
    contradicted_all = bool(relevance) and all(
        match.verdict == "contradicted" for match in relevance.values())

    if "violated" in exclusions.values():
        decision, reason = "skip", "Explicit exclusion"
    elif contradicted_all:
        decision, reason = "skip", "Verified mismatch"
    elif not any_core:
        decision, reason = "skip", "Verified mismatch: not a core instance"
    elif qualifying and depth_ok and "unknown" not in exclusions.values():
        decision = "include"
        reason = ("Verified relevance and applicable requirements"
                  if all(per_rq[rq_id]["legacy"] for rq_id in qualifying)
                  else "Core relation and requirements satisfied")
    elif qualifying:
        decision, reason = "review", "Full-text or exclusion evidence needed"
    elif not any_gap:
        decision, reason = "skip", "Verified mismatch"
    else:
        decision, reason = "review", "Insufficient evidence for a decisive condition"

    priority = None
    if decision == "include":
        priority = ("high" if any(per_rq[rq_id]["high"] for rq_id in qualifying)
                    else "normal")
    recommendation = {
        "action": decision,
        "depth": level,
        "abstract_only": level != "fulltext",
        "priority": priority,
        "relation": {rq_id: item["relation"] for rq_id, item in per_rq.items()},
        "rq_ids": qualifying,
        "gate_status": {rq_id: item["status"] for rq_id, item in per_rq.items()},
        "basis": reason,
    }
    rule_details = []
    for rule in verification.rules:
        detail = rule.model_dump()
        detail["verdict"] = effective.get(rule.id, rule.verdict)
        changes = downgraded_by_rq.get(rule.id)
        if changes:
            detail["reason"] = ("; ".join(
                f"{item['reason']} ({item['before']}→{item['after']})"
                for item in changes) + (f"; {detail['reason']}" if detail.get("reason") else ""))
        rule_details.append(detail)
    return {
        "decision": decision,
        "reason": reason,
        "priority": priority,
        "rules": effective,
        "rule_details": rule_details,
        "relatedness": {rq_id: item["relation"] for rq_id, item in per_rq.items()},
        "scope_match": [item.model_dump() for item in verification.scope],
        "counter_checks": [item.model_dump() for item in verification.counter],
        "scope_downgrades": audited["downgraded"],
        "gate_status": {
            rq_id: {"status": item["status"], "rules": item["rules"],
                    "central_rules": audited["per_rq"][rq_id]["central_rules"],
                    "downgraded": [change["rule"] for change in audited["downgraded"]
                                   if change["rule"] in item["rules"]]}
            for rq_id, item in per_rq.items()
        },
        "recommendation": recommendation,
        "gaps": list(dict.fromkeys(gaps)),
        "per_rq": per_rq,
    }


def soft_conflicts(topic):
    """Non-blocking contract warnings for the API/draft response."""
    warnings = []
    contracts = scope_map(topic)
    for question in getattr(topic, "questions", []):
        contract = contracts.get(question.rq_id)
        if contract is None:
            if getattr(topic, "mode", None) == "focused":
                warnings.append({"code": "missing_scope", "rq_id": question.rq_id,
                                 "message": "Focused RQ has no scope contract; "
                                            "relatedness/gate separation is legacy"})
            continue
        if overlap(contract.central_concept, question.relevance_criteria) < 2:
            warnings.append({"code": "criteria_scope_weak", "rq_id": question.rq_id,
                             "message": "central_concept and relevance_criteria share "
                                        "fewer than two content terms"})
        if question.requirements and all(
                overlap(contract.central_concept, requirement) < 2
                for requirement in question.requirements):
            warnings.append({"code": "requirements_scope_weak", "rq_id": question.rq_id,
                             "message": "no requirement shares two content terms with "
                                        "central_concept"})
        if not contract.allowed_adjacent and not contract.excluded_families:
            warnings.append({"code": "scope_families_empty", "rq_id": question.rq_id,
                             "message": "scope contract lists no adjacent or excluded "
                                        "families"})
    return warnings
