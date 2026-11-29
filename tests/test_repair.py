import json

from pydantic import ValidationError

from paperwatch.documents import Analysis
from paperwatch.domain import PlannerDraft, Proposal, Triage, TopicDraft
from paperwatch.repair import (merge_fields, reduced_schema, repair_json,
                               repair_object, top_level_errors,
                               validate_or_repair)


def test_repair_json_fixes_duplicate_missing_and_trailing_commas():
    value, logs = repair_json('{"a":1,,"b":2,}')
    assert value == {"a": 1, "b": 2}
    assert any(item.startswith("comma:duplicate") for item in logs)

    value, logs = repair_json('{"a":1 "b":2}')
    assert value == {"a": 1, "b": 2}
    assert any(item.startswith("comma:missing") for item in logs)

    value, logs = repair_json('{"a":[1,2] "b":{"c":3}}')
    assert value == {"a": [1, 2], "b": {"c": 3}}


def test_repair_json_drops_stray_quote_and_token():
    value, logs = repair_json('{"a":[1,2]"}')
    assert value == {"a": [1, 2]}
    assert any("stray_quote" in item for item in logs)

    value, logs = repair_json('{"a":[1,2] x:"}')
    assert value == {"a": [1, 2]}
    assert any("stray_token" in item for item in logs)


def test_repair_json_keeps_root_and_ignores_trailing_data():
    value, logs = repair_json('{"a":1},"supersedes":[]}')
    assert value == {"a": 1}
    assert "trailing_data" in logs


def test_repair_json_strips_fences_and_prose():
    value, logs = repair_json('Here is the JSON:\n```json\n{"a": 1}\n```\nThanks')
    assert value == {"a": 1}
    assert "strip_fence" in logs

    value, _ = repair_json("See [1]. The payload is {\"a\": 1}")
    assert value == {"a": 1}


def test_repair_json_only_closes_when_not_truncated():
    assert repair_json('{"a":[1,2', allow_close=False)[0] is None
    assert repair_json('{"a":[1,2', allow_close=True)[0] == {"a": [1, 2]}


def test_repair_object_drops_unknown_keys_and_clamps_lengths():
    draft = {
        "mode": "focused",
        "questions": [{"rq_id": "rq1", "text": "t", "relevance_criteria": "c",
                       "requirements": ["r"], "priority": []}],
        "queries": [{"rq_ids": ["rq1"],
                     "term_groups": [["a", "b", "c", "d", "e"], ["a"]]}],
        "exclusions": [], "pending_confirmations": [],
        "suggested_categories": [], "suggested_lookback_days": None,
        "$defs": {"x": 1},
    }
    fixed, logs = repair_object(draft, TopicDraft)
    assert "$defs" not in fixed
    assert fixed["queries"][0]["term_groups"][0] == ["a", "b", "c", "d"]
    assert any("drop:extra" in item for item in logs)
    assert any("truncate:list" in item for item in logs)

    planner = {"rationale": "x" * 400,
               "queries": [{"rq_ids": ["rq1"], "rationale": "y" * 400,
                            "term_groups": [["a"]]}]}
    fixed, logs = repair_object(planner, PlannerDraft)
    assert len(fixed["rationale"]) == 300
    assert len(fixed["queries"][0]["rationale"]) == 300


def test_repair_object_never_guesses_enums_types_or_minimums():
    triage = {"signal": "Likely", "depth_needed": True, "high_priority": False,
              "proposal": {"claims": [], "gap": None, "search": None}}
    result, draft, logs, error = validate_or_repair(json.dumps(triage), Triage)
    assert result is None and draft is not None and error is not None

    proposal = {"claims": "bad", "gap": None, "search": None}
    result, draft, logs, error = validate_or_repair(json.dumps(proposal), Proposal)
    assert result is None and draft is not None and error is not None

    short_conflict = {
        "summary": [{"text": "s", "start": 1, "end": 1, "rq_ids": []}],
        "observations": [], "questions": [],
        "conflicts": [{"subject": "s", "statements": [
            {"text": "only", "source": "x", "start": 1, "end": 1, "rq_ids": []}]}],
    }
    result, draft, logs, error = validate_or_repair(json.dumps(short_conflict), Analysis)
    assert result is None and draft is not None


def test_validate_or_repair_reports_repairs_and_draft():
    content = ('{"claims":[],"gap":null,"search":null,'
               '"supersedes":[],"$defs":{}}')
    result, draft, logs, error = validate_or_repair(content, Proposal)
    assert result is not None and error is None
    assert any("drop:extra" in item for item in logs)
    assert draft is None


def test_top_level_errors_groups_root_and_field_errors():
    try:
        TopicDraft.model_validate({
            "mode": "focused",
            "questions": [{"rq_id": "rq1", "text": "t", "relevance_criteria": "c",
                           "requirements": [], "priority": []}],
            "queries": [{"rq_ids": ["rq1"], "term_groups": [["a"]]}],
            "exclusions": [], "pending_confirmations": [],
        })
    except ValidationError as exc:
        grouped = top_level_errors(exc)
        assert "" in grouped
        assert grouped[""][0]["type"] == "value_error"

    try:
        Proposal.model_validate({"claims": "bad", "gap": None, "search": None})
    except ValidationError as exc:
        grouped = top_level_errors(exc)
        assert "claims" in grouped


def test_reduced_schema_and_merge():
    reduced = reduced_schema(Analysis, ["conflicts"])
    assert set(reduced.model_json_schema()["properties"]) == {"conflicts"}
    repaired = reduced.model_validate({"conflicts": []})
    merged = merge_fields({"summary": [], "observations": [], "questions": [],
                           "conflicts": [{"subject": "old"}]}, repaired, ["conflicts"])
    assert merged["conflicts"] == []
    assert merged["summary"] == []


def test_topic_metrics_normalized_only_in_search_terms():
    draft = {"questions": [{"text": "What is Recall@10?"}],
             "queries": [{"term_groups": [["Recall@10", "user@example"]]}],
             "scope_contracts": [{"central_terms": ["nDCG@5"]}]}
    fixed, logs = repair_object(draft, TopicDraft)
    assert fixed["queries"][0]["term_groups"] == [["Recall at 10", "user@example"]]
    assert fixed["scope_contracts"][0]["central_terms"] == ["nDCG at 5"]
    assert fixed["questions"] == draft["questions"]
    assert len(logs) == 2


def test_draft_drops_rule_references_only_when_question_has_no_rules():
    draft = {"mode":"exploratory", "questions":[{"rq_id":"rq1","text":"Q","relevance_criteria":"R",
             "requirements":[],"priority":[]}], "queries":[{"rq_ids":["rq1"],"term_groups":[["BM25"]]}],
             "scope_contracts":[{"rq_id":"rq1","central_concept":"retrieval","central_rules":["R1.1"]}],
             "pending_confirmations":[], "exclusions":[]}
    result, _, logs, _ = validate_or_repair(json.dumps(draft), TopicDraft)
    assert result.scope_contracts[0].central_rules == []
    assert any("unbound_rules" in log for log in logs)
    draft["questions"][0]["requirements"] = ["explicit baseline"]
    draft["scope_contracts"][0]["central_rules"] = ["R1.2"]
    assert validate_or_repair(json.dumps(draft), TopicDraft)[0] is None
