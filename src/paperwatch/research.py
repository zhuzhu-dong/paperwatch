import re
from typing import TypedDict

from langgraph.graph import END, START, StateGraph

from .domain import Comparison, ComparisonCheck, Proposal, RuleMatch, Triage, Verification
from .evidence import fetch_pages, locate, normalize, search
from .storage import new_id
from .tools import Auth, ToolError


def metadata(paper):
    return [locate(text, field, end=min(len(text), 6000), version=paper.version)
            for field in ("title", "abstract") if (text := normalize(getattr(paper, field)))]


def payload(topic, evidence):
    return {"mode": topic.mode, "questions": [q.model_dump() for q in topic.questions],
            "rules": topic.rules(), "exclusion_ids": [k for k in topic.rules() if k.startswith("X")],
            "evidence": [e.model_dump() for e in evidence]}


async def triage(gateway, paper):
    return await gateway.ask("triage", "Rank potential relevance. Use clear_negative only "
        "with explicit evidence. Set depth_needed when a specific full-text gap could change "
        "the outcome. State the gap with English terminology from the paper, list its "
        "configured gap_rq_ids, and suggest a short English search. Propose only atomic cited "
        "facts. Distinguish training supervision, completed-answer scoring, and inference-time "
        "selection of intermediate actions.",
        payload(gateway.topic, metadata(paper)), Triage, reserve_followup=3)


def check_indices(indices, valid):
    if not set(indices).issubset(valid):
        raise ToolError("Unauthorized claim reference")


def validate(gateway, state, verification):
    proposal = state["proposal"]
    allowed = {e.id for e in state["evidence"]}
    if any(not set(c.evidence_ids) <= allowed for c in proposal.claims):
        raise ToolError("Unauthorized evidence reference")
    rules = gateway.topic.rules()
    if len(verification.claims) != len(proposal.claims):
        raise ToolError("Incomplete claim verification")
    for items, ids in ((verification.rules, rules),
                       (verification.relevance, {q.rq_id for q in gateway.topic.questions})):
        if len(items) != len(ids) or {match.id for match in items} != set(ids):
            raise ToolError("Missing or duplicated verification ID")
    supported = {i for i, verdict in enumerate(verification.claims) if verdict == "supported"}
    known = set(range(len(proposal.claims)))

    def supported_matches(matches, unknown):
        checked = []
        for match in matches:
            check_indices(match.claim_indices, known)
            wrong_rule_type = isinstance(match, RuleMatch) and (
                (match.id.startswith("X") and match.verdict == "satisfied")
                or (not match.id.startswith("X") and match.verdict == "not_triggered")
            )
            if (wrong_rule_type or not set(match.claim_indices) <= supported
                    or (match.verdict != unknown and not match.claim_indices)):
                gateway.event("verification_downgrade", match_id=match.id,
                              reason="Invalid verdict for rule type" if wrong_rule_type
                              else "Conclusion lacks supported evidence")
                checked.append(match.model_copy(update={"verdict": unknown, "claim_indices": []}))
            else:
                checked.append(match)
        return checked

    return verification.model_copy(update={
        "rules": supported_matches(verification.rules, "unknown"),
        "relevance": supported_matches(verification.relevance, "insufficient"),
    })


class State(TypedDict, total=False):
    evidence: list
    proposal: Proposal
    verification: Verification
    searches: list[str]
    repair_used: bool
    pending: str | None
    gap_rq_ids: list[str]


def reserve(gateway, requests, seconds, http=0):
    return (gateway.requests + requests <= gateway.topic.max_requests
            and gateway.remaining() >= seconds
            and gateway.can_reserve(requests)
            and gateway.http_count + http <= gateway.topic.max_http)


