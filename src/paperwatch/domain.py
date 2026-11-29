from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

Short = Annotated[str, Field(min_length=1, max_length=300)]
Text = Annotated[str, Field(max_length=1000)]
Version = Annotated[str, Field(pattern=r"^(\d{4}\.\d{4,5}|[a-z-]+(?:\.[A-Z]{2})?/\d{7})v[1-9]\d*$")]
Category = Annotated[str, Field(pattern=r"^[a-z-]+(?:\.[A-Za-z][A-Za-z0-9-]{0,15})?$")]
Term = Annotated[str, Field(pattern=r"^[a-zA-Z0-9][a-zA-Z0-9 -]{0,79}$")]
Verdict = Literal["supported", "contradicted", "insufficient"]
RuleVerdict = Literal["satisfied", "violated", "unknown", "not_triggered"]
Relatedness = Literal["core", "adjacent", "unrelated", "insufficient"]
CounterVerdict = Literal["none", "counterevidence", "insufficient"]


class Schema(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class Question(Schema):
    rq_id: Short
    text: Short
    relevance_criteria: Short
    requirements: list[Short] = Field(max_length=4)
    priority: list[Short] = Field(default_factory=list, max_length=4)


TermGroup = Annotated[list[Term], Field(min_length=1, max_length=4)]
LegacyQuery = Annotated[list[Term], Field(min_length=1, max_length=6)]


class Query(Schema):
    rq_ids: list[Short] = Field(min_length=1, max_length=3)
    term_groups: list[TermGroup] = Field(min_length=1, max_length=3)


def validate_query_rqs(questions, queries):
    rq_ids = {question.rq_id for question in questions}
    if len(rq_ids) != len(questions):
        raise ValueError("RQ IDs must be unique")
    for query in queries:
        if isinstance(query, Query) and (
            len(set(query.rq_ids)) != len(query.rq_ids) or not set(query.rq_ids) <= rq_ids
        ):
            raise ValueError("Query must reference distinct configured RQ IDs")


class ScopeContract(Schema):
    rq_id: Short
    central_concept: Short
    allowed_adjacent: list[Short] = Field(default_factory=list, max_length=4)
    excluded_families: list[Short] = Field(default_factory=list, max_length=4)
    # Explicit rule ids that carry the central concept (e.g. ["R1.2"]). When
    # present they win over the term-overlap fallback.
    central_rules: list[Short] = Field(default_factory=list, max_length=4)
    central_terms: list[Term] = Field(default_factory=list, max_length=12)


def validate_scope_contracts(questions, contracts):
    """Structural checks for optional scope contracts.

    Empty contracts always pass so old topic revisions keep loading. Missing
    contracts are a warning (see contract.soft_conflicts), not an error.
    """
    rqs = [question.rq_id for question in questions]
    ids = [item.rq_id for item in contracts]
    if len(set(ids)) != len(ids) or not set(ids) <= set(rqs):
        raise ValueError("Scope contracts must reference distinct configured RQ IDs")
    positions = {question.rq_id: index for index, question in enumerate(questions, 1)}
    by_rq = {question.rq_id: question for question in questions}
    for item in contracts:
        index = positions[item.rq_id]
        valid = {f"R{index}.{j}"
                 for j in range(1, len(by_rq[item.rq_id].requirements) + 1)}
        if not set(item.central_rules) <= valid:
            raise ValueError("Scope central_rules must name this RQ's decisive requirements")
        overlap = ({term.casefold() for term in item.allowed_adjacent}
                   & {term.casefold() for term in item.excluded_families})
        if overlap:
            raise ValueError("A family cannot be both allowed_adjacent and excluded")


class Clarification(Schema):
    question: Short
    answer: Short


class Topic(Schema):
    clarifications: list[Clarification] = Field(default_factory=list, max_length=6)
    name: Short
    intent: Short
    background: Text = ""
    mode: Literal["focused", "exploratory"]
    questions: list[Question] = Field(min_length=1, max_length=3)
    scope_contracts: list[ScopeContract] = Field(default_factory=list, max_length=3)
    exclusions: list[Short] = Field(default_factory=list, max_length=4)
    queries: list[Query | LegacyQuery] = Field(min_length=1, max_length=3)
    # Empty categories means the whole of arXiv (no category scope filter).
    categories: list[Category] = Field(default_factory=list, max_length=10)
    pending_confirmations: list[Short] = Field(default_factory=list, max_length=6)
    seeds: list[Version] = Field(default_factory=list, max_length=3)
    fixture_versions: list[Version] = Field(default_factory=list, max_length=10)
    history_exclusions: list[Short] = Field(default_factory=list, max_length=100)
    lookback_days: int = Field(default=7, ge=1, le=30)
    expansion: bool = False
    interval_minutes: int | None = Field(default=None, ge=30, le=43200)
    max_cost: Decimal = Field(strict=False, gt=0, le=100, allow_inf_nan=False)
    # Optional multi-round drain budget. None records cycle spend without
    # capping it; when set, runs stop opening new model requests once the
    # cycle's derived spend would exceed it.
    cycle_cost: Decimal | None = Field(default=None, strict=False, gt=0, le=500,
                                       allow_inf_nan=False)
    max_requests: int = Field(default=60, ge=1, le=150)
    max_seconds: int = Field(default=1800, ge=5, le=1800)
    max_http: int = Field(default=40, ge=1, le=60)
    max_candidates: int = Field(default=8, ge=1, le=20)
    max_deep: int = Field(default=3, ge=1, le=10)

    @model_validator(mode="after")
    def validate_configuration(self):
        validate_query_rqs(self.questions, self.queries)
        validate_scope_contracts(self.questions, self.scope_contracts)
        if self.mode == "focused" and any(not q.requirements for q in self.questions):
            raise ValueError("Focused RQs need at least one decisive requirement")
        return self

    def rules(self):
        return {
            **{f"R{i}.{j}": rule for i, q in enumerate(self.questions, 1)
               for j, rule in enumerate(q.requirements, 1)},
            **{f"X{i}": rule for i, rule in enumerate(self.exclusions, 1)},
        }


class DraftQuestion(Schema):
    rq_id: Short
    text: Short
    relevance_criteria: Short
    requirements: list[Short] = Field(max_length=4)
    priority: list[Short] = Field(max_length=4)


class TopicDraft(Schema):
    mode: Literal["focused", "exploratory"]
    name: Short | None = None
    questions: list[DraftQuestion] = Field(min_length=1, max_length=3)
    scope_contracts: list[ScopeContract] = Field(default_factory=list, max_length=3)
    queries: list[Query] = Field(min_length=1, max_length=3)
    exclusions: list[Short] = Field(max_length=4)
    pending_confirmations: list[Short] = Field(max_length=6)
    # Advisory only: the user must confirm before these touch source
    # authorization (categories) or execution policy (lookback window).
    suggested_categories: list[Category] = Field(default_factory=list, max_length=10)
    suggested_lookback_days: int | None = Field(default=None, ge=1, le=30)

    @model_validator(mode="after")
    def validate_configuration(self):
        validate_query_rqs(self.questions, self.queries)
        validate_scope_contracts(self.questions, self.scope_contracts)
        if self.mode == "focused" and any(not q.requirements for q in self.questions):
            raise ValueError("Focused RQs need at least one decisive requirement")
        return self


class Paper(Schema):
    version: Version
    title: str
    abstract: str
    updated: str | None
    categories: list[Category]

    @property
    def url(self):
        return f"https://arxiv.org/abs/{self.version}"


class Evidence(Schema):
    id: str
    field: Literal["title", "abstract", "pdf"]
    page_index: int | None
    start: int
    end: int
    quote: str
    source_hash: str


class Claim(Schema):
    statement: Short
    evidence_ids: list[Short] = Field(min_length=1, max_length=3)


class CardField(Schema):
    text: Short | None = None
    claim_indices: list[int] = Field(default_factory=list, max_length=8)


class ReadingCard(Schema):
    method: CardField = Field(default_factory=CardField)
    contribution: CardField = Field(default_factory=CardField)
    baseline: CardField = Field(default_factory=CardField)
    metric: CardField = Field(default_factory=CardField)
    limitation: CardField = Field(default_factory=CardField)


READING_FIELDS = ("method", "contribution", "baseline", "metric", "limitation")
READING_VERSION = 1


class Proposal(Schema):
    claims: list[Claim] = Field(max_length=8)
    gap: Short | None
    gap_rq_ids: list[Short] = Field(default_factory=list, max_length=3)
    search: Short | None
    reading: ReadingCard | None = None
    # Prior facts (supplied in the analyze payload) the new evidence refutes.
    supersedes: list[Short] = Field(default_factory=list, max_length=8)


class Triage(Schema):
    signal: Literal["clear_negative", "possible_match", "likely_match"]
    depth_needed: bool
    high_priority: bool
    proposal: Proposal
    reason: Short | None = None


class RuleMatch(Schema):
    id: Short
    verdict: RuleVerdict
    claim_indices: list[int] = Field(max_length=8)
    reason: Short | None = None


class Relevance(Schema):
    id: Short
    verdict: Verdict
    claim_indices: list[int] = Field(max_length=8)
    high_priority: bool
    reason: Short | None = None


class ScopeMatch(Schema):
    rq_id: Short
    relation: Relatedness
    reason: Short | None = None
    claim_indices: list[int] = Field(default_factory=list, max_length=8)


class CounterCheck(Schema):
    rq_id: Short
    verdict: CounterVerdict
    reason: Short | None = None
    claim_indices: list[int] = Field(default_factory=list, max_length=8)


class Verification(Schema):
    claims: list[Verdict] = Field(max_length=8)
    rules: list[RuleMatch] = Field(max_length=16)
    relevance: list[Relevance] = Field(max_length=3)
    scope: list[ScopeMatch] = Field(default_factory=list, max_length=3)
    counter: list[CounterCheck] = Field(default_factory=list, max_length=3)
    repair_search: Short | None


class ExpansionQuery(Query):
    rationale: Short


class Expansion(Schema):
    queries: list[ExpansionQuery] = Field(max_length=2)


PlanStop = Literal["continue", "coverage_sufficient", "gap_resolved"]


class PlannerQuery(Query):
    rationale: Short
    family: Short | None = None


class PlanFocus(Schema):
    rq_id: Short
    weight: Literal["low", "normal", "high"]
    reason: Short | None = None


class PlannerTask(Schema):
    kind: Literal["read", "verify", "note"]
    target: Short
    rq_id: Short | None = None
    reason: Short | None = None


class PlannerDraft(Schema):
    queries: list[PlannerQuery] = Field(default_factory=list, max_length=2)
    focuses: list[PlanFocus] = Field(default_factory=list, max_length=3)
    probes: list[Short] = Field(default_factory=list, max_length=3)
    tasks: list[PlannerTask] = Field(default_factory=list, max_length=3)
    stop: PlanStop | None = None
    rationale: Short


class StateChange(Schema):
    kind: Literal["new", "refuted", "converged", "corrected"]
    text: Short


class StateRq(Schema):
    rq_id: Short
    summary: Short
    resolved_questions: list[Short] = Field(default_factory=list, max_length=3)
    resolved_fact_ids: list[Short] = Field(default_factory=list, max_length=6)
    changes: list[StateChange] = Field(default_factory=list, max_length=3)
    confidence: Literal["low", "medium", "high"]


class StateDraft(Schema):
    rqs: list[StateRq] = Field(min_length=1, max_length=3)
    rationale: Short | None = None


class Delta(Schema):
    rq_id: Short
    rationale: Short
    current_ids: list[Short] = Field(min_length=1, max_length=4)
    baseline_ids: list[Short] = Field(min_length=1, max_length=4)


class Suggestion(Schema):
    rq_id: Short
    kind: Literal["reading_replication", "baseline"] = "reading_replication"
    text: Short
    claim_ids: list[Short] = Field(min_length=1, max_length=5)
    delta_indices: list[int] = Field(max_length=3)
    conditions: list[Short] = Field(max_length=4)
    unknowns: list[Short] = Field(max_length=4)


class Comparison(Schema):
    deltas: list[Delta] = Field(max_length=4)
    suggestions: list[Suggestion] = Field(max_length=4)
    history_query: Short | None


class ComparisonVerdict(Schema):
    id: Short
    verdict: Verdict
    reason: Short | None = None


class ComparisonCheck(Schema):
    deltas: list[ComparisonVerdict] = Field(max_length=4)
    suggestions: list[ComparisonVerdict] = Field(max_length=4)
    repair_side: Literal["current", "history"] | None
    repair_query: Short | None


MatrixField = Literal["method", "contribution", "baseline", "metric", "limitation"]
MatrixBoundaryKind = Literal["coverage", "evidence", "comparability", "uncertainty"]


class MatrixJudgment(Schema):
    reading_order: list[Short] = Field(min_length=1, max_length=8)
    rationale: Short
    fact_ids: list[Short] = Field(min_length=1, max_length=8)


class MatrixDelta(Schema):
    field: MatrixField
    paper_ids: list[Short] = Field(min_length=2, max_length=5)
    rationale: Short
    fact_ids: list[Short] = Field(min_length=1, max_length=6)


class MatrixAdvice(Schema):
    kind: Literal["reading", "replication"]
    text: Short
    paper_ids: list[Short] = Field(min_length=1, max_length=5)
    conditions: list[Short] = Field(min_length=1, max_length=2)
    unknowns: list[Short] = Field(min_length=1, max_length=2)
    fact_ids: list[Short] = Field(min_length=1, max_length=6)


class MatrixBoundary(Schema):
    kind: MatrixBoundaryKind
    text: Short
    fact_ids: list[Short] = Field(default_factory=list, max_length=6)


class MatrixDraft(Schema):
    judgment: MatrixJudgment
    deltas: list[MatrixDelta] = Field(default_factory=list, max_length=3)
    advice: list[MatrixAdvice] = Field(default_factory=list, max_length=3)
    boundaries: list[MatrixBoundary] = Field(default_factory=list, max_length=3)


class MatrixVerdict(Schema):
    id: Short
    verdict: Verdict
    reason: Short | None = None


class MatrixCheck(Schema):
    judgment: MatrixVerdict | None = None
    deltas: list[MatrixVerdict] = Field(default_factory=list, max_length=3)
    advice: list[MatrixVerdict] = Field(default_factory=list, max_length=3)
    boundaries: list[MatrixVerdict] = Field(default_factory=list, max_length=3)
