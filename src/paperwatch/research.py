import hashlib
import json
import re
from typing import TypedDict

from langgraph.graph import END, START, StateGraph

from . import contract, memory
from .domain import (
    READING_FIELDS,
    READING_VERSION,
    Comparison,
    ComparisonCheck,
    CounterCheck,
    Proposal,
    ReadingCard,
    RuleMatch,
    ScopeMatch,
    Triage,
    Verification,
)
from .evidence import CARD_SECTIONS, fetch_pages, locate, normalize, search, sections
from .storage import new_id, paper_key
from .tools import Auth, ToolError

FIELD_EVIDENCE_CAP = 2


def metadata(paper):
    return [locate(text, field, end=min(len(text), 6000), version=paper.version)
            for field in ("title", "abstract") if (text := normalize(getattr(paper, field)))]


def payload(topic, evidence):
    return {"mode": topic.mode, "questions": [q.model_dump() for q in topic.questions],
            "scope": [item.model_dump() for item in
                      (getattr(topic, "scope_contracts", None) or [])],
            "rules": topic.rules(), "exclusion_ids": [k for k in topic.rules() if k.startswith("X")],
            "evidence": [e.model_dump() for e in evidence]}


def reading_card(proposal, verification, evidence, fact_for_claim, level):
    """Resolve the proposal's reading card against verified claim indices.

    Card fields are advisory: out-of-range indices are ignored and unsupported
    fields keep their text under an explicit status instead of failing the paper.
    """
    card = proposal.reading or ReadingCard()
    claims = proposal.claims
    supported = ({i for i, verdict in enumerate(verification.claims)
                  if verdict == "supported"} if verification is not None else set())
    available = {item.id: item.model_dump() for item in evidence}
    fields, missing = {}, []
    for name in READING_FIELDS:
        source = getattr(card, name)
        if not source.text:
            missing.append(name)
            fields[name] = {"text": None, "status": "uncited",
                            "fact_ids": [], "evidence": []}
            continue
        indices = [index for index in source.claim_indices if 0 <= index < len(claims)]
        fact_ids = [fact_for_claim[index] for index in indices if index in fact_for_claim]
        if level == "abstract":
            fields[name] = {"text": source.text, "status": "abstract_only",
                            "fact_ids": fact_ids, "evidence": []}
            continue
        status = ("uncited" if not indices else
                  "verified" if set(indices) <= supported else "unsupported")
        refs = {}
        if status == "verified":
            for index in indices:
                for evidence_id in claims[index].evidence_ids:
                    if evidence_id in available:
                        refs[evidence_id] = available[evidence_id]
        fields[name] = {"text": source.text, "status": status,
                        "fact_ids": fact_ids,
                        "evidence": list(refs.values())[:FIELD_EVIDENCE_CAP]}
    present = [field for field in fields.values() if field["text"]]
    return {"level": level, "schema": READING_VERSION,
            "verified": level == "fulltext" and bool(present)
                        and all(field["status"] == "verified" for field in present),
            "fields": fields, "missing": missing}


def abstract_card(proposal):
    """Abstract-level card for a triaged paper that was never verified."""
    return reading_card(proposal, None, [], {}, "abstract")