async def investigate(gateway, paper, initial, deep):
    pages = None
    questions = gateway.topic.questions
    gap = initial.proposal.gap
    gap_rq_ids = [q.rq_id for q in questions if q.rq_id in initial.proposal.gap_rq_ids]
    if gap and not gap_rq_ids and len(questions) == 1:
        gap_rq_ids = [questions[0].rq_id]
    query = initial.proposal.search
    fallback = initial.depth_needed and gap and not re.search(r"[^\W_]", query or "")
    if fallback:
        terms = [gap, *(q.text for q in questions if q.rq_id in gap_rq_ids)]
        query = " ".join(terms)

    async def propose(state):
        proposal = await gateway.ask("analyze", "Extract atomic claims with valid evidence "
            "IDs. Explain decisive uncertainties as a gap. Propose a short search query "
            "only when investigation could change the decision or reading value. A score "
            "alone does not show that the score controls an action.",
            {**payload(gateway.topic, state["evidence"]), "prior_searches": state["searches"],
             "investigation_gap": gap, "gap_rq_ids": state["gap_rq_ids"]},
            Proposal, reserve_followup=1)
        return {"proposal": proposal, "pending": proposal.search}

    async def lookup(state):
        nonlocal pages
        query = state["pending"]
        searches = [*state["searches"], query]
        if pages is None:
            try:
                pages = await fetch_pages(gateway, paper)
            except ToolError as exc:
                gateway.event("fulltext_unavailable", version=paper.version, reason=str(exc))
                pages = []
        hits = search(pages, query, version=paper.version)
        gateway.event("search_fulltext", version=paper.version, query=query,
                      gap=gap, rq_ids=state["gap_rq_ids"],
                      origin="gap_fallback" if fallback and not state["searches"] else "model",
                      evidence=[e.id for e in hits])
        existing = {e.id: e for e in state["evidence"]}
        existing.update({e.id: e for e in hits})
        return {"evidence": list(existing.values()), "searches": searches,
                "pending": None}

    async def verify(state):
        allowed = {e.id for e in state["evidence"]}
        if any(not set(c.evidence_ids) <= allowed for c in state["proposal"].claims):
            raise ToolError("Unauthorized evidence reference")
        verification = await gateway.ask("verify", "Independently check every claim against "
            "its cited evidence. Return claim verdicts in original order and exactly one "
            "entry per rule and RQ. Use only supported claim indices (zero based). "
            "For R requirements use only satisfied, violated, or unknown. "
            "For X exclusions use violated when the paper meets the exclusion, "
            "not_triggered only when explicitly ruled out. Distinguish unsupported "
            "from contradictory evidence. Use empty claim_indices for unknown or insufficient "
            "when there is no supported claim. A rule violation requires affirmative "
            "evidence, such as the paper explicitly placing the mechanism in another stage. "
            "Flag high priority only with relevant evidence. "
            "Suggest a repair search only for a decisive resolvable gap.",
            {**payload(gateway.topic, state["evidence"]),
             "claims": [c.model_dump() for c in state["proposal"].claims]}, Verification)
        verification = validate(gateway, state, verification)
        return {"verification": verification, "pending": verification.repair_search}

    def can_search(state):
        pending = state["pending"]
        return (deep and pending and pages != [] and len(state["searches"]) < 2
                and pending.casefold() not in {q.casefold() for q in state["searches"]}
                and reserve(gateway, 2, 12, int(pages is None)))

    async def repair(state):
        gateway.event("repair", version=paper.version, side="current")
        return {**await lookup(state), "repair_used": True}

    graph = StateGraph(State)
    graph.add_node("prepare", lookup)
    graph.add_node("analyze", propose)
    graph.add_node("verify", verify)
    graph.add_node("repair", repair)
    graph.add_conditional_edges(START, lambda s: "prepare" if can_search(s) else "verify",
                                ["prepare", "verify"])
    graph.add_edge("prepare", "analyze")
    graph.add_edge("analyze", "verify")
    graph.add_conditional_edges("verify", lambda s: "repair" if not s["repair_used"]
                                and can_search(s) else END, ["repair", END])
    graph.add_edge("repair", "analyze")
    state = await graph.compile().ainvoke({
        "evidence": metadata(paper), "proposal": initial.proposal,
        "pending": query if initial.depth_needed else None,
        "gap_rq_ids": gap_rq_ids,
        "searches": [], "repair_used": False,
    })
    return decide(gateway.topic, state), state["repair_used"]


