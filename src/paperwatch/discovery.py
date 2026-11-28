import json
import os
from datetime import UTC, datetime, timedelta
from pathlib import Path
from urllib.parse import urlencode

from defusedxml import ElementTree
from defusedxml.common import DefusedXmlException

from .domain import Expansion, Paper, Query
from .tools import Auth, ToolError

ATOM = "{http://www.w3.org/2005/Atom}"


def stamp(value):
    result = datetime.fromisoformat(value)
    if result.tzinfo is None:
        raise ValueError("Source timestamp lacks timezone")
    return result.astimezone(UTC)


async def page(gateway, *, stage="arxiv", **params):
    data = await gateway.source("https://export.arxiv.org/api/query?" + urlencode(params),
                                2_000_000, {"application/atom+xml", "application/xml", "text/xml"},
                                stage)
    return parse_feed(data)


def parse_feed(data):
    try:
        root = ElementTree.fromstring(data)
        if root.tag != ATOM + "feed":
            raise ValueError
        papers = []
        for entry in root.findall(ATOM + "entry"):
            identifier = entry.findtext(ATOM + "id").split("/abs/", 1)[1]
            if identifier.startswith("error"):
                raise ValueError
            papers.append(Paper(version=identifier, title=entry.findtext(ATOM + "title", ""),
                                abstract=entry.findtext(ATOM + "summary", ""),
                                updated=entry.findtext(ATOM + "updated"),
                                categories=[c.attrib["term"] for c in entry.findall(ATOM + "category")]))
        return papers
    except (ValueError, IndexError, AttributeError, KeyError, ElementTree.ParseError,
            DefusedXmlException):
        raise ToolError("Invalid Atom feed") from None


async def exact(gateway, versions):
    if not versions:
        return []
    found = await page(gateway, id_list=",".join(versions), max_results=len(versions))
    allowed = set(versions)
    returned = {paper.version for paper in found}
    gateway.event("exact_coverage", missing=sorted(allowed - returned))
    return [paper for paper in found if paper.version in allowed]


def fixture_dir():
    root = os.getenv("PAPERWATCH_FIXTURE_DIR")
    return Path(root) if root else None


async def fixtures(gateway, versions):
    root = fixture_dir()
    if root is None:
        return await exact(gateway, versions)
    try:
        with (root / "papers.json").open(encoding="utf-8") as handle:
            papers = [Paper.model_validate(row) for row in json.load(handle)]
    except (OSError, ValueError, TypeError):
        raise ToolError("Invalid operator fixture manifest") from None
    index = {p.version: p for p in papers}
    gateway.event("fixture_input", versions=versions,
                  missing=[v for v in versions if v not in index])
    return [index[v] for v in versions if v in index]


def groups(query):
    return query.term_groups if isinstance(query, Query) else [query]


def query_text(query, categories):
    words = " AND ".join("(" + " OR ".join(f'all:"{term}"' for term in group) + ")"
                         for group in groups(query))
    if not categories:
        return words
    scope = " OR ".join(f"cat:{category}" for category in categories)
    return f"{words} AND ({scope})"


def query_key(query):
    return frozenset(frozenset(term.casefold() for term in group) for group in groups(query))


def query_rqs(query, topic):
    # Legacy flat queries predate RQ links; attribute them to all configured RQs.
    return list(query.rq_ids) if isinstance(query, Query) else [q.rq_id for q in topic.questions]


async def scan(gateway, revision, terms, end, expanded=False, rationale=None):
    topic = gateway.topic
    query = query_text(terms, topic.categories)
    default = end - timedelta(days=min(7, topic.lookback_days) if expanded else topic.lookback_days)
    rows = gateway.store.rows("SELECT through,pending FROM scans WHERE revision=? AND query=?",
                              (revision, query)) if not expanded else []
    start = default
    if rows:
        row = rows[0]
        if row["pending"]:
            start = stamp(row["pending"])
        elif row["through"]:
            start = stamp(row["through"]) - timedelta(hours=48)
    candidates = {}
    previous = None
    complete = False
    reason = "page_limit"
    for offset in range(0, 50 if expanded else 200, 50):
        if gateway.http_count >= topic.max_http - 1 or gateway.remaining() < 45:
            reason = "reserved_for_investigation"
            break
        try:
            papers = await page(gateway, stage="arxiv_expanded" if expanded else "arxiv_base",
                                search_query=query, sortBy="lastUpdatedDate",
                                sortOrder="descending", start=offset, max_results=50)
            times = [stamp(p.updated) for p in papers]
            ordered = ([previous] if previous else []) + times
            if any(a < b for a, b in zip(ordered, ordered[1:])):
                reason = "source_order"
                break
        except (ToolError, ValueError, TypeError) as exc:
            reason = "source_unavailable"
            gateway.event("source_unavailable", reason=str(exc) if isinstance(exc, ToolError)
                          else "Invalid source time")
            break
        for paper, updated in zip(papers, times):
            if (start <= updated <= end
                    and (not topic.categories
                         or set(paper.categories).intersection(topic.categories))):
                candidates[paper.version] = paper
        if len(papers) < 50 or (times and times[-1] < start):
            complete, reason = True, "observed_window_complete"
            break
        previous = times[-1]
    # Review and commit the watermark only after the corresponding business run finishes.
    checkpoint = None if expanded else (revision, query, end.isoformat() if complete else
                  rows[0]["through"] if rows else None, None if complete else start.isoformat())
    rq_ids = query_rqs(terms, topic)
    gateway.event("discovery", origin="expanded" if expanded else "base", query=query,
                  rq_ids=rq_ids,
                  rationale=rationale, coverage="complete" if complete else "partial",
                  start=start.isoformat(), end=end.isoformat(), reason=reason,
                  versions=list(candidates))
    return candidates, checkpoint