async def triage(gateway, paper):
    return await gateway.ask("triage", "Rank potential relevance. When a scope contract is "
        "present, treat a paper whose central mechanism is an excluded neighbouring family as "
        "clear_negative unless it also has a core mechanism. Use clear_negative only "
        "with explicit evidence. Set depth_needed when a specific full-text gap could change "
        "the outcome. State the gap with English terminology from the paper, list its "
        "configured gap_rq_ids, and suggest a short English search. Propose only atomic cited "
        "facts. Distinguish training supervision, completed-answer scoring, and inference-time "
        "selection of intermediate actions. Also fill proposal.reading: method, contribution, "
        "baseline, metric and limitation as short English phrases; each present field cites "
        "zero-based claim_indices into proposal.claims. Set text to null when the abstract does "
        "not state that field. Reserve claims for the card fields that need support and for "
        "the relevance decision.",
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

    contracts = bool(getattr(gateway.topic, "scope_contracts", []))
    scope = list(verification.scope)
    counter = list(verification.counter)
    if contracts:
        rq_ids = {q.rq_id for q in gateway.topic.questions}
        scope_ids = [item.rq_id for item in scope]
        counter_ids = [item.rq_id for item in counter]
        for ids in (scope_ids, counter_ids):
            if len(set(ids)) != len(ids) or not set(ids) <= rq_ids:
                raise ToolError("Invalid scope or counter-check ID")
        by_scope = {item.rq_id: item for item in scope}
        by_counter = {item.rq_id: item for item in counter}
        checked_scope, checked_counter = [], []
        for question in gateway.topic.questions:
            item = by_scope.get(question.rq_id)
            if item is None:
                gateway.event("scope_missing", rq_id=question.rq_id)
                item = ScopeMatch(rq_id=question.rq_id, relation="insufficient",
                                  reason="Missing scope check")
            check_indices(item.claim_indices, known)
            if (item.relation in {"core", "adjacent"}
                    and not (item.claim_indices
                             and set(item.claim_indices) <= supported)):
                gateway.event("verification_downgrade", match_id=item.rq_id,
                              reason="Scope relation lacks supported evidence")
                item = item.model_copy(update={"relation": "insufficient",
                                               "claim_indices": []})
            checked_scope.append(item)

            item = by_counter.get(question.rq_id)
            if item is None:
                gateway.event("counter_missing", rq_id=question.rq_id)
                item = CounterCheck(rq_id=question.rq_id, verdict="insufficient",
                                    reason="Missing counter-check")
            check_indices(item.claim_indices, known)
            if (item.verdict == "counterevidence"
                    and not (item.claim_indices
                             and set(item.claim_indices) <= supported)):
                gateway.event("verification_downgrade", match_id=item.rq_id,
                              reason="Counter-evidence lacks supported citations")
                item = item.model_copy(update={"verdict": "insufficient",
                                               "claim_indices": []})
            checked_counter.append(item)
        scope, counter = checked_scope, checked_counter

    return verification.model_copy(update={
        "rules": supported_matches(verification.rules, "unknown"),
        "relevance": supported_matches(verification.relevance, "insufficient"),
        "scope": scope,
        "counter": counter,
    })


class State(TypedDict, total=False):
    evidence: list
    proposal: Proposal
    verification: Verification
    searches: list[str]
    repair_used: bool
    repairs: int
    pending: str | None
    gap_rq_ids: list[str]


def reserve(gateway, requests, seconds, http=0):
    return (gateway.request_room() >= requests
            and gateway.remaining() >= seconds
            and gateway.can_reserve(requests)
            and gateway.http_count + http <= gateway.topic.max_http)


def checkpoint_hash(stage, model_name, instruction, data):
    canonical = json.dumps({"stage": stage, "model": model_name,
                            "instruction": instruction, "reading": READING_VERSION,
                            "contract": contract.SCOPE_VERSION,
                            "data": data}, sort_keys=True, ensure_ascii=False,
                           separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


async def investigate(gateway, paper, initial, deep, checkpoints=None, prior_facts=None):
    model_name = gateway.model.name if gateway.model else None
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
        instruction = ("Extract atomic claims with valid evidence "
            "IDs. Explain decisive uncertainties as a gap. Propose a short search query "
            "only when investigation could change the decision or reading value. A score "
            "alone does not show that the score controls an action. Fill reading for the "
            "full-text card: method, contribution, baseline, metric and limitation as short "
            "phrases, each present field citing zero-based indices into claims. Prefer "
            "PDF-derived claims. Use null text when the full text does not state a field. "
            "If the new evidence explicitly contradicts a listed prior fact, put that prior "
            "fact's id in supersedes; never list any other id.")
        data = {**payload(gateway.topic, state["evidence"]),
                "prior_searches": state["searches"],
                "investigation_gap": gap, "gap_rq_ids": state["gap_rq_ids"]}
        if prior_facts:
            data["prior_facts"] = prior_facts
        cached = None
        digest = None
        cacheable = checkpoints is not None and not (deep and pages == [])
        if cacheable:
            digest = checkpoint_hash("analyze", model_name, instruction, data)
            cached = checkpoints.get(paper.version, "analyze", digest)
        proposal = None
        if cached is not None:
            try:
                proposal = Proposal.model_validate(cached)
                gateway.event("checkpoint_hit", version=paper.version, checkpoint="analyze")
            except ValueError:
                proposal = None
        if proposal is None:
            proposal = await gateway.ask("analyze", instruction, data, Proposal,
                                         reserve_followup=1)
            if cacheable:
                checkpoints.put(paper.version, "analyze", digest, proposal.model_dump())
        prior_ids = {fact["id"] for fact in (prior_facts or [])}
        if not set(proposal.supersedes) <= prior_ids:
            rejected = [item for item in proposal.supersedes if item not in prior_ids]
            gateway.event("supersede_rejected", version=paper.version, ids=rejected)
            proposal = proposal.model_copy(update={
                "supersedes": [item for item in proposal.supersedes if item in prior_ids]})
        return {"proposal": proposal, "pending": proposal.search}

    async def lookup(state):
        nonlocal pages
        query = state["pending"]
        searches = list(state["searches"])
        card_hits = []
        if pages is None:
            try:
                pages = await fetch_pages(gateway, paper)
            except ToolError as exc:
                gateway.event("fulltext_unavailable", version=paper.version, reason=str(exc))
                pages = []
            if pages:
                # Local section retrieval gives the reading card method/baseline/
                # metric/limitation passages even when the gap query misses them.
                card_hits = sections(pages, version=paper.version)
                gateway.event("card_retrieval", version=paper.version,
                              queries=len(CARD_SECTIONS),
                              evidence=[e.id for e in card_hits])
        hits = []
        if query:
            hits = search(pages, query, version=paper.version)
            searches.append(query)
            gateway.event("search_fulltext", version=paper.version, query=query,
                          gap=gap, rq_ids=state["gap_rq_ids"],
                          origin="gap_fallback" if fallback and not state["searches"] else "model",
                          evidence=[e.id for e in hits])
        existing = {e.id: e for e in state["evidence"]}
        existing.update({e.id: e for e in card_hits})
        existing.update({e.id: e for e in hits})
        return {"evidence": list(existing.values()), "searches": searches,
                "pending": None}

    async def verify(state):
        allowed = {e.id for e in state["evidence"]}
        if any(not set(c.evidence_ids) <= allowed for c in state["proposal"].claims):
            raise ToolError("Unauthorized evidence reference")
        instruction = (
            "Independently check every claim against its cited evidence. Return claim verdicts "
            "in original order and exactly one entry per rule and RQ. Use only supported claim "
            "indices (zero based). For R requirements use only satisfied, violated, or unknown. "
            "For X exclusions use violated when the paper meets the exclusion, not_triggered only "
            "when explicitly ruled out. Distinguish unsupported from contradictory evidence. Use "
            "empty claim_indices for unknown or insufficient when there is no supported claim. A "
            "satisfied rule or supported RQ requires the cited supported facts to state the "
            "configured condition itself, not a merely related or analogous mechanism; an "
            "inference-time selection requirement is not satisfied by training-time, post-hoc, "
            "or retrospective scoring. A rule violation requires affirmative evidence, such as "
            "the paper explicitly placing the mechanism in another stage. Flag high priority only "
            "with relevant evidence. Suggest a repair search only for a decisive resolvable gap. "
            "For every RQ also return a scope relation: core when the paper's central mechanism "
            "is the RQ's central concept, adjacent for a neighbouring family (for example KV "
            "cache compression versus sparse attention, a privacy attack versus tool selection, "
            "or rule-violation repair versus generating review comments), unrelated, or "
            "insufficient. When a scope contract is supplied for that RQ use its central_concept "
            "and excluded families; otherwise use the RQ text and relevance_criteria. Also return "
            "exactly one counter-check per RQ: the single strongest reason this paper might not "
            "be a core instance of that RQ (wrong object, wrong stage or mechanism, or an excluded "
            "family). Use counterevidence only when supported claims show it is not core, and cite "
            "those supported claim indices. Do not change claim or rule verdicts to fit the scope "
            "judgment.")
        data = {**payload(gateway.topic, state["evidence"]),
                "claims": [c.model_dump() for c in state["proposal"].claims]}

        def uncited(verification):
            supported = {i for i, verdict in enumerate(verification.claims)
                         if verdict == "supported"}
            for match in verification.rules:
                if match.verdict == "satisfied" and not (
                        match.claim_indices and set(match.claim_indices) <= supported):
                    return True
            for match in verification.relevance:
                if match.verdict == "supported" and not (
                        match.claim_indices and set(match.claim_indices) <= supported):
                    return True
            for match in verification.scope:
                if match.relation in {"core", "adjacent"} and not (
                        match.claim_indices and set(match.claim_indices) <= supported):
                    return True
            for match in verification.counter:
                if match.verdict == "counterevidence" and not (
                        match.claim_indices and set(match.claim_indices) <= supported):
                    return True
            return False

        cacheable = checkpoints is not None and not (deep and pages == [])
        digest = checkpoint_hash("verify", model_name, instruction, data) if cacheable else None
        verification = None
        if cacheable:
            cached = checkpoints.get(paper.version, "verify", digest)
            if cached is not None:
                try:
                    verification = Verification.model_validate(cached)
                    gateway.event("checkpoint_hit", version=paper.version, checkpoint="verify")
                except ValueError:
                    verification = None
        if verification is None:
            verification = await gateway.ask("verify", instruction, data, Verification)
            if uncited(verification) and reserve(gateway, 2, 10):
                # A positive rule/RQ verdict without supported citations cannot be
                # published. Re-verify instead of silently downgrading a judgment
                # that may be correct but uncited.
                gateway.event("verification_retry", version=paper.version,
                              reason="Positive verdict without supported citations")
                try:
                    retry = await gateway.ask(
                        "verify", instruction + " A previous response marked a rule or RQ positive "
                        "without citing supported claims. Every satisfied rule and supported RQ must "
                        "cite at least one supported zero-based claim index; every core or adjacent "
                        "scope relation and every counterevidence verdict must also cite supported "
                        "claims; otherwise use unknown or insufficient.", data, Verification)
                except Auth:
                    raise
                except ToolError as exc:
                    gateway.event("verification_retry_unavailable", version=paper.version,
                                  reason=str(exc))
                else:
                    verification = retry
        try:
            checked = validate(gateway, state, verification)
        except ToolError as exc:
            if str(exc) != "Missing or duplicated verification ID" or not reserve(gateway, 2, 10):
                raise
            gateway.event("verification_retry", version=paper.version,
                          reason="Verification IDs do not match the configured rules or questions")
            verification = await gateway.ask(
                "verify", instruction + " Return exactly one entry for each configured rule ID "
                "and research question ID. Do not use evidence IDs as rule or question IDs.",
                data, Verification)
            checked = validate(gateway, state, verification)
        if cacheable:
            checkpoints.put(paper.version, "verify", digest, verification.model_dump())
        verification = checked
        return {"verification": verification, "pending": verification.repair_search}

    def can_search(state):
        pending = state["pending"]
        # One initial gap-driven retrieval plus at most two repair retrievals,
        # matching the single repair round shared by facts and comparison.
        return (deep and pending and pages != [] and len(state["searches"]) < 3
                and pending.casefold() not in {q.casefold() for q in state["searches"]}
                and reserve(gateway, 2, 12, int(pages is None)))

    async def repair(state):
        gateway.event("repair", version=paper.version, side="current",
                      round=state.get("repairs", 0) + 1)
        return {**await lookup(state), "repair_used": True,
                "repairs": state.get("repairs", 0) + 1}

    graph = StateGraph(State)
    graph.add_node("prepare", lookup)
    graph.add_node("analyze", propose)
    graph.add_node("verify", verify)
    graph.add_node("repair", repair)
    graph.add_conditional_edges(START, lambda _: "prepare" if deep else "verify",
                                ["prepare", "verify"])
    graph.add_edge("prepare", "analyze")
    graph.add_edge("analyze", "verify")
    graph.add_conditional_edges("verify", lambda s: "repair" if s.get("repairs", 0) < 2
                                and can_search(s) else END, ["repair", END])
    graph.add_edge("repair", "analyze")
    state = await graph.compile().ainvoke({
        "evidence": metadata(paper), "proposal": initial.proposal,
        "pending": query if initial.depth_needed else None,
        "gap_rq_ids": gap_rq_ids,
        "searches": [], "repair_used": False, "repairs": 0,
    })
    result = decide(gateway.topic, state)
    proposal = state.get("proposal")
    if proposal and proposal.supersedes:
        result["supersedes"] = list(proposal.supersedes)
    return result, state["repair_used"]


def decide(topic, state):
    verification = state["verification"]
    level = "fulltext" if any(e.field == "pdf" for e in state["evidence"]) else "abstract"
    text = contract.paper_text([e.model_dump() for e in state["evidence"]])
    policy = contract.evaluate(topic, verification, level, text)
    effective = policy["rules"]
    relatedness = policy["relatedness"]
    core_or_legacy = {rq_id for rq_id, relation in relatedness.items()
                      if relation in {"core", "legacy"}}
    relevant = [item for item in verification.relevance
                if item.verdict == "supported" and item.id in core_or_legacy]
    gaps = list(policy["gaps"])
    exclusions = [value for key, value in effective.items() if key.startswith("X")]
    gaps.extend(text for text, verdict in zip(topic.exclusions, exclusions)
                if verdict == "unknown")
    if state["proposal"].gap:
        gaps.append(state["proposal"].gap)
    basis = set()
    for match in verification.rules:
        if effective.get(match.id) not in {"unknown", "insufficient"}:
            basis.update(match.claim_indices)
    for match in verification.relevance:
        if match.verdict not in {"unknown", "insufficient"}:
            basis.update(match.claim_indices)
    evidence = {e.id: e.model_dump() for e in state["evidence"]}
    facts, fact_for_claim = [], {}
    for i, claim in enumerate(state["proposal"].claims):
        if verification.claims[i] != "supported":
            continue
        fact_id = new_id()
        fact_for_claim[i] = fact_id
        facts.append({"id": fact_id, "statement": claim.statement,
                      "decision_basis": i in basis,
                      "rq_ids": [r.id for r in relevant if i in r.claim_indices],
                      "evidence": [evidence[eid] for eid in claim.evidence_ids]})
    reading = reading_card(state["proposal"], verification, state["evidence"],
                           fact_for_claim, level)
    result = {"decision": policy["decision"], "reason": policy["reason"],
              "priority": policy["priority"],
              "relevance": [r.model_dump() for r in verification.relevance],
              "relatedness": relatedness,
              "scope_match": policy["scope_match"],
              "counter_checks": policy["counter_checks"],
              "scope_downgrades": policy["scope_downgrades"],
              "gate_status": policy["gate_status"],
              "recommendation": policy["recommendation"],
              "rules_semantics": "v2",
              "rules": effective,
              "rule_details": policy["rule_details"],
              "facts": facts,
              "questions": {q.rq_id: q.model_dump() for q in topic.questions},
              "exclusions": topic.exclusions,
              "unresolved_gaps": list(dict.fromkeys(gaps)),
              "evidence_status": "partial" if gaps else "complete",
              "reading": reading,
              "comparison": {"status": "not_applicable", "deltas": [], "suggestions": []}}
    result["evidence_key"] = memory.evidence_key(result)
    return result


async def compare(gateway, paper, result, snapshot, repair_used):
    current = [f for f in result["facts"] if f["rq_ids"]][:8]
    rq_ids = {rq for f in current for rq in f["rq_ids"]}

    history = [f for f in snapshot if paper_key(f["version"]) != paper_key(paper.version)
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

    async def round_trip(baseline, simplify=False):
        current_refs = {f"current-{i}": fact for i, fact in enumerate(current)}
        baseline_refs = {f"history-{i}": fact for i, fact in enumerate(baseline)}
        references = {**current_refs, **baseline_refs}
        data = {
            "questions": [q.model_dump() for q in gateway.topic.questions if q.rq_id in rq_ids],
            "current": slim([{**fact, "id": ref} for ref, fact in current_refs.items()]),
            "history": slim([{**fact, "id": ref} for ref, fact in baseline_refs.items()]),
        }
        instruction = (
            "Find concrete same-RQ method differences using "
            "both sides. A difference requires an explicit contrast on the same attribute; "
            "a detail absent from one excerpt is not evidence that it is absent from the "
            "paper. If both descriptions could describe the same mechanism, omit the "
            "difference and leave the issue unresolved. Suggest actionable reading, baseline or replication next steps with "
            "conditions and unknowns. Every suggestion must list at least one applicable "
            "condition and at least one unresolved item. When the two methods can be tested as "
            "alternatives, prefer one kind=baseline suggestion for the RQ. Link the single "
            "best-documented delta that directly answers the RQ, with PDF evidence on both "
            "sides. For an "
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
            "your deltas array. Request a history query only for a material gap.")
        if simplify:
            instruction += (
                " The previous draft could not be verified. Keep at most one delta that is "
                "directly supported by explicit mechanism sentences on both sides, and at most "
                "one suggestion that depends on it. Prefer concrete selection, scoring or "
                "feedback mechanics over broad characterizations. Drop anything the excerpts "
                "do not state.")
        draft = await gateway.ask("compare", instruction, data, Comparison)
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
        expected_deltas = {f"delta-{i}" for i in range(len(draft.deltas))}
        expected_suggestions = {f"suggestion-{i}" for i in range(len(draft.suggestions))}
        payload = {**data, "comparison": {
            "deltas": [{"id": f"delta-{i}", **item.model_dump()}
                       for i, item in enumerate(draft.deltas)],
            "suggestions": [{"id": f"suggestion-{i}", **item.model_dump()}
                            for i, item in enumerate(draft.suggestions)],
        }}
        instruction = (
            "Independently check each difference and "
            "suggestion against the supplied evidence. Verify the contrast itself, not only "
            "the individual claims: reject a difference if the cited descriptions could "
            "describe the same mechanism or a detail is merely absent on one side. "
            "Return one verdict per exact item ID in "
            "its matching array, even when the verdict is insufficient. For a baseline suggestion "
            "require a justified component swap, explicit controls, unresolved questions and "
            "no unsupported performance comparison. The stricter baseline requirements do not "
            "apply to kind=reading_replication: such a suggestion is supported when it names a "
            "specific claim or gap to check and the cited facts justify that check. A suggestion "
            "may recommend a test, replication or reading step whose outcome is unknown; an "
            "unsettled outcome or feasibility precondition is not itself insufficient. Mark a "
            "suggestion insufficient only when it relies on a claim the evidence contradicts, "
            "compares performance without matching conditions, or is not supported by the facts "
            "or verified delta it depends on. Evaluate whether the proposed test follows "
            "from the evidence under its stated controls. It does not need to be a published "
            "experiment. A feasibility unknown is acceptable when feasibility is a precondition "
            "and the advice does not assume it has already been established. Any matched budget must use a "
            "common unit across methods. Return history repair only for missing "
            "obtainable baseline evidence.")
        check = await gateway.ask("verify_comparison", instruction, payload, ComparisonCheck)

        def aligned(value):
            deltas = [entry.id for entry in value.deltas]
            suggestions = [entry.id for entry in value.suggestions]
            return (len(deltas) == len(set(deltas)) and set(deltas) == expected_deltas
                    and len(suggestions) == len(set(suggestions))
                    and set(suggestions) == expected_suggestions)

        if not aligned(check) and reserve(gateway, 2, 8):
            gateway.event("comparison_verdict_misalignment", version=paper.version,
                          expected_deltas=sorted(expected_deltas),
                          expected_suggestions=sorted(expected_suggestions),
                          got_deltas=[entry.id for entry in check.deltas],
                          got_suggestions=[entry.id for entry in check.suggestions])
            try:
                retry = await gateway.ask(
                    "verify_comparison",
                    instruction + " The previous response did not list exactly the required IDs. "
                    "Return exactly one entry for each of these IDs, using empty arrays when there "
                    f"are none. Delta IDs: {sorted(expected_deltas) or 'none'}. Suggestion IDs: "
                    f"{sorted(expected_suggestions) or 'none'}.", payload, ComparisonCheck)
            except Auth:
                raise
            except ToolError as exc:
                gateway.event("comparison_retry_unavailable", version=paper.version,
                              reason=str(exc))
            else:
                check = retry
        suggestion_ok = any(verdict == "supported" for verdict in
                            verdicts(check.suggestions, "suggestion",
                                     len(draft.suggestions)).values())
        if draft.suggestions and not suggestion_ok and reserve(gateway, 2, 8):
            # A suggestion may be rejected once by an overly strict check while
            # the deltas it depends on are accepted. Re-check it once; the
            # verdicts are still produced independently.
            gateway.event("comparison_suggestion_reverify", version=paper.version,
                          suggestions=len(draft.suggestions))
            try:
                retry = await gateway.ask(
                    "verify_comparison",
                    instruction + " Re-check every suggestion against its cited facts. A "
                    "kind=reading_replication suggestion needs only a specific gap justified by the "
                    "cited facts. A baseline suggestion with a component swap, explicit controls, "
                    "acknowledged unknowns and no unsupported performance claim should not be marked "
                    "insufficient merely because its outcome or feasibility is untested.",
                    payload, ComparisonCheck)
            except Auth:
                raise
            except ToolError as exc:
                gateway.event("comparison_retry_unavailable", version=paper.version,
                              reason=str(exc))
            else:
                check = retry
        return draft, check, references

    try:
        baseline = ranked()
        draft, check, references = await round_trip(baseline)
    except Auth:
        raise
    except ToolError as exc:
        gateway.event("comparison_unavailable", version=paper.version, reason=str(exc))
        return empty
    delta_verdicts = verdicts(check.deltas, "delta", len(draft.deltas))
    kept = {i for i, verdict in delta_verdicts.items() if verdict == "supported"}
    # A single simplified re-draft gives the verifier a cleaner target when a
    # plausible but over-broad draft was rejected wholesale. Verification is
    # still performed independently on the new draft.
    if draft.deltas and not kept and history and reserve(gateway, 4, 15):
        gateway.event("comparison_simplify_retry", version=paper.version,
                      drafts=len(draft.deltas))
        try:
            simple = await round_trip(baseline, simplify=True)
        except Auth:
            raise
        except ToolError as exc:
            gateway.event("comparison_retry_unavailable", version=paper.version,
                          reason=str(exc))
        else:
            simple_verdicts = verdicts(simple[1].deltas, "delta", len(simple[0].deltas))
            simple_kept = {i for i, verdict in simple_verdicts.items() if verdict == "supported"}
            if simple_kept:
                draft, check, references = simple
                delta_verdicts, kept = simple_verdicts, simple_kept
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
    gateway.event("comparison_draft", version=paper.version,
                  deltas=[{"index": i, "rationale": item.rationale[:300]}
                          for i, item in enumerate(draft.deltas)],
                  suggestions=[{"index": i, "kind": item.kind, "text": item.text[:300],
                                "deltas": item.delta_indices,
                                "conditions": item.conditions, "unknowns": item.unknowns}
                               for i, item in enumerate(draft.suggestions)])
    gateway.event("comparison_verdicts", version=paper.version,
                  deltas=delta_verdicts, suggestions=suggestion_verdicts)
    pdf_facts = {ref for ref, fact in references.items()
                 if any(e["page_index"] is not None for e in fact["evidence"])}
    cited_deltas = {i for i in kept if pdf_facts.intersection(draft.deltas[i].current_ids)
                    and pdf_facts.intersection(draft.deltas[i].baseline_ids)}
    suggestions = []
    for i, item in enumerate(draft.suggestions):
        dependencies = set(item.delta_indices)
        reason = None
        if suggestion_verdicts[i] != "supported":
            reason = "verification_" + suggestion_verdicts[i]
        elif not dependencies <= kept:
            reason = "depends_on_rejected_delta"
        elif item.kind == "baseline" and (
                len(dependencies) != 1 or not dependencies <= cited_deltas):
            reason = "needs_one_verified_delta_with_pdf_evidence"
        elif item.kind == "baseline" and (not item.conditions or not item.unknowns):
            reason = "missing_conditions_or_unknowns"
        if reason:
            gateway.event("comparison_suggestion_dropped", version=paper.version,
                          index=i, reason=reason)
            continue
        suggestions.append({**item.model_dump(),
                            "claim_ids": [references[ref]["id"] for ref in item.claim_ids]})
    status = "no_match" if history else "no_baseline"
    if kept:
        status = "compared"
    elif "insufficient" in delta_verdicts.values():
        status = "insufficient"
    gateway.event("comparison_status", version=paper.version, status=status,
                  history_facts=len(history), drafts=len(draft.deltas), kept=len(kept),
                  draft_suggestions=len(draft.suggestions), suggestions=len(suggestions))
    return {"status": status,
            "deltas": [{"index": i, **delta.model_dump(),
                        "current_ids": [references[ref]["id"] for ref in delta.current_ids],
                        "baseline_ids": [references[ref]["id"] for ref in delta.baseline_ids]}
                       for i, delta in enumerate(draft.deltas)
                       if i in kept],
            "suggestions": suggestions}