def decide(topic, state):
    verification = state["verification"]
    rules = {r.id: r.verdict for r in verification.rules}
    relevant = [r for r in verification.relevance if r.verdict == "supported"]
    eligible = []
    gaps = []
    for index, q in enumerate(topic.questions, 1):
        match = next(r for r in verification.relevance if r.id == q.rq_id)
        requirements = [rules[f"R{index}.{j}"] for j in range(1, len(q.requirements) + 1)]
        if match.verdict == "contradicted" or "violated" in requirements:
            continue
        if match.verdict == "supported" and all(r == "satisfied" for r in requirements):
            eligible.append(match)
        else:
            gaps.extend(text for text, verdict in zip(q.requirements, requirements)
                        if verdict == "unknown")
            if match.verdict == "insufficient":
                gaps.append(q.text)
    exclusions = [v for key, v in rules.items() if key.startswith("X")]
    if "violated" in exclusions:
        decision, reason = "skip", "Explicit exclusion"
    elif not eligible and not gaps:
        decision, reason = "skip", "Verified mismatch"
    elif eligible and "unknown" not in exclusions:
        decision, reason = "include", "Verified relevance and applicable requirements"
    else:
        decision, reason = "review", "Insufficient evidence for a decisive condition"
    gaps.extend(text for text, verdict in zip(topic.exclusions, exclusions) if verdict == "unknown")
    if state["proposal"].gap:
        gaps.append(state["proposal"].gap)
    basis = {
        i for match in [*verification.rules, *verification.relevance]
        if match.verdict not in {"unknown", "insufficient"} for i in match.claim_indices
    }
    evidence = {e.id: e.model_dump() for e in state["evidence"]}
    facts = [{"id": new_id(), "statement": claim.statement,
              "decision_basis": i in basis,
              "rq_ids": [r.id for r in relevant if i in r.claim_indices],
              "evidence": [evidence[eid] for eid in claim.evidence_ids]}
             for i, claim in enumerate(state["proposal"].claims)
             if verification.claims[i] == "supported"]
    priority = ("high" if any(r.high_priority for r in eligible) else "normal"
                ) if decision == "include" else None
    return {"decision": decision, "reason": reason, "priority": priority,
            "relevance": [r.model_dump() for r in verification.relevance],
            "rules": rules, "facts": facts,
            "questions": {q.rq_id: q.model_dump() for q in topic.questions},
            "exclusions": topic.exclusions,
            "unresolved_gaps": list(dict.fromkeys(gaps)),
            "evidence_status": "partial" if gaps else "complete",
            "comparison": {"status": "not_applicable", "deltas": [], "suggestions": []}}