def _record(sources, results, query, origin, topic):
    source = {"origin": origin, "query": query_text(query, topic.categories),
              "rq_ids": query_rqs(query, topic)}
    for version in results:
        sources.setdefault(version, []).append(source)


async def run_queries(gateway, revision, end, queries, sources, seen=None):
    """Execute supplemental queries without committing watermarks.

    `seen` is the shared dedupe set across waves; when omitted it starts from
    the configured queries.
    """
    topic = gateway.topic
    if seen is None:
        seen = {query_key(query) for query in topic.queries}
    rq_ids = {question.rq_id for question in topic.questions}
    additions, accepted = {}, []
    for candidate in queries:
        key = query_key(candidate)
        if (key in seen or len(set(candidate.rq_ids)) != len(candidate.rq_ids)
                or not set(candidate.rq_ids) <= rq_ids):
            gateway.event("extension_denied")
            continue
        seen.add(key)
        results, _ = await scan(gateway, revision, candidate, end, True,
                                getattr(candidate, "rationale", None))
        accepted.append(candidate)
        _record(sources, results, candidate, "expanded", topic)
        additions.update(results)
    return additions, accepted


async def discover(gateway, revision, end, planner=None):
    base, additions, checkpoints, sources = {}, {}, [], {}
    topic = gateway.topic

    for query in topic.queries:
        results, checkpoint = await scan(gateway, revision, query, end)
        base.update(results)
        checkpoints.append(checkpoint)
        _record(sources, results, query, "base", topic)
    if not base and topic.categories:
        gateway.event("scope_hint", categories=topic.categories,
                      reason="base queries returned no candidates within the configured categories")
    seen = {query_key(query) for query in topic.queries}
    if planner is not None:
        # The planner decides supplemental queries after seeing base coverage.
        proposed = await planner(base, sources, seen)
        results, _ = await run_queries(gateway, revision, end, proposed, sources, seen)
        additions = {version: paper for version, paper in results.items()
                     if version not in base}
    elif (topic.expansion and gateway.requests + 6 < topic.max_requests
            and gateway.remaining() >= 70 and gateway.can_reserve(7)):
        try:
            proposal = await gateway.ask("expand", "Propose up to two supplemental arXiv queries "
                "linked to confirmed RQs. Aim for papers the fixed queries could miss. Use "
                "different mechanism names or, in exploratory mode, related methods. If you "
                "propose two queries, make one a precise mechanism-alias query and the other "
                "a recall query combining a broader method family with a broad domain qualifier "
                "(such as reasoning or language model). Keep generic domain words in the "
                "qualifier group; the method group must contain only names of method families. "
                "Do not use an eligibility condition as "
                "the recall query's qualifier; screening assesses those conditions. Each group "
                "is a mandatory AND condition and its phrases are OR alternatives. Prefer one "
                "or two groups with up to four short English phrases per group. Explain the "
                "missing line of work each query targets. "
                "Return zero queries if none adds value.",
                {"mode": topic.mode, "questions": [q.model_dump() for q in topic.questions],
                 "categories": topic.categories,
                 "queries": [q.model_dump() if isinstance(q, Query) else q for q in topic.queries],
                 "candidates": [{"title": p.title[:300], "abstract": p.abstract[:600]}
                                for p in list(base.values())[:5]]},
                Expansion, reserve_followup=6)
            results, _ = await run_queries(gateway, revision, end, proposal.queries,
                                           sources, seen)
            additions = {version: paper for version, paper in results.items()
                         if version not in base}
        except Auth:
            raise
        except ToolError:
            gateway.event("expansion_unavailable")
    gateway.event("discovery_totals", base=len(base), expanded_unique=list(additions))
    return base, additions, checkpoints, sources
