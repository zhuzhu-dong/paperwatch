from decimal import Decimal

import pytest
from pydantic import ValidationError

from paperwatch import contract
from paperwatch.domain import (CounterCheck, Relevance, RuleMatch, ScopeContract,
                               ScopeMatch, Topic, Verification)
from paperwatch.storage import current_questions, question_key

SCOPE = {
    "rq_id": "rq1",
    "central_concept": "token-sparse attention selection",
    "allowed_adjacent": ["sparse-attention variants"],
    "excluded_families": ["KV cache compression"],
    "central_rules": ["R1.2"],
}


def make_topic(scope=None, mode="focused", requirements=None):
    requirements = requirements or ["Reports measured throughput or latency",
                                    "Sparse attention method for KV cache memory"]
    return Topic.model_validate({
        "name": "contract", "intent": "test", "mode": mode,
        "questions": [{
            "rq_id": "rq1",
            "text": "Which sparse attention methods reduce inference-time KV memory?",
            "relevance_criteria": "Sparse attention methods with measured latency",
            "requirements": requirements, "priority": [],
        }],
        "scope_contracts": [scope] if scope else [],
        "queries": [["sparse", "attention"]],
        "categories": [],
        "max_cost": Decimal("1"),
    })


def make_verification(relation="core", rules=None, counter=None, claims=None):
    rules = rules or {"R1.1": "satisfied", "R1.2": "satisfied",
                      "X1": "not_triggered"}
    claims = claims or ["supported"]
    matches = []
    for rule_id, verdict in rules.items():
        indices = [0] if verdict == "satisfied" else []
        matches.append(RuleMatch(id=rule_id, verdict=verdict,
                                 claim_indices=indices))
    return Verification(
        claims=claims, rules=matches,
        relevance=[Relevance(id="rq1", verdict="supported", claim_indices=[0],
                             high_priority=True)],
        scope=[ScopeMatch(rq_id="rq1", relation=relation, claim_indices=[0])]
        if relation else [],
        counter=counter or [CounterCheck(rq_id="rq1", verdict="none")],
        repair_search=None,
    )


def evaluate(topic, verification, level="fulltext", text=""):
    return contract.evaluate(topic, verification, level, text)


def test_scope_key_legacy_stable_and_changes():
    legacy = make_topic()
    assert contract.scope_key(legacy) is None
    one = make_topic(SCOPE)
    assert contract.scope_key(one) is not None
    first = contract.scope_key(one)
    assert contract.scope_key(make_topic(dict(SCOPE))) == first
    changed = make_topic({**SCOPE, "central_concept": "other concept"})
    assert contract.scope_key(changed) != first


def test_scope_key_ignores_family_order():
    first = make_topic({**SCOPE, "allowed_adjacent": ["b", "a"],
                        "excluded_families": ["y", "x"]})
    second = make_topic({**SCOPE, "allowed_adjacent": ["a", "b"],
                         "excluded_families": ["x", "y"]})
    assert contract.scope_key(first) == contract.scope_key(second)


def test_scope_does_not_change_question_key():
    legacy = make_topic()
    scoped = make_topic(SCOPE)
    assert current_questions(legacy) == current_questions(scoped)
    assert question_key(current_questions(legacy)) == question_key(
        current_questions(scoped))


def test_cap_relation_only_demotes_core_on_excluded_phrase():
    relation, hits = contract.cap_relation(
        "core", "We study lossless KV cache compression.", ["KV cache compression"])
    assert relation == "adjacent" and hits
    relation, hits = contract.cap_relation(
        "core", "We select token-sparse attention blocks.", ["KV cache compression"])
    assert relation == "core" and not hits
    relation, _ = contract.cap_relation(
        "unrelated", "KV cache compression", ["KV cache compression"])
    assert relation == "unrelated"


def test_central_rules_explicit_and_heuristic():
    explicit = make_topic(SCOPE)
    assert contract.central_rule_ids(explicit)["rq1"] == {"R1.2"}
    heuristic = make_topic({**SCOPE, "central_rules": []})
    assert contract.central_rule_ids(heuristic)["rq1"] == {"R1.2"}


def test_adjacent_never_includes_and_central_rule_is_downgraded():
    result = evaluate(make_topic(SCOPE), make_verification("adjacent"))
    assert result["decision"] == "skip"
    assert result["rules"]["R1.2"] == "unknown"
    assert result["relatedness"]["rq1"] == "adjacent"
    assert result["scope_downgrades"]
    assert result["recommendation"]["action"] == "skip"
    assert result["recommendation"]["depth"] == "fulltext"


def test_core_with_all_rules_includes_and_reports_details():
    result = evaluate(make_topic(SCOPE), make_verification("core"))
    assert result["decision"] == "include"
    assert result["priority"] == "high"
    assert result["recommendation"]["abstract_only"] is False
    assert result["gate_status"]["rq1"]["status"] == "satisfied"


