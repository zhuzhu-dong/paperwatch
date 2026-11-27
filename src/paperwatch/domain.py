from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

Short = Annotated[str, Field(min_length=1, max_length=300)]
Version = Annotated[str, Field(pattern=r"^(\d{4}\.\d{4,5}|[a-z-]+(?:\.[A-Z]{2})?/\d{7})v[1-9]\d*$")]
Category = Annotated[str, Field(pattern=r"^[a-z-]+(?:\.[A-Za-z][A-Za-z0-9-]{0,15})?$")]
Term = Annotated[str, Field(pattern=r"^[a-zA-Z0-9][a-zA-Z0-9 -]{0,79}$")]
Verdict = Literal["supported", "contradicted", "insufficient"]
RuleVerdict = Literal["satisfied", "violated", "unknown", "not_triggered"]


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


class Topic(Schema):
    name: Short
    intent: Short
    mode: Literal["focused", "exploratory"]
    questions: list[Question] = Field(min_length=1, max_length=3)
    exclusions: list[Short] = Field(default_factory=list, max_length=4)
    queries: list[Query | LegacyQuery] = Field(min_length=1, max_length=3)
    categories: list[Category] = Field(min_length=1, max_length=10)
    seeds: list[Version] = Field(default_factory=list, max_length=3)
    fixture_versions: list[Version] = Field(default_factory=list, max_length=10)
    history_exclusions: list[Short] = Field(default_factory=list, max_length=100)
    lookback_days: int = Field(default=7, ge=1, le=30)
    expansion: bool = False
    interval_minutes: int | None = Field(default=None, ge=30, le=43200)
    max_cost: Decimal = Field(strict=False, gt=0, le=100, allow_inf_nan=False)
    max_requests: int = Field(default=40, ge=1, le=150)
    max_seconds: int = Field(default=300, ge=5, le=1800)
    max_http: int = Field(default=16, ge=1, le=30)
    max_candidates: int = Field(default=8, ge=1, le=20)
    max_deep: int = Field(default=2, ge=1, le=10)

    @model_validator(mode="after")
    def validate_configuration(self):
        validate_query_rqs(self.questions, self.queries)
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
    questions: list[DraftQuestion] = Field(min_length=1, max_length=3)
    queries: list[Query] = Field(min_length=1, max_length=3)
    exclusions: list[Short] = Field(max_length=4)
    pending_confirmations: list[Short] = Field(max_length=6)

    @model_validator(mode="after")
    def validate_configuration(self):
        validate_query_rqs(self.questions, self.queries)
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


class Proposal(Schema):
    claims: list[Claim] = Field(max_length=8)
    gap: Short | None
    gap_rq_ids: list[Short] = Field(default_factory=list, max_length=3)
    search: Short | None


class Triage(Schema):
    signal: Literal["clear_negative", "possible_match", "likely_match"]
    depth_needed: bool
    high_priority: bool
    proposal: Proposal


class RuleMatch(Schema):
    id: Short
    verdict: RuleVerdict
    claim_indices: list[int] = Field(max_length=8)


class Relevance(Schema):
    id: Short
    verdict: Verdict
    claim_indices: list[int] = Field(max_length=8)
    high_priority: bool


class Verification(Schema):
    claims: list[Verdict] = Field(max_length=8)
    rules: list[RuleMatch] = Field(max_length=16)
    relevance: list[Relevance] = Field(max_length=3)
    repair_search: Short | None


class ExpansionQuery(Query):
    rationale: Short


class Expansion(Schema):
    queries: list[ExpansionQuery] = Field(max_length=2)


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


class ComparisonCheck(Schema):
    deltas: list[ComparisonVerdict] = Field(max_length=4)
    suggestions: list[ComparisonVerdict] = Field(max_length=4)
    repair_side: Literal["current", "history"] | None
    repair_query: Short | None