async def compare(gateway, paper, result, snapshot, repair_used):
    current = [f for f in result["facts"] if f["rq_ids"]][:8]
    rq_ids = {rq for f in current for rq in f["rq_ids"]}
    history = [f for f in snapshot if f["version"] != paper.version
               and rq_ids.intersection(f["rq_ids"])]
    if not current:
        return result["comparison"]
    empty = {"status": "insufficient", "deltas": [], "suggestions": []}
    if not reserve(gateway, 2, 8):
        return empty

    def slim(facts):
        return [{**f, "evidence": [{**e, "quote": e["quote"][:900]} for e in f["evidence"]]}
                for f in facts]

    def ranked(query=None):
        terms = set((query or " ".join(f["statement"] for f in current)).casefold().split())
        return sorted(history, key=lambda f: -len(terms.intersection(
            f["statement"].casefold().split())))[:8]

    def verdicts(entries, kind, count):
        expected = {f"{kind}-{i}": i for i in range(count)}
        by_id = {}
        invalid = set()
        for entry in entries:
            if entry.id not in expected or entry.id in by_id:
                invalid.add(entry.id)
            by_id[entry.id] = entry.verdict
        missing = expected.keys() - by_id.keys()
        if invalid or missing:
            gateway.event("comparison_verdict_alignment", version=paper.version,
                          kind=kind, missing=sorted(missing),
                          duplicate=sorted(invalid & expected.keys()),
                          unknown_count=len(invalid - expected.keys()))
        return {index: by_id.get(ref, "insufficient") if ref not in invalid else "insufficient"
                for ref, index in expected.items()}

    async def round_trip(baseline):
        current_refs = {f"current-{i}": fact for i, fact in enumerate(current)}
        baseline_refs = {f"history-{i}": fact for i, fact in enumerate(baseline)}
        references = {**current_refs, **baseline_refs}
        data = {
            "questions": [q.model_dump() for q in gateway.topic.questions if q.rq_id in rq_ids],
            "current": slim([{**fact, "id": ref} for ref, fact in current_refs.items()]),
            "history": slim([{**fact, "id": ref} for ref, fact in baseline_refs.items()]),
        }
        draft = await gateway.ask("compare", "Find concrete same-RQ method differences using "
            "both sides. Suggest actionable reading, baseline or replication next steps with "
            "conditions and unknowns. When the two methods can be tested as alternatives, "
            "prefer one kind=baseline suggestion for the RQ. Link the single best-documented "
            "delta that directly answers the RQ, with PDF evidence on both sides. For an "
            "inference-time RQ, prioritize the documented inference mechanisms over inferred "
            "training objectives. Name the component to swap and what to "
            "hold fixed. State required compatibility as a precondition and name an unresolved "
            "question. For example, swapping search controllers requires both to accept the "
            "same state and scorer interface. If matching compute budgets, "
            "specify a shared unit such as scorer calls. A method-specific width or depth "
            "is not a shared budget. Describe missing evidence as a limit of the excerpts. "
            "Propose a controlled test, "
            "without inferring a performance ranking. Without baseline return no deltas. "
            "Copy the supplied fact IDs exactly. delta_indices are zero-based positions in "
            "your deltas array. Request a history query only for a material gap.", data, Comparison)
        for delta in draft.deltas:
            check_indices(delta.current_ids, {ref for ref, fact in current_refs.items()
                                              if delta.rq_id in fact["rq_ids"]})
            check_indices(delta.baseline_ids, {ref for ref, fact in baseline_refs.items()
                                               if delta.rq_id in fact["rq_ids"]})
        for suggestion in draft.suggestions:
            check_indices(suggestion.claim_ids, {ref for ref, fact in references.items()
                                                 if suggestion.rq_id in fact["rq_ids"]})
            check_indices(suggestion.delta_indices, {i for i, d in enumerate(draft.deltas)
                                                      if d.rq_id == suggestion.rq_id})
        check = await gateway.ask("verify_comparison", "Independently check each difference and "
            "suggestion against the supplied evidence. Return one verdict per exact item ID in "
            "its matching array, even when the verdict is insufficient. For a baseline suggestion "
            "require a justified component swap, explicit controls, unresolved questions and "
            "no unsupported performance comparison. Evaluate whether the proposed test follows "
            "from the evidence under its stated controls. It does not need to be a published "
            "experiment. A feasibility unknown is acceptable when feasibility is a precondition "
            "and the advice does not assume it has already been established. Any matched budget must use a "
            "common unit across methods. Return history repair only for missing "
            "obtainable baseline evidence.",
            {**data, "comparison": {
                "deltas": [{"id": f"delta-{i}", **item.model_dump()}
                           for i, item in enumerate(draft.deltas)],
                "suggestions": [{"id": f"suggestion-{i}", **item.model_dump()}
                                for i, item in enumerate(draft.suggestions)],
            }}, ComparisonCheck)
        return draft, check, references

    try:
        baseline = ranked()
        draft, check, references = await round_trip(baseline)
    except Auth:
        raise
    except ToolError as exc:
        gateway.event("comparison_unavailable", version=paper.version, reason=str(exc))
        return empty
    query = (check.repair_query if check.repair_side == "history"
             else draft.history_query if check.repair_side is None else None)
    if query and history and not repair_used and reserve(gateway, 2, 8):
        refined = ranked(query)
        if {f["id"] for f in refined} != {f["id"] for f in baseline}:
            gateway.event("repair", version=paper.version, side="history")
            try:
                draft, check, references = await round_trip(refined)
            except Auth:
                raise
            except ToolError as exc:
                gateway.event("comparison_repair_unavailable", version=paper.version,
                              reason=str(exc))
    delta_verdicts = verdicts(check.deltas, "delta", len(draft.deltas))
    suggestion_verdicts = verdicts(check.suggestions, "suggestion", len(draft.suggestions))
    kept = {i for i, verdict in delta_verdicts.items() if verdict == "supported"}
    pdf_facts = {ref for ref, fact in references.items()
                 if any(e["page_index"] is not None for e in fact["evidence"])}
    cited_deltas = {i for i in kept if pdf_facts.intersection(draft.deltas[i].current_ids)
                    and pdf_facts.intersection(draft.deltas[i].baseline_ids)}
    suggestions = []
    for i, item in enumerate(draft.suggestions):
        dependencies = set(item.delta_indices)
        if suggestion_verdicts[i] != "supported" or not dependencies <= kept:
            continue
        if item.kind == "baseline" and (
            len(dependencies) != 1 or not dependencies <= cited_deltas
            or not item.conditions or not item.unknowns
        ):
            continue
        suggestions.append({**item.model_dump(),
                            "claim_ids": [references[ref]["id"] for ref in item.claim_ids]})
    status = "no_match" if history else "no_baseline"
    if kept:
        status = "compared"
    elif "insufficient" in delta_verdicts.values():
        status = "insufficient"
    return {"status": status,
            "deltas": [{"index": i, **delta.model_dump(),
                        "current_ids": [references[ref]["id"] for ref in delta.current_ids],
                        "baseline_ids": [references[ref]["id"] for ref in delta.baseline_ids]}
                       for i, delta in enumerate(draft.deltas)
                       if i in kept],
            "suggestions": suggestions}