def test_excluded_family_cap_blocks_a_wrong_core_label():
    result = evaluate(make_topic(SCOPE), make_verification("core"),
                      text="We introduce lossless KV cache compression.")
    assert result["relatedness"]["rq1"] == "adjacent"
    assert result["decision"] == "skip"
    assert result["rules"]["R1.2"] == "unknown"


def test_unknown_gate_reviews_and_x_semantics_are_unchanged():
    review = evaluate(make_topic(SCOPE),
                      make_verification("core", {"R1.1": "satisfied",
                                                 "R1.2": "unknown",
                                                 "X1": "not_triggered"}))
    assert review["decision"] == "review"
    hit = evaluate(make_topic(SCOPE),
                   make_verification("core", {"R1.1": "satisfied",
                                              "R1.2": "satisfied",
                                              "X1": "violated"}))
    assert hit["decision"] == "skip"
    assert "Explicit exclusion" in hit["reason"]
    unclear = evaluate(make_topic(SCOPE),
                       make_verification("core", {"R1.1": "satisfied",
                                                  "R1.2": "satisfied",
                                                  "X1": "unknown"}))
    assert unclear["decision"] == "review"


def test_blocking_counter_requires_supported_evidence():
    blocking = make_verification(
        "core", counter=[CounterCheck(rq_id="rq1", verdict="counterevidence",
                                      claim_indices=[0])])
    result = evaluate(make_topic(SCOPE), blocking,
                      text="We study lossless KV cache compression.")
    assert result["recommendation"]["action"] == "skip"
    unsupported = make_verification(
        "core", claims=["insufficient"],
        counter=[CounterCheck(rq_id="rq1", verdict="counterevidence",
                              claim_indices=[0])])
    result = evaluate(make_topic(SCOPE), unsupported)
    assert result["recommendation"]["action"] == "include"


def test_exploratory_adjacent_is_not_included():
    exploratory = make_topic(SCOPE, mode="exploratory", requirements=[])
    adjacent = make_verification("adjacent")
    assert evaluate(exploratory, adjacent)["decision"] == "skip"
    core = make_verification("core")
    assert evaluate(exploratory, core)["decision"] == "include"


def test_contracted_abstract_core_reviews_but_legacy_abstract_includes():
    contracted = evaluate(make_topic(SCOPE), make_verification("core"),
                          level="abstract")
    assert contracted["decision"] == "review"
    assert contracted["recommendation"]["abstract_only"] is True
    legacy = evaluate(make_topic(), make_verification("core"), level="abstract")
    assert legacy["decision"] == "include"


def test_legacy_topic_without_contract_keeps_old_behavior():
    result = evaluate(make_topic(), make_verification("core"))
    assert result["decision"] == "include"
    assert result["relatedness"]["rq1"] == "legacy"


def test_central_terms_are_tokenized():
    topic = make_topic({**SCOPE, "central_concept": "something else",
                        "central_terms": ["kv cache"], "central_rules": []},
                       requirements=["KV cache compression for inference"])
    assert contract.central_rule_ids(topic)["rq1"] == {"R1.1"}


def test_legacy_insufficient_relevance_reviews_with_gap():
    verification = make_verification("core").model_copy(update={
        "relevance": [Relevance(id="rq1", verdict="insufficient",
                                claim_indices=[], high_priority=False)]})
    result = evaluate(make_topic(), verification)
    assert result["decision"] == "review"
    assert result["gaps"]


def test_matrix_supported_rqs_falls_back_to_relevance_for_legacy():
    from paperwatch.matrix import supported_rqs

    result = {"relatedness": {"rq1": "legacy"},
              "relevance": [{"id": "rq1", "verdict": "supported"}]}
    assert supported_rqs(result) == {"rq1"}
    result = {"relatedness": {"rq1": "legacy"},
              "relevance": [{"id": "rq1", "verdict": "insufficient"}]}
    assert supported_rqs(result) == set()
    result = {"relatedness": {"rq1": "core"},
              "relevance": [{"id": "rq1", "verdict": "insufficient"}]}
    assert supported_rqs(result) == {"rq1"}


def test_hard_scope_validation_blocks_structural_conflicts():
    with pytest.raises(ValidationError, match="both allowed_adjacent and excluded"):
        make_topic({**SCOPE, "allowed_adjacent": ["KV cache compression"]})
    with pytest.raises(ValidationError, match="central_rules"):
        make_topic({**SCOPE, "central_rules": ["R9.9"]})
    with pytest.raises(ValidationError, match="configured RQ"):
        make_topic({**SCOPE, "rq_id": "rq9"})


def test_soft_conflicts_warn_but_do_not_block():
    warnings = contract.soft_conflicts(make_topic())
    assert warnings and warnings[0]["code"] == "missing_scope"
    scoped = make_topic(SCOPE)
    codes = {item["code"] for item in contract.soft_conflicts(scoped)}
    assert "missing_scope" not in codes
