import hashlib
import json
import sqlite3
from contextlib import contextmanager
from datetime import UTC, datetime, timedelta
from decimal import Decimal, InvalidOperation
from pathlib import Path
from uuid import uuid4

from .domain import READING_FIELDS, READING_VERSION, Topic

SCHEMA_VERSION = 11
RAW_RESPONSE_LIMIT = 64_000


def dump(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def new_id():
    return uuid4().hex


def paper_key(version):
    """Stable identity shared by all arXiv versions of one paper."""
    return version.rsplit("v", 1)[0]


def reading_level(result):
    reading = result.get("reading") if isinstance(result, dict) else None
    return (reading or {}).get("level") or "abstract"


def depth_rank(result_or_level):
    level = (result_or_level if isinstance(result_or_level, str)
             else reading_level(result_or_level))
    return 2 if level == "fulltext" else 1 if level == "abstract" else 0


def version_number(version):
    try:
        return int(str(version).rsplit("v", 1)[1])
    except (IndexError, ValueError):
        return 0


def best_rank(entry):
    return (depth_rank(entry.get("level") or reading_level(entry.get("result") or {})),
            version_number(entry.get("version")), int(entry.get("rowid") or 0))


def pick_best(entries, key):
    """One entry per key, preferring depth, then newest version, then newest run."""
    chosen = {}
    for entry in entries:
        identity = key(entry)
        if identity not in chosen or best_rank(entry) > best_rank(chosen[identity]):
            chosen[identity] = entry
    return chosen


def current_questions(topic):
    """Canonical map of the topic's questions: the identity of one survey.

    Two stored results belong to the same investigation only when this map is
    fully equal. Changing any RQ (text, criteria, requirements, priority or
    ordering by rq_id) starts a new survey; changing scope/policy fields such as
    interval, budget, categories or lookback does not.
    """
    return {q.rq_id: q.model_dump() for q in topic.questions}


def now_iso():
    return datetime.now(UTC).isoformat()


def parse_time(value):
    """Parse SQLite/CURRENT_TIMESTAMP and ISO timestamps into aware UTC."""
    if not value:
        return None
    try:
        result = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return None
    return result.replace(tzinfo=UTC) if result.tzinfo is None else result.astimezone(UTC)


def question_key(questions):
    """Stable hash of a canonical question map; None when there is no survey."""
    if not questions:
        return None
    canonical = json.dumps(questions, sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(canonical.encode()).hexdigest()


def topic_question_key(topic):
    return question_key(current_questions(topic))


def reading_present(reading):
    """True when a reading card carries at least one non-empty field."""
    if not isinstance(reading, dict):
        return False
    fields = reading.get("fields")
    if not isinstance(fields, dict):
        return False
    return any(isinstance(fields.get(name), dict) and fields[name].get("text")
               for name in READING_FIELDS)


def reading_row(run, version, survey_key, reading):
    fields = reading.get("fields")
    if not isinstance(fields, dict):
        fields = {}

    def text(name):
        field = fields.get(name)
        return field.get("text") if isinstance(field, dict) else None

    return (run, version, survey_key, reading.get("level") or "abstract",
            int(bool(reading.get("verified"))),
            int(reading.get("schema") or READING_VERSION),
            *[text(name) for name in READING_FIELDS],
            dump(reading), now_iso())


class Store:
    def __init__(self, path):
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        self.path = path
        with self.transaction() as db:
            db.execute("PRAGMA journal_mode=WAL")
            db.executescript("""
                CREATE TABLE IF NOT EXISTS model_settings(id INTEGER PRIMARY KEY CHECK(id=1), url TEXT, name TEXT, api_key TEXT, input_rate TEXT, output_rate TEXT);
                CREATE TABLE IF NOT EXISTS workspace_language(id INTEGER PRIMARY KEY CHECK(id=1), language TEXT NOT NULL CHECK(language IN ('zh-CN', 'en')));
                CREATE TABLE IF NOT EXISTS document_queue(document TEXT PRIMARY KEY REFERENCES documents(id) ON DELETE CASCADE,topic TEXT,revision TEXT,budget TEXT);
                CREATE TABLE IF NOT EXISTS revisions(
                    id TEXT PRIMARY KEY, topic TEXT, config TEXT);
                CREATE TABLE IF NOT EXISTS runs(
                    id TEXT PRIMARY KEY, topic TEXT, revision TEXT, mode TEXT,
                    status TEXT, started TEXT DEFAULT CURRENT_TIMESTAMP, ended TEXT,
                    snapshot TEXT, cancel INTEGER DEFAULT 0, cycle TEXT);
                CREATE UNIQUE INDEX IF NOT EXISTS one_run ON runs(status) WHERE status='running';
                CREATE TABLE IF NOT EXISTS events(
                    id INTEGER PRIMARY KEY, run TEXT, stage TEXT, data TEXT,
                    time TEXT DEFAULT CURRENT_TIMESTAMP);
                CREATE TABLE IF NOT EXISTS requests(
                    id TEXT PRIMARY KEY, run TEXT, stage TEXT, reserved TEXT,
                    status TEXT, cost TEXT, usage TEXT);
                CREATE TABLE IF NOT EXISTS model_responses(
                    request TEXT PRIMARY KEY, run TEXT, stage TEXT, status TEXT,
                    raw TEXT, error_class TEXT, detail TEXT, finish_reason TEXT,
                    truncated INTEGER DEFAULT 0, created TEXT DEFAULT CURRENT_TIMESTAMP);
                CREATE TABLE IF NOT EXISTS items(
                    run TEXT, version TEXT, status TEXT, result TEXT,
                    PRIMARY KEY(run,version));
                CREATE TABLE IF NOT EXISTS scans(
                    revision TEXT, query TEXT, through TEXT, pending TEXT,
                    PRIMARY KEY(revision,query));
                CREATE TABLE IF NOT EXISTS reviews(
                    id TEXT PRIMARY KEY, topic TEXT, version TEXT, action TEXT, data TEXT);
                CREATE TABLE IF NOT EXISTS schedule(
                    topic TEXT PRIMARY KEY, revision TEXT, next_due TEXT);
                CREATE TABLE IF NOT EXISTS item_meta(
                    run TEXT, version TEXT, question_key TEXT, decision TEXT,
                    priority TEXT, created TEXT, PRIMARY KEY(run,version));
                CREATE TABLE IF NOT EXISTS item_reading(
                    run TEXT, version TEXT, question_key TEXT, level TEXT,
                    verified INTEGER, card_version INTEGER, method TEXT,
                    contribution TEXT, baseline TEXT, metric TEXT,
                    limitation TEXT, reading TEXT, created TEXT,
                    PRIMARY KEY(run,version));
                CREATE TABLE IF NOT EXISTS run_matrix(
                    run TEXT PRIMARY KEY, question_key TEXT, matrix TEXT, created TEXT);
                CREATE TABLE IF NOT EXISTS backlog(
                    topic TEXT, question_key TEXT, paper_key TEXT,
                    version TEXT, state TEXT, origin TEXT, priority TEXT,
                    first_seen TEXT, last_touched TEXT, next_attempt TEXT,
                    attempts INTEGER DEFAULT 0, reason TEXT, data TEXT,
                    claimed TEXT,
                    PRIMARY KEY(topic,question_key,paper_key));
                CREATE TABLE IF NOT EXISTS cycles(
                    id TEXT PRIMARY KEY, topic TEXT, question_key TEXT,
                    started TEXT, ended TEXT, status TEXT, budget TEXT,
                    closed_at TEXT);
                CREATE TABLE IF NOT EXISTS run_plan(
                    run TEXT, phase TEXT, question_key TEXT, plan TEXT, created TEXT,
                    PRIMARY KEY(run,phase));
                CREATE TABLE IF NOT EXISTS run_query_yield(
                    run TEXT, topic TEXT, question_key TEXT, query TEXT, family TEXT,
                    origin TEXT, candidates INTEGER, unique_candidates INTEGER,
                    screened INTEGER, deep INTEGER, positive INTEGER, created TEXT,
                    PRIMARY KEY(run,query));
                CREATE TABLE IF NOT EXISTS research_state(
                    run TEXT, topic TEXT, question_key TEXT, rq_id TEXT, state TEXT,
                    model TEXT, created TEXT, PRIMARY KEY(run,rq_id));
                CREATE TABLE IF NOT EXISTS open_questions(
                    topic TEXT, question_key TEXT, rq_id TEXT, question TEXT, state TEXT,
                    first_seen TEXT, last_seen TEXT, resolved_run TEXT, evidence TEXT,
                    PRIMARY KEY(topic,question_key,rq_id,question));
                CREATE TABLE IF NOT EXISTS tasks(
                    id TEXT PRIMARY KEY, topic TEXT, question_key TEXT, kind TEXT,
                    target TEXT, payload TEXT, rq_id TEXT, reason TEXT, state TEXT,
                    attempts INTEGER DEFAULT 0, created TEXT, updated TEXT, run TEXT);
                CREATE TABLE IF NOT EXISTS notes(
                    id TEXT PRIMARY KEY, topic TEXT, question_key TEXT, rq_id TEXT,
                    kind TEXT, text TEXT, run TEXT, created TEXT);
                CREATE TABLE IF NOT EXISTS corrections(
                    id TEXT PRIMARY KEY, run TEXT, topic TEXT, question_key TEXT,
                    version TEXT, kind TEXT, field TEXT, before TEXT, after TEXT,
                    fact_ids TEXT, created TEXT);
                CREATE TABLE IF NOT EXISTS stage_checkpoint(
                    version TEXT, topic TEXT, question_key TEXT, model TEXT, stage TEXT,
                    input_hash TEXT, data TEXT, created TEXT,
                    PRIMARY KEY(version,question_key,model,stage,input_hash));
                CREATE INDEX IF NOT EXISTS idx_events_run ON events(run);
                CREATE INDEX IF NOT EXISTS idx_requests_run ON requests(run);
                CREATE INDEX IF NOT EXISTS idx_model_responses_run
                    ON model_responses(run);
                CREATE INDEX IF NOT EXISTS idx_model_responses_class
                    ON model_responses(stage,error_class);
                CREATE INDEX IF NOT EXISTS idx_runs_topic ON runs(topic);
                CREATE INDEX IF NOT EXISTS idx_reviews_topic ON reviews(topic);
                CREATE INDEX IF NOT EXISTS idx_item_meta_q ON item_meta(question_key);
                CREATE INDEX IF NOT EXISTS idx_item_reading_ql ON item_reading(question_key, level);
                CREATE INDEX IF NOT EXISTS idx_run_matrix_q ON run_matrix(question_key);
                CREATE INDEX IF NOT EXISTS idx_backlog_state
                    ON backlog(topic,question_key,state,next_attempt);
                CREATE INDEX IF NOT EXISTS idx_cycles_survey
                    ON cycles(topic,question_key,status);
                CREATE INDEX IF NOT EXISTS idx_run_plan_q ON run_plan(question_key);
                CREATE INDEX IF NOT EXISTS idx_run_query_yield_q
                    ON run_query_yield(question_key);
                CREATE INDEX IF NOT EXISTS idx_research_state_q
                    ON research_state(question_key);
                CREATE INDEX IF NOT EXISTS idx_open_questions_state
                    ON open_questions(topic,question_key,state);
                CREATE INDEX IF NOT EXISTS idx_tasks_state
                    ON tasks(topic,question_key,state);
                CREATE INDEX IF NOT EXISTS idx_corrections_run ON corrections(run);
            """)
            self._migrate(db)

    def _migrate(self, db):
        """Versioned, idempotent migrations keyed on PRAGMA user_version."""
        version = db.execute("PRAGMA user_version").fetchone()[0]
        if version >= SCHEMA_VERSION:
            return
        if version < 1:
            # Backfill item_meta for items written before meta existed. Safe to
            # rerun: rows that already have meta are skipped.
            rows = db.execute("""
                SELECT i.run,i.version,i.result,r.started FROM items i
                JOIN runs r ON r.id=i.run
                LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version
                WHERE m.run IS NULL
            """).fetchall()
            for row in rows:
                try:
                    result = json.loads(row["result"])
                except (ValueError, TypeError):
                    continue
                db.execute("INSERT OR REPLACE INTO item_meta VALUES(?,?,?,?,?,?)",
                           (row["run"], row["version"], question_key(result.get("questions")),
                            result.get("decision"), result.get("priority"), row["started"]))
        if version < 2:
            # Mirror reading cards written before item_reading existed. Safe to
            # rerun: rows that already have a mirror are skipped.
            rows = db.execute("""
                SELECT i.run,i.version,i.result FROM items i
                LEFT JOIN item_reading r ON r.run=i.run AND r.version=i.version
                WHERE r.run IS NULL
            """).fetchall()
            for row in rows:
                try:
                    result = json.loads(row["result"])
                except (ValueError, TypeError):
                    continue
                if not isinstance(result, dict):
                    continue
                reading = result.get("reading")
                if reading_present(reading):
                    db.execute("INSERT OR REPLACE INTO item_reading "
                               "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
                               reading_row(row["run"], row["version"],
                                           question_key(result.get("questions")), reading))
        if version < 3:
            # run_matrix is created by the idempotent executescript above; this
            # bump only records the schema level for databases written by v2.
            pass
        if version < 4:
            # The base CREATE TABLE carries cycle for fresh databases; older
            # databases get the column here. Guard on table_info so reruns and
            # fresh databases are both no-ops.
            columns = {row[1] for row in db.execute("PRAGMA table_info(runs)")}
            if "cycle" not in columns:
                db.execute("ALTER TABLE runs ADD COLUMN cycle TEXT")
            # Derive the cross-round queue from work deferred by earlier runs.
            # Keep latest deferred item per version; question_key falls back to
            # the stored question set when item_meta was never written.
            rows = db.execute("""
                SELECT run,topic,version,result,started,meta_key FROM (
                    SELECT i.run,r.topic,i.version,i.result,r.started,
                           m.question_key AS meta_key,
                           ROW_NUMBER() OVER (PARTITION BY i.version ORDER BY i.rowid DESC) AS seq
                    FROM items i
                    JOIN runs r ON r.id=i.run
                    LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version
                    WHERE i.status='deferred'
                ) WHERE seq=1
            """).fetchall()
            for row in rows:
                try:
                    result = json.loads(row["result"])
                except (TypeError, ValueError):
                    continue
                if not isinstance(result, dict) or not row["topic"]:
                    continue
                paper = result.get("paper")
                if not isinstance(paper, dict) or not paper.get("version"):
                    continue
                survey = row["meta_key"] or question_key(result.get("questions"))
                if not survey:
                    continue
                seen = row["started"] or now_iso()
                db.execute(
                    "INSERT OR IGNORE INTO backlog(topic,question_key,paper_key,version,state,"
                    "origin,priority,first_seen,last_touched,next_attempt,attempts,reason,data,"
                    "claimed) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,NULL)",
                    (row["topic"], survey, paper_key(row["version"]), row["version"],
                     "queued", "pending", result.get("priority"), seen, seen, None, 1,
                     "migrated from deferred",
                     dump({"paper": paper,
                           "discovery_sources": result.get("discovery_sources", [])})))
        if version < 5:
            # run_plan and run_query_yield are created by the idempotent
            # executescript above; this bump only records the schema level.
            pass
        if version < 6:
            # research_state, open_questions, tasks, notes, corrections and
            # stage_checkpoint are created by the idempotent executescript.
            pass
        if version < 7:
            db.execute("CREATE TABLE IF NOT EXISTS documents(id TEXT PRIMARY KEY,topic TEXT NOT NULL,"
                       "filename TEXT NOT NULL,content TEXT NOT NULL,digest TEXT NOT NULL,created TEXT NOT NULL,"
                       "UNIQUE(topic,digest))")
            db.execute("CREATE TABLE IF NOT EXISTS document_analyses(document TEXT REFERENCES documents(id) "
                       "ON DELETE CASCADE,run TEXT PRIMARY KEY REFERENCES runs(id) ON DELETE CASCADE,"
                       "budget TEXT NOT NULL,result TEXT,error TEXT)")
        if version < 8:
            db.execute("CREATE TABLE IF NOT EXISTS document_sources(document TEXT PRIMARY KEY REFERENCES documents(id) "
                       "ON DELETE CASCADE, kind TEXT NOT NULL, original BLOB, arxiv TEXT)")
        if version < 9:
            db.execute("""CREATE TABLE IF NOT EXISTS meeting_briefs(
                id TEXT PRIMARY KEY, topic TEXT NOT NULL,
                revision TEXT NOT NULL REFERENCES revisions(id) ON DELETE CASCADE,
                due TEXT NOT NULL, max_papers INTEGER NOT NULL, delivered TEXT, content TEXT,
                UNIQUE(topic,due))""")
            db.execute("CREATE INDEX IF NOT EXISTS meeting_briefs_due ON meeting_briefs(due) WHERE delivered IS NULL")
        if version < 10:
            # model_responses is created by the idempotent executescript above;
            # this bump only records the schema level.
            pass
        if version < 11:
            # Page line counts let document analysis cite stable global line
            # numbers while still chunking by page. Existing PDFs keep working
            # through the line-based fallback.
            db.execute("CREATE TABLE IF NOT EXISTS document_pages(document TEXT PRIMARY KEY "
                       "REFERENCES documents(id) ON DELETE CASCADE, "
                       "line_counts TEXT NOT NULL, page_count INTEGER NOT NULL, "
                       "failed TEXT NOT NULL DEFAULT '[]', text_capped INTEGER NOT NULL DEFAULT 0, "
                       "created TEXT NOT NULL)")
            columns = {row[1] for row in db.execute("PRAGMA table_info(document_pages)")}
            if "failed" not in columns:
                db.execute("ALTER TABLE document_pages ADD COLUMN failed TEXT NOT NULL DEFAULT '[]'")
            if "text_capped" not in columns:
                db.execute("ALTER TABLE document_pages ADD COLUMN text_capped INTEGER NOT NULL DEFAULT 0")
        db.execute(f"PRAGMA user_version={SCHEMA_VERSION}")

    @contextmanager
    def transaction(self):
        db = sqlite3.connect(self.path)
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys=ON")
        db.execute("PRAGMA busy_timeout=5000")
        try:
            with db:
                yield db
        finally:
            db.close()

    def rows(self, sql, args=()):
        with self.transaction() as db:
            return [dict(row) for row in db.execute(sql, args)]

    def execute(self, sql, args=()):
        with self.transaction() as db:
            db.execute(sql, args)

    def reconcile(self):
        """Settle work left behind by a previous process.

        Runs become interrupted; requests that were sent but never resolved
        keep an explicit unknown status and are charged at their reserved upper
        bound; in-flight items become deferred so the next run can re-admit
        them instead of silently losing the work.
        """
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            runs = [row["id"] for row in db.execute(
                "SELECT id FROM runs WHERE status='running'")]
            active = {row["run"]: row["n"] for row in db.execute(
                "SELECT run,COUNT(*) AS n FROM items WHERE status='active' GROUP BY run")}
            unsettled = {row["run"]: row["n"] for row in db.execute(
                "SELECT run,COUNT(*) AS n FROM requests WHERE status='started' GROUP BY run")}
            db.execute("UPDATE runs SET status='interrupted', ended=CURRENT_TIMESTAMP "
                       "WHERE status='running'")
            # A draft in progress at crash time never settles on its own; mark it
            # failed so its half-written request ledger stays attributable.
            db.execute("UPDATE runs SET status='error', ended=CURRENT_TIMESTAMP "
                       "WHERE status='draft'")
            db.execute("UPDATE items SET status='deferred' WHERE status='active'")
            # In-flight queue claims return to the queue; a crash is not a paper
            # failure and must not consume an attempt.
            db.execute("UPDATE backlog SET state='queued', claimed=NULL, "
                       "reason='interrupted' WHERE state='active'")
            db.execute("UPDATE tasks SET state='pending' WHERE state='active'")
            db.execute("UPDATE requests SET status='remote_status_unknown', "
                       "cost=COALESCE(reserved,cost,'0'), usage=? WHERE status='started'",
                       (dump({"basis": "remote_unknown"}),))
            for run in sorted(set(runs)):
                db.execute("INSERT INTO events(run,stage,data) VALUES (?,?,?)",
                           (run, "startup_reconcile", dump({
                               "active_items": active.get(run, 0),
                               "unsettled_requests": unsettled.get(run, 0)})))
            return {"runs": len(runs), "active_items": sum(active.values()),
                    "unsettled_requests": sum(unsettled.values())}

    def defer_active(self, run):
        self.execute("UPDATE items SET status='deferred' WHERE run=? AND status='active'",
                     (run,))

    # ---- cross-round candidate queue ------------------------------------

    @staticmethod
    def _cycle_spend(db, cycle):
        total = Decimal(0)
        for row in db.execute("SELECT q.cost,q.reserved FROM requests q "
                              "JOIN runs r ON r.id=q.run WHERE r.cycle=?", (cycle,)):
            value = row["cost"] if row["cost"] is not None else row["reserved"]
            try:
                total += Decimal(value or "0")
            except (InvalidOperation, TypeError, ValueError):
                continue
        return total

    def open_cycle(self, topic, survey_key, budget=None, now=None):
        """One open drain cycle per survey; a spent cap rolls over on next open."""
        now = now or now_iso()
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute(
                "SELECT id,topic,question_key,started,status,budget FROM cycles "
                "WHERE topic=? AND question_key=? AND status='open' "
                "ORDER BY rowid DESC LIMIT 1", (topic, survey_key)).fetchone()
            if row:
                stored = str(budget) if budget is not None else None
                if row["budget"] != stored:
                    # The user's latest authorization wins inside an open cycle.
                    db.execute("UPDATE cycles SET budget=? WHERE id=?", (stored, row["id"]))
                    row = {**dict(row), "budget": stored}
                limit = Decimal(budget) if budget is not None else None
                if limit is None or self._cycle_spend(db, row["id"]) < limit:
                    return dict(row)
                db.execute("UPDATE cycles SET status='exhausted', closed_at=? WHERE id=?",
                           (now, row["id"]))
            db.execute("UPDATE cycles SET status='superseded', closed_at=? "
                       "WHERE topic=? AND status='open'", (now, topic))
            cycle = new_id()
            db.execute("INSERT INTO cycles(id,topic,question_key,started,status,budget) "
                       "VALUES(?,?,?,?,?,?)",
                       (cycle, topic, survey_key, now, "open",
                        str(budget) if budget is not None else None))
            return {"id": cycle, "topic": topic, "question_key": survey_key,
                    "started": now, "status": "open",
                    "budget": str(budget) if budget is not None else None}

    def attach_cycle(self, run, cycle):
        self.execute("UPDATE runs SET cycle=? WHERE id=?", (cycle, run))

    def cycle_id(self, run):
        rows = self.rows("SELECT cycle FROM runs WHERE id=?", (run,))
        return rows[0]["cycle"] if rows else None

    def cycle(self, cycle_id):
        rows = self.rows("SELECT id,topic,question_key,started,ended,status,budget "
                         "FROM cycles WHERE id=?", (cycle_id,))
        return rows[0] if rows else None

    def cycle_spend(self, cycle):
        with self.transaction() as db:
            return self._cycle_spend(db, cycle)

    def close_cycle(self, cycle, status="closed"):
        self.execute("UPDATE cycles SET status=?, closed_at=? WHERE id=? AND status='open'",
                     (status, now_iso(), cycle))

    def backlog_ingest(self, topic, survey_key, papers, now=None, revive_done=False):
        """Upsert discovered candidates by paper_key; terminal rows stay put."""
        now = now or now_iso()
        count = 0
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            for version, entry in papers.items():
                paper = entry.get("paper")
                if hasattr(paper, "model_dump"):
                    paper = paper.model_dump()
                if not isinstance(paper, dict):
                    continue
                key = paper_key(version)
                origin = entry.get("origin") or "base"
                priority = entry.get("priority")
                payload = dump({"paper": paper,
                                "discovery_sources": entry.get("sources", [])})
                existing = db.execute(
                    "SELECT state FROM backlog WHERE topic=? AND question_key=? "
                    "AND paper_key=?", (topic, survey_key, key)).fetchone()
                if existing:
                    state = existing["state"]
                    if state in {"new", "queued"}:
                        db.execute(
                            "UPDATE backlog SET version=?, origin=?, priority=?, "
                            "last_touched=?, data=? WHERE topic=? AND question_key=? "
                            "AND paper_key=?",
                            (version, origin, priority, now, payload, topic, survey_key, key))
                        count += 1
                    elif state == "done" and revive_done:
                        db.execute(
                            "UPDATE backlog SET version=?, origin=?, priority=?, state='new', "
                            "attempts=0, next_attempt=NULL, reason='reverify', "
                            "last_touched=?, data=? WHERE topic=? AND question_key=? "
                            "AND paper_key=?",
                            (version, origin, priority, now, payload, topic, survey_key, key))
                        count += 1
                    continue
                db.execute(
                    "INSERT INTO backlog(topic,question_key,paper_key,version,state,origin,"
                    "priority,first_seen,last_touched,next_attempt,attempts,reason,data,claimed) "
                    "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,NULL)",
                    (topic, survey_key, key, version, "new", origin, priority,
                     now, now, None, 0, None, payload))
                count += 1
        return count

    def backlog_mark_pending(self, topic, survey_key, seen):
        """Rows not returned by this run's discovery are carried over."""
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            rows = db.execute(
                "SELECT paper_key,version FROM backlog WHERE topic=? AND question_key=? "
                "AND state IN ('new','queued')", (topic, survey_key)).fetchall()
            changed = 0
            for row in rows:
                if row["version"] in seen:
                    continue
                changed += db.execute(
                    "UPDATE backlog SET origin='pending' WHERE topic=? AND question_key=? "
                    "AND paper_key=?", (topic, survey_key, row["paper_key"])).rowcount
        return changed

    def backlog_sync_deferred(self, topic, survey_key, questions, now=None):
        """Adopt deferred run items that predate the queue or missed a write."""
        now = now or now_iso()
        added = 0
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            rows = db.execute("""
                SELECT version,result,started,meta_key FROM (
                    SELECT i.version,i.result,i.status,r.started,m.question_key AS meta_key,
                           ROW_NUMBER() OVER (PARTITION BY i.version ORDER BY i.rowid DESC) AS seq
                    FROM items i JOIN runs r ON r.id=i.run
                    LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version
                    WHERE r.topic=? AND r.mode='live'
                ) WHERE seq=1 AND status='deferred'
            """, (topic,)).fetchall()
            for row in rows:
                try:
                    result = json.loads(row["result"])
                except (TypeError, ValueError):
                    continue
                if not isinstance(result, dict):
                    continue
                if row["meta_key"] is None and result.get("questions") != questions:
                    continue
                if row["meta_key"] is not None and row["meta_key"] != survey_key:
                    continue
                paper = result.get("paper")
                if not isinstance(paper, dict) or not paper.get("version"):
                    continue
                seen = row["started"] or now
                added += db.execute(
                    "INSERT OR IGNORE INTO backlog(topic,question_key,paper_key,version,state,"
                    "origin,priority,first_seen,last_touched,next_attempt,attempts,reason,data,"
                    "claimed) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,NULL)",
                    (topic, survey_key, paper_key(row["version"]), row["version"],
                     "queued", "pending", result.get("priority"), seen, seen, None, 1,
                     "migrated from deferred",
                     dump({"paper": paper,
                           "discovery_sources": result.get("discovery_sources", [])}))).rowcount
        return added

    def backlog_admit(self, topic, survey_key, limit, now=None, run=None,
                      expanded_slots=2, aged_days=14, preferred=(), carry_before=None):
        """Claim candidates while reserving capacity for older waiting work."""
        if limit <= 0:
            return []
        now_dt = parse_time(now) or datetime.now(UTC)
        preferred = set(preferred or ())
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            # Older versions aged out untouched work after 14 days. Restore only
            # those entries, not papers stopped after repeated failures or review.
            db.execute("UPDATE backlog SET state='queued', reason='restored from stale' "
                       "WHERE topic=? AND question_key=? AND state='aged' AND reason='stale'",
                       (topic, survey_key))
            rows = [dict(row) for row in db.execute(
                "SELECT * FROM backlog WHERE topic=? AND question_key=? "
                "AND state IN ('new','queued') "
                "AND (next_attempt IS NULL OR next_attempt <= ?)",
                (topic, survey_key, now_dt.isoformat()))]
            enriched = []
            for row in rows:
                try:
                    data = json.loads(row["data"]) if row["data"] else {}
                except (TypeError, ValueError):
                    data = {}
                paper = data.get("paper") if isinstance(data, dict) else None
                paper = paper if isinstance(paper, dict) else {}
                sources = data.get("discovery_sources") or []
                expanded_only = row["origin"] == "expanded" or (
                    row["origin"] == "pending" and sources
                    and all((source or {}).get("origin") == "expanded" for source in sources))
                enriched.append({**row, "paper": paper, "expanded_only": expanded_only,
                                 "updated": paper.get("updated") or ""})

            def rank(row):
                try:
                    order = int(row["priority"])
                except (TypeError, ValueError):
                    order = 1_000_000
                return order

            expanded = [row for row in enriched if row["origin"] == "expanded"]
            expanded.sort(key=lambda row: (rank(row), row["updated"], row["version"]))
            carried = [row for row in enriched
                       if row["origin"] == "pending" or (row["state"] == "queued" and
                          (carry_before is None or row["first_seen"] < carry_before))]
            carried.sort(key=lambda row: (row["first_seen"], row["version"]))
            plain = [row for row in enriched if not row["expanded_only"]]
            expanded_only = [row for row in enriched if row["expanded_only"]]
            plain.sort(key=lambda row: (row["updated"], row["version"]), reverse=True)
            expanded_only.sort(key=lambda row: (row["updated"], row["version"]), reverse=True)
            others = plain + expanded_only

            preferred_rows = [row for row in enriched if row["version"] in preferred]
            preferred_rows.sort(key=lambda row: row["version"])
            carried = carried[:max(1, limit // 2)]
            expanded = expanded[:min(expanded_slots, max(0, limit - len(carried)))]
            chosen, seen = [], set()
            for row in preferred_rows + carried + expanded + others:
                if row["paper_key"] in seen:
                    continue
                seen.add(row["paper_key"])
                chosen.append(row)
                if len(chosen) >= limit:
                    break
            for row in chosen:
                db.execute("UPDATE backlog SET state='active', claimed=?, last_touched=? "
                           "WHERE topic=? AND question_key=? AND paper_key=?",
                           (run, now_dt.isoformat(), topic, survey_key, row["paper_key"]))
            return chosen

    def backlog_settle(self, topic, survey_key, version, state, reason=None, now=None):
        now = now or now_iso()
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            changed = db.execute(
                "UPDATE backlog SET state=?, reason=?, last_touched=?, next_attempt=NULL, "
                "claimed=NULL WHERE topic=? AND question_key=? AND paper_key=? "
                "AND state IN ('active','queued','new')",
                (state, reason, now, topic, survey_key, paper_key(version))).rowcount
        return changed > 0

    def backlog_retry(self, topic, survey_key, version, reason, now=None,
                      count_attempt=False, base_hours=1, cap_hours=24, max_attempts=3):
        """Return a claimed row to the queue; only real failures consume attempts."""
        now_dt = parse_time(now) or datetime.now(UTC)
        key = paper_key(version)
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute("SELECT attempts FROM backlog WHERE topic=? AND question_key=? "
                             "AND paper_key=? AND state IN ('active','queued','new')",
                             (topic, survey_key, key)).fetchone()
            if not row:
                return False
            if not count_attempt:
                db.execute("UPDATE backlog SET state='queued', reason=?, claimed=NULL, "
                           "next_attempt=NULL, last_touched=? "
                           "WHERE topic=? AND question_key=? AND paper_key=?",
                           (reason, now_dt.isoformat(), topic, survey_key, key))
                return True
            attempts = int(row["attempts"] or 0) + 1
            if attempts >= max_attempts:
                db.execute("UPDATE backlog SET state='aged', reason=?, attempts=?, "
                           "claimed=NULL, next_attempt=NULL, last_touched=? "
                           "WHERE topic=? AND question_key=? AND paper_key=?",
                           (reason, attempts, now_dt.isoformat(), topic, survey_key, key))
            else:
                delay = min(cap_hours, base_hours * 2 ** (attempts - 1))
                due = now_dt + timedelta(hours=delay)
                db.execute("UPDATE backlog SET state='queued', reason=?, attempts=?, "
                           "claimed=NULL, next_attempt=?, last_touched=? "
                           "WHERE topic=? AND question_key=? AND paper_key=?",
                           (reason, attempts, due.isoformat(), now_dt.isoformat(),
                            topic, survey_key, key))
        return True

    def backlog_release(self, run):
        """Return claims held by a crashed, cancelled or finished run."""
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            changed = db.execute(
                "UPDATE backlog SET state='queued', claimed=NULL, reason='released' "
                "WHERE claimed=? AND state='active'", (run,)).rowcount
        return changed

    def backlog_review(self, topic, version, action):
        key = paper_key(version)
        if action == "exclude":
            self.execute("UPDATE backlog SET state='rejected', reason='review', "
                         "claimed=NULL, last_touched=? WHERE topic=? AND paper_key=?",
                         (now_iso(), topic, key))
        elif action == "restore":
            self.execute("UPDATE backlog SET state='queued', reason='review', "
                         "claimed=NULL, next_attempt=NULL, last_touched=? "
                         "WHERE topic=? AND paper_key=? AND state='rejected'",
                         (now_iso(), topic, key))

    def backlog_counts(self, topic, survey_key):
        counts = {state: 0 for state in
                  ("new", "queued", "active", "done", "rejected", "aged")}
        for row in self.rows("SELECT state,COUNT(*) AS n FROM backlog WHERE topic=? AND "
                             "question_key=? GROUP BY state", (topic, survey_key)):
            counts[row["state"]] = row["n"]
        return counts

    def backlog_rows(self, topic, survey_key, state=None, limit=50):
        sql = "SELECT * FROM backlog WHERE topic=? AND question_key=?"
        args = [topic, survey_key]
        if state:
            sql += " AND state=?"
            args.append(state)
        sql += (" ORDER BY CASE state WHEN 'active' THEN 0 WHEN 'queued' THEN 1 "
                "WHEN 'new' THEN 2 ELSE 3 END, first_seen, version LIMIT ?")
        args.append(max(1, min(limit, 200)))
        items = []
        for row in self.rows(sql, tuple(args)):
            try:
                data = json.loads(row["data"]) if row["data"] else {}
            except (TypeError, ValueError):
                data = {}
            paper = data.get("paper") if isinstance(data, dict) else None
            paper = paper if isinstance(paper, dict) else {}
            item = {key: row[key] for key in row if key != "data"}
            item.update({"title": paper.get("title", ""),
                         "updated": paper.get("updated"),
                         "discovery_sources": (data.get("discovery_sources", [])
                                               if isinstance(data, dict) else [])})
            items.append(item)
        return items

    def digest(self, topic_id, survey_key, since, until):
        """Aggregate one reporting window for a survey."""
        window = []
        for row in self.rows("SELECT id,status,started FROM runs WHERE topic=? AND mode NOT IN ('document_analysis','topic_qa')", (topic_id,)):
            started = parse_time(row["started"])
            if started is not None and since <= started < until:
                window.append(row)
        ids = [row["id"] for row in window]
        statuses = {}
        for row in window:
            statuses[row["status"]] = statuses.get(row["status"], 0) + 1
        requests, items = [], []
        if ids:
            marks = ",".join("?" * len(ids))
            requests = self.rows(f"SELECT status,cost,reserved FROM requests "
                                 f"WHERE run IN ({marks})", tuple(ids))
            items = self.rows(f"SELECT status,result FROM items "
                              f"WHERE run IN ({marks})", tuple(ids))
        cost = Decimal(0)
        for row in requests:
            value = row["cost"] if row["cost"] is not None else row["reserved"]
            try:
                cost += Decimal(value or "0")
            except (InvalidOperation, TypeError, ValueError):
                continue
        decisions = {"include": 0, "review": 0, "skip": 0}
        pending = {"deferred": 0, "error": 0}
        for row in items:
            try:
                result = json.loads(row["result"])
            except (TypeError, ValueError):
                continue
            if row["status"] == "verified":
                if not isinstance(result, dict) or result.get("origin") == "seed":
                    continue
                decision = result.get("decision")
                if decision in decisions:
                    decisions[decision] += 1
            elif row["status"] in pending:
                pending[row["status"]] += 1
        counts = self.backlog_counts(topic_id, survey_key)
        backlog_rows = self.rows("SELECT state,first_seen,last_touched FROM backlog "
                                 "WHERE topic=? AND question_key=?", (topic_id, survey_key))
        new = aged = 0
        for row in backlog_rows:
            first_seen = parse_time(row["first_seen"])
            if first_seen is not None and since <= first_seen < until:
                new += 1
            touched = parse_time(row["last_touched"])
            if (row["state"] == "aged" and touched is not None
                    and since <= touched < until):
                aged += 1
        stages = {}
        if ids:
            for row in self.rows(f"SELECT stage FROM events WHERE run IN ({marks})",
                                 tuple(ids)):
                stages[row["stage"]] = stages.get(row["stage"], 0) + 1
        return {
            "topic": topic_id, "since": since.isoformat(), "until": until.isoformat(),
            "runs": {"count": len(window), "statuses": statuses,
                     "requests": len(requests), "cost": str(cost)},
            "items": {**decisions, **pending},
            "backlog": {**counts, "new_in_window": new, "aged_in_window": aged},
            "anomalies": {
                "failed_requests": sum(1 for row in requests if row["status"] != "ok"),
                "transient_events": sum(stages.get(stage, 0) for stage in
                                        ("transport_retry", "schema_retry", "schema_rejected")),
                "matrix_dropped": stages.get("matrix_dropped", 0),
                "run_error": stages.get("run_error", 0),
                "run_limited": stages.get("run_limited", 0),
                "failed_runs": sum(1 for row in window
                                   if row["status"] in {"error", "partial", "interrupted"}),
            },
        }

    def schedule_due(self, topic, revision, interval_minutes, now):
        rows = self.rows("SELECT revision,next_due FROM schedule WHERE topic=?", (topic,))
        if rows and rows[0]["revision"] == revision and rows[0]["next_due"]:
            try:
                due = datetime.fromisoformat(rows[0]["next_due"])
            except ValueError:
                due = None
            if due is not None and due.tzinfo is not None:
                return due
        return self.advance_schedule(topic, revision, interval_minutes, now)

    def advance_schedule(self, topic, revision, interval_minutes, now):
        due = now + timedelta(minutes=interval_minutes)
        self.execute("INSERT OR REPLACE INTO schedule VALUES(?,?,?)",
                     (topic, revision, due.isoformat()))
        return due

    def topic(self, topic_id):
        rows = self.rows("SELECT id,config FROM revisions WHERE topic=? ORDER BY rowid DESC LIMIT 1",
                         (topic_id,))
        if not rows:
            raise KeyError(topic_id)
        return rows[0]["id"], Topic.model_validate_json(rows[0]["config"])

    def revision(self, topic_id, revision_id):
        rows = self.rows("SELECT config FROM revisions WHERE id=? AND topic=?",
                         (revision_id, topic_id))
        if not rows:
            raise KeyError(revision_id)
        return Topic.model_validate_json(rows[0]["config"])

    def save_topic(self, topic, topic_id=None, expected=None):
        topic_id = topic_id or new_id()
        revision = new_id()
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            latest = db.execute("SELECT id FROM revisions WHERE topic=? ORDER BY rowid DESC LIMIT 1",
                                (topic_id,)).fetchone()
            if (latest[0] if latest else None) != expected:
                raise ValueError("Revision changed")
            db.execute("INSERT INTO revisions VALUES (?,?,?)",
                       (revision, topic_id, topic.model_dump_json()))
        return {"topic_id": topic_id, "revision_id": revision}

    def delete_run(self, run):
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            cycle = db.execute("SELECT r.cycle,c.status FROM runs r LEFT JOIN cycles c "
                               "ON c.id=r.cycle WHERE r.id=?", (run,)).fetchone()
            if cycle and cycle["cycle"] and cycle["status"] == "open":
                raise ValueError("Run belongs to an open cycle")
            db.execute("DELETE FROM item_meta WHERE run=?", (run,))
            db.execute("DELETE FROM item_reading WHERE run=?", (run,))
            db.execute("DELETE FROM run_matrix WHERE run=?", (run,))
            db.execute("DELETE FROM run_plan WHERE run=?", (run,))
            db.execute("DELETE FROM run_query_yield WHERE run=?", (run,))
            db.execute("DELETE FROM research_state WHERE run=?", (run,))
            db.execute("DELETE FROM corrections WHERE run=?", (run,))
            db.execute("DELETE FROM items WHERE run=?", (run,))
            db.execute("DELETE FROM events WHERE run=?", (run,))
            db.execute("DELETE FROM requests WHERE run=?", (run,))
            db.execute("DELETE FROM model_responses WHERE run=?", (run,))
            db.execute("DELETE FROM runs WHERE id=?", (run,))

    def delete_topic(self, topic_id):
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            runs = [row[0] for row in db.execute(
                "SELECT id FROM runs WHERE topic=?", (topic_id,))]
            for run in runs:
                db.execute("DELETE FROM item_meta WHERE run=?", (run,))
                db.execute("DELETE FROM item_reading WHERE run=?", (run,))
                db.execute("DELETE FROM run_matrix WHERE run=?", (run,))
                db.execute("DELETE FROM run_plan WHERE run=?", (run,))
                db.execute("DELETE FROM run_query_yield WHERE run=?", (run,))
                db.execute("DELETE FROM items WHERE run=?", (run,))
                db.execute("DELETE FROM events WHERE run=?", (run,))
                db.execute("DELETE FROM requests WHERE run=?", (run,))
                db.execute("DELETE FROM model_responses WHERE run=?", (run,))
            db.execute("DELETE FROM runs WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM scans WHERE revision IN "
                       "(SELECT id FROM revisions WHERE topic=?)", (topic_id,))
            db.execute("DELETE FROM revisions WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM reviews WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM schedule WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM backlog WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM cycles WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM run_query_yield WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM research_state WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM open_questions WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM tasks WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM documents WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM notes WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM corrections WHERE topic=?", (topic_id,))
            db.execute("DELETE FROM stage_checkpoint WHERE topic=?", (topic_id,))

    def event(self, run, stage, **data):
        self.execute("INSERT INTO events(run,stage,data,time) VALUES (?,?,?,?)",
                     (run, stage, dump(data), now_iso()))

    def record_response(self, request, run, stage, status, raw=None,
                        error_class=None, detail=None, finish_reason=None):
        """Persist the raw model content and its failure class.

        Raw text is capped so a runaway provider response cannot bloat the
        local database. This is observability only; callers must not let a
        failure here change the outcome of the model request.
        """
        text = raw if isinstance(raw, str) else ("" if raw is None else dump(raw))
        truncated = len(text) > RAW_RESPONSE_LIMIT
        note = (detail or "").strip()
        self.execute(
            "INSERT OR REPLACE INTO model_responses VALUES(?,?,?,?,?,?,?,?,?,?)",
            (request, run, stage, status, text[:RAW_RESPONSE_LIMIT], error_class,
             note[:500] or None, finish_reason, int(truncated), now_iso()))

    def responses(self, run, status=None):
        if status:
            return self.rows("SELECT * FROM model_responses WHERE run=? AND status=? "
                             "ORDER BY rowid", (run, status))
        return self.rows("SELECT * FROM model_responses WHERE run=? ORDER BY rowid", (run,))

    def response(self, request):
        rows = self.rows("SELECT * FROM model_responses WHERE request=?", (request,))
        return rows[0] if rows else None

    def accounting(self, run):
        """Split a run's ledger into reserved, actual and estimated spend.

        ``cost`` remains the conservative settled amount (unknown failures are
        charged at the reserved upper bound).  ``basis`` in the usage JSON tells
        which part is provider-confirmed; rows written before Phase 3 have no
        basis and are treated as actual when they carry token counts.
        """
        rows = self.rows("SELECT status,reserved,cost,usage FROM requests WHERE run=?",
                         (run,))
        zero = Decimal(0)
        reserved = charged = actual = unused = unknown = zero
        by_status: dict[str, int] = {}
        by_basis: dict[str, int] = {}

        def money(value):
            try:
                return Decimal(str(value if value is not None else "0"))
            except (InvalidOperation, ValueError):
                return zero

        for row in rows:
            reserved += money(row["reserved"])
            cost = money(row["cost"])
            charged += cost
            by_status[row["status"]] = by_status.get(row["status"], 0) + 1
            usage = {}
            if row["usage"]:
                try:
                    parsed = json.loads(row["usage"])
                    if isinstance(parsed, dict):
                        usage = parsed
                except (TypeError, ValueError):
                    usage = {}
            basis = usage.get("basis")
            if basis is None:
                basis = ("actual" if "input" in usage and "output" in usage
                         else "remote_unknown"
                         if row["status"] == "remote_status_unknown" else "estimated")
            by_basis[basis] = by_basis.get(basis, 0) + 1
            if basis == "actual":
                actual += cost
                unused += max(zero, money(row["reserved"]) - cost)
            elif basis == "remote_unknown":
                unknown += cost
        def fmt(value):
            return "0" if value == 0 else str(value)

        return {
            "requests": len(rows),
            "reserved": fmt(reserved),
            "charged": fmt(charged),
            "actual": fmt(actual),
            "estimated": fmt(charged - actual),
            "unused": fmt(unused),
            "unknown": fmt(unknown),
            "by_status": by_status,
            "by_basis": by_basis,
        }

    def item(self, run, version, status, result):
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            active = db.execute("SELECT 1 FROM runs WHERE id=? AND status='running' AND cancel=0",
                                (run,)).fetchone()
            if not active:
                return False
            db.execute("INSERT OR REPLACE INTO items VALUES (?,?,?,?)",
                       (run, version, status, dump(result)))
            db.execute("INSERT OR REPLACE INTO item_meta VALUES(?,?,?,?,?,?)",
                       (run, version, question_key(result.get("questions")),
                        result.get("decision"), result.get("priority"), now_iso()))
            reading = result.get("reading")
            if reading_present(reading):
                db.execute("INSERT OR REPLACE INTO item_reading "
                           "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
                           reading_row(run, version,
                                       question_key(result.get("questions")), reading))
            else:
                db.execute("DELETE FROM item_reading WHERE run=? AND version=?",
                           (run, version))
            return True

    def results(self, run):
        return [{**row, "result": json.loads(row["result"])} for row in
                self.rows("SELECT version,status,result FROM items WHERE run=? ORDER BY rowid",
                          (run,))]

    def save_matrix(self, run, survey_key, matrix):
        self.execute("INSERT OR REPLACE INTO run_matrix VALUES(?,?,?,?)",
                     (run, survey_key, dump(matrix), now_iso()))

    def matrix(self, run):
        rows = self.rows("SELECT matrix FROM run_matrix WHERE run=?", (run,))
        if not rows:
            return None
        try:
            return json.loads(rows[0]["matrix"])
        except (TypeError, ValueError):
            return None

    # ---- planner state and query yield ----------------------------------

    def save_plan(self, run, phase, survey_key, plan):
        self.execute("INSERT OR REPLACE INTO run_plan VALUES(?,?,?,?,?)",
                     (run, phase, survey_key, dump(plan), now_iso()))

    def plan(self, run, phase):
        rows = self.rows("SELECT plan FROM run_plan WHERE run=? AND phase=?", (run, phase))
        if not rows:
            return None
        try:
            return json.loads(rows[0]["plan"])
        except (TypeError, ValueError):
            return None

    def plans(self, run):
        items = []
        for row in self.rows("SELECT phase,question_key,plan,created FROM run_plan "
                             "WHERE run=? ORDER BY rowid", (run,)):
            try:
                plan = json.loads(row["plan"])
            except (TypeError, ValueError):
                continue
            items.append({"phase": row["phase"], "question_key": row["question_key"],
                          "created": row["created"], "plan": plan})
        return items

    def plans_for_survey(self, topic, survey_key, limit=6):
        items = []
        for row in self.rows("""
            SELECT p.run,p.phase,p.plan,p.created FROM run_plan p
            JOIN runs r ON r.id=p.run
            WHERE r.topic=? AND p.question_key=?
            ORDER BY r.rowid DESC, p.rowid DESC LIMIT ?
        """, (topic, survey_key, max(1, limit))):
            try:
                plan = json.loads(row["plan"])
            except (TypeError, ValueError):
                continue
            items.append({"run": row["run"], "phase": row["phase"],
                          "created": row["created"], "plan": plan})
        return items

    def latest_matrix(self, survey_key):
        rows = self.rows("SELECT matrix FROM run_matrix WHERE question_key=? "
                         "ORDER BY rowid DESC LIMIT 1", (survey_key,))
        if not rows:
            return None
        try:
            return json.loads(rows[0]["matrix"])
        except (TypeError, ValueError):
            return None

    def open_questions(self, topic_id, survey_key, limit=12):
        """Deduplicated unresolved gaps from the survey's latest verified items."""
        questions, seen = [], set()
        rows = self.rows("""
            SELECT i.result,ir.level AS level FROM items i
            JOIN runs r ON r.id=i.run
            LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version
            LEFT JOIN item_reading ir ON ir.run=i.run AND ir.version=i.version
            WHERE r.topic=? AND i.status='verified'
              AND (m.question_key=? OR m.question_key IS NULL)
            ORDER BY CASE WHEN COALESCE(ir.level,
                                        json_extract(i.result,'$.reading.level'),
                                        'abstract')='fulltext'
                          THEN 0 ELSE 1 END, i.rowid DESC LIMIT 40
        """, (topic_id, survey_key))
        for row in rows:
            try:
                result = json.loads(row["result"])
            except (TypeError, ValueError):
                continue
            if not isinstance(result, dict):
                continue
            for gap in result.get("unresolved_gaps", []):
                text = " ".join(str(gap).split())
                if not text or text in seen:
                    continue
                seen.add(text)
                questions.append(text)
                if len(questions) >= limit:
                    return questions
        return questions

    def record_query_yield(self, run, topic, survey_key, rows, created=None):
        created = created or now_iso()
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            for row in rows:
                db.execute("INSERT OR REPLACE INTO run_query_yield VALUES"
                           "(?,?,?,?,?,?,?,?,?,?,?,?)",
                           (run, topic, survey_key, row["query"], row.get("family"),
                            row.get("origin"), int(row.get("candidates", 0)),
                            int(row.get("unique_candidates", 0)),
                            int(row.get("screened", 0)), int(row.get("deep", 0)),
                            int(row.get("positive", 0)), created))

    def query_yields(self, topic, survey_key, limit=20):
        """Aggregate exposure and outcomes per query across runs."""
        return self.rows("""
            SELECT query, MAX(family) AS family, MAX(origin) AS origin,
                   COUNT(DISTINCT run) AS runs,
                   SUM(candidates) AS candidates,
                   SUM(unique_candidates) AS unique_candidates,
                   SUM(screened) AS screened, SUM(deep) AS deep,
                   SUM(positive) AS positive, MAX(created) AS last_run
            FROM run_query_yield WHERE topic=? AND question_key=?
            GROUP BY query ORDER BY positive DESC, candidates DESC LIMIT ?
        """, (topic, survey_key, max(1, limit)))

    # ---- research state -------------------------------------------------

    def save_state(self, run, topic, survey_key, rq_id, state, model=None):
        self.execute("INSERT OR REPLACE INTO research_state VALUES(?,?,?,?,?,?,?)",
                     (run, topic, survey_key, rq_id, dump(state), model, now_iso()))

    def state_for_run(self, run):
        items = []
        for row in self.rows("SELECT rq_id,state,model,created FROM research_state "
                             "WHERE run=? ORDER BY rq_id", (run,)):
            try:
                state = json.loads(row["state"])
            except (TypeError, ValueError):
                continue
            items.append({"rq_id": row["rq_id"], "state": state,
                          "model": row["model"], "created": row["created"]})
        return items

    def state_history(self, topic, survey_key, limit=60):
        items = []
        for row in self.rows("""
            SELECT p.run,p.rq_id,p.state,p.model,p.created,r.status,r.started
            FROM research_state p JOIN runs r ON r.id=p.run
            WHERE r.topic=? AND p.question_key=?
            ORDER BY r.rowid DESC, p.rq_id LIMIT ?
        """, (topic, survey_key, max(1, limit))):
            try:
                state = json.loads(row["state"])
            except (TypeError, ValueError):
                continue
            items.append({"run": row["run"], "rq_id": row["rq_id"], "state": state,
                          "model": row["model"], "created": row["created"],
                          "status": row["status"], "started": row["started"]})
        return items

    def latest_state(self, topic, survey_key):
        latest = {}
        for row in self.state_history(topic, survey_key, 200):
            latest.setdefault(row["rq_id"], row)
        return list(latest.values())

    def open_questions(self, topic, survey_key, rq_id=None, state="open", limit=30):
        sql = "SELECT * FROM open_questions WHERE topic=? AND question_key=?"
        args = [topic, survey_key]
        if rq_id:
            sql += " AND rq_id=?"
            args.append(rq_id)
        if state:
            sql += " AND state=?"
            args.append(state)
        sql += " ORDER BY last_seen DESC, question LIMIT ?"
        args.append(max(1, limit))
        return self.rows(sql, tuple(args))

    def upsert_open_questions(self, topic, survey_key, rq_id, questions, run=None,
                              now=None):
        now = now or now_iso()
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            for question in questions:
                text = " ".join(str(question).split())
                if not text:
                    continue
                existing = db.execute(
                    "SELECT state FROM open_questions WHERE topic=? AND question_key=? "
                    "AND rq_id=? AND question=?", (topic, survey_key, rq_id, text)).fetchone()
                if existing:
                    if existing["state"] == "resolved":
                        db.execute("UPDATE open_questions SET state='open', resolved_run=NULL, "
                                   "evidence=NULL, last_seen=? WHERE topic=? AND question_key=? "
                                   "AND rq_id=? AND question=?", (now, topic, survey_key,
                                                                 rq_id, text))
                    else:
                        db.execute("UPDATE open_questions SET last_seen=? WHERE topic=? AND "
                                   "question_key=? AND rq_id=? AND question=?",
                                   (now, topic, survey_key, rq_id, text))
                else:
                    db.execute("INSERT INTO open_questions(topic,question_key,rq_id,question,"
                               "state,first_seen,last_seen) VALUES(?,?,?,?,?,?,?)",
                               (topic, survey_key, rq_id, text, "open", now, now))

    def resolve_question(self, topic, survey_key, rq_id, question, run, evidence=None):
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            changed = db.execute(
                "UPDATE open_questions SET state='resolved', resolved_run=?, evidence=?, "
                "last_seen=? WHERE topic=? AND question_key=? AND rq_id=? AND question=? "
                "AND state='open'", (run, evidence, now_iso(), topic, survey_key,
                                     rq_id, question)).rowcount
        return changed > 0

    # ---- cross-round tasks and notes ------------------------------------

    def add_task(self, topic, survey_key, kind, target, payload=None, rq_id=None,
                 reason=None, run=None, state="pending"):
        target = " ".join(str(target).split())
        existing = self.rows("SELECT id FROM tasks WHERE topic=? AND question_key=? "
                             "AND kind=? AND target=? AND state IN ('pending','active','done') "
                             "ORDER BY rowid DESC LIMIT 1", (topic, survey_key, kind, target))
        if existing:
            return existing[0]["id"]
        identifier, now = new_id(), now_iso()
        self.execute("INSERT INTO tasks VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
                     (identifier, topic, survey_key, kind, target,
                      dump(payload) if payload is not None else None, rq_id, reason,
                      state, 0, now, now, run))
        return identifier

    def tasks(self, topic, survey_key, state=None, limit=100):
        sql = "SELECT * FROM tasks WHERE topic=? AND question_key=?"
        args = [topic, survey_key]
        if state:
            sql += " AND state=?"
            args.append(state)
        sql += " ORDER BY created, rowid LIMIT ?"
        args.append(max(1, limit))
        items = []
        for row in self.rows(sql, tuple(args)):
            try:
                payload = json.loads(row["payload"]) if row["payload"] else None
            except (TypeError, ValueError):
                payload = None
            items.append({**row, "payload": payload})
        return items

    def update_task(self, task, state=None, attempts=None, reason=None, run=None):
        fields, args = [], []
        if state is not None:
            fields.append("state=?")
            args.append(state)
        if attempts is not None:
            fields.append("attempts=?")
            args.append(attempts)
        if reason is not None:
            fields.append("reason=?")
            args.append(reason)
        if run is not None:
            fields.append("run=?")
            args.append(run)
        if not fields:
            return False
        fields.append("updated=?")
        args.append(now_iso())
        args.append(task)
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            changed = db.execute(f"UPDATE tasks SET {', '.join(fields)} WHERE id=?",
                                 tuple(args)).rowcount
        return changed > 0

    def release_tasks(self, run):
        """Return claims held by a cancelled or crashed run (no attempt cost)."""
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            changed = db.execute("UPDATE tasks SET state='pending', updated=? "
                                 "WHERE state='active' AND run=?",
                                 (now_iso(), run)).rowcount
        return changed

    def finish_tasks(self, run, max_attempts=3, max_age_days=14):
        """Unfinished tasks go back to pending; repeated failures are dropped."""
        now = datetime.now(UTC)
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            rows = db.execute("SELECT id,attempts,created FROM tasks WHERE state='active' "
                              "AND run=?", (run,)).fetchall()
            for row in rows:
                attempts = int(row["attempts"] or 0) + 1
                created = parse_time(row["created"])
                stale = created is not None and (now - created).days > max_age_days
                if attempts >= max_attempts or stale:
                    db.execute("UPDATE tasks SET state='dropped', attempts=?, reason=?, "
                               "updated=? WHERE id=?",
                               (attempts, "expired", now.isoformat(), row["id"]))
                else:
                    db.execute("UPDATE tasks SET state='pending', attempts=?, updated=? "
                               "WHERE id=?", (attempts, now.isoformat(), row["id"]))
            return len(rows)

    def add_note(self, topic, survey_key, rq_id, kind, text, run=None):
        identifier = new_id()
        self.execute("INSERT INTO notes VALUES(?,?,?,?,?,?,?,?)",
                     (identifier, topic, survey_key, rq_id, kind, text, run, now_iso()))
        return identifier

    def notes(self, topic, survey_key, limit=20):
        return self.rows("SELECT * FROM notes WHERE topic=? AND question_key=? "
                         "ORDER BY created DESC, rowid DESC LIMIT ?",
                         (topic, survey_key, max(1, limit)))

    # ---- corrections and checkpoints ------------------------------------

    def add_correction(self, run, topic, survey_key, version, kind, field, before,
                       after, fact_ids=()):
        identifier = new_id()
        self.execute("INSERT INTO corrections VALUES(?,?,?,?,?,?,?,?,?,?,?)",
                     (identifier, run, topic, survey_key, version, kind, field,
                      before, after, dump(list(fact_ids)), now_iso()))
        return identifier

    def corrections(self, run):
        items = []
        for row in self.rows("SELECT * FROM corrections WHERE run=? ORDER BY rowid", (run,)):
            try:
                fact_ids = json.loads(row["fact_ids"] or "[]")
            except (TypeError, ValueError):
                fact_ids = []
            items.append({**row, "fact_ids": fact_ids})
        return items

    def prior_result(self, topic_id, survey_key, paper_key_value, exclude_run=None,
                     questions=None, scope_key=None):
        """Deepest/latest verified result for the same paper_key before this run."""
        best = None
        for row in self.rows("""
            SELECT i.run,i.version,i.result,i.rowid AS rowid,ir.level AS level,
                   m.question_key AS meta_key
            FROM items i
            JOIN runs r ON r.id=i.run
            LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version
            LEFT JOIN item_reading ir ON ir.run=i.run AND ir.version=i.version
            WHERE r.topic=? AND i.status='verified' AND i.run<>?
              AND i.version LIKE ?
              AND (m.question_key=? OR m.question_key IS NULL)
            ORDER BY i.rowid DESC
        """, (topic_id, exclude_run or "", f"{paper_key_value}v%", survey_key)):
            if paper_key(row["version"]) != paper_key_value:
                continue
            try:
                result = json.loads(row["result"])
            except (TypeError, ValueError):
                continue
            if not isinstance(result, dict):
                continue
            if result.get("scope_key") != scope_key:
                continue
            if row["meta_key"] is None and questions is not None \
                    and result.get("questions") != questions:
                continue
            entry = {"run": row["run"], "version": row["version"],
                     "result": result, "level": row["level"], "rowid": row["rowid"]}
            if best is None or best_rank(entry) > best_rank(best):
                best = entry
        return best

    def prior_facts(self, topic_id, survey_key, version, exclude_run=None,
                    questions=None, limit=6, scope_key=None):
        prior = self.prior_result(topic_id, survey_key, paper_key(version),
                                  exclude_run, questions, scope_key=scope_key)
        if not prior:
            return []
        facts = []
        for fact in prior["result"].get("facts", []):
            facts.append({"id": fact.get("id"), "statement": fact.get("statement"),
                          "rq_ids": fact.get("rq_ids", []),
                          "version": prior["version"]})
            if len(facts) >= limit:
                break
        return facts

    def checkpoint_get(self, version, topic_id, survey_key, model, stage, input_hash,
                       ttl_hours=24):
        rows = self.rows("SELECT data,created FROM stage_checkpoint WHERE version=? AND "
                         "topic=? AND question_key=? AND model=? AND stage=? AND input_hash=?",
                         (version, topic_id, survey_key, model, stage, input_hash))
        if not rows:
            return None
        created = parse_time(rows[0]["created"])
        if created is None or datetime.now(UTC) - created > timedelta(hours=ttl_hours):
            return None
        if self.rows("SELECT 1 FROM corrections WHERE version=? AND question_key=? "
                     "AND created>? LIMIT 1", (version, survey_key, rows[0]["created"])):
            return None
        try:
            return json.loads(rows[0]["data"])
        except (TypeError, ValueError):
            return None

    def checkpoint_put(self, version, topic_id, survey_key, model, stage, input_hash,
                       data):
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            db.execute("DELETE FROM stage_checkpoint WHERE version=? AND topic=? AND "
                       "question_key=? AND model=? AND stage=?",
                       (version, topic_id, survey_key, model, stage))
            db.execute("INSERT INTO stage_checkpoint VALUES(?,?,?,?,?,?,?,?)",
                       (version, topic_id, survey_key, model, stage, input_hash,
                        dump(data), now_iso()))

    def _exclusions(self, topic_id, topic):
        reviews = self.rows("SELECT version,action FROM reviews WHERE topic=? ORDER BY rowid",
                            (topic_id,))
        blocked = {}
        for review in reviews:
            if review["action"] in {"exclude", "restore"}:
                blocked[paper_key(review["version"])] = review["action"]
        excluded = {paper_key(version) for version in topic.history_exclusions}
        return blocked, excluded

    def excluded_papers(self, topic_id, topic):
        blocked, excluded = self._exclusions(topic_id, topic)
        return excluded | {key for key, action in blocked.items() if action == "exclude"}

    def reading_history(self, topic_id, topic, survey_key, exclude_keys=(), limit=4,
                        scope_key=None):
        """Deepest fulltext reading card per paper for the same survey/topic."""
        if limit <= 0:
            return []
        questions = current_questions(topic)
        rows = self.rows("""
            SELECT i.run,i.version,i.result,i.rowid AS rowid,m.reading,
                   m.level AS level,m.question_key AS meta_key
            FROM items i
            JOIN runs r ON r.id=i.run
            LEFT JOIN item_reading m ON m.run=i.run AND m.version=i.version
            WHERE r.topic=? AND i.status='verified'
              AND (m.question_key=? OR m.question_key IS NULL)
              AND (m.level='fulltext' OR (m.level IS NULL
                   AND json_extract(i.result,'$.reading.level')='fulltext'))
            ORDER BY r.rowid DESC, i.rowid DESC
        """, (topic_id, survey_key))
        blocked, excluded = self._exclusions(topic_id, topic)
        skip = set(exclude_keys)
        entries = []
        for row in rows:
            key = paper_key(row["version"])
            if key in skip or key in excluded or blocked.get(key) == "exclude":
                continue
            try:
                result = json.loads(row["result"])
            except (TypeError, ValueError):
                continue
            if not isinstance(result, dict):
                continue
            if row["meta_key"] is None and result.get("questions") != questions:
                continue
            if result.get("scope_key") != scope_key:
                continue
            reading = json.loads(row["reading"]) if row["reading"] else None
            if not isinstance(reading, dict):
                reading = result.get("reading") or {}
            level = row["level"] or reading_level(result)
            if level != "fulltext":
                continue
            entries.append({"run": row["run"], "version": row["version"],
                            "result": result, "reading": reading,
                            "level": level, "rowid": row["rowid"]})
        latest = pick_best(entries, key=lambda entry: paper_key(entry["version"]))
        return sorted(latest.values(), key=best_rank, reverse=True)[:limit]

    def verified_results(self, topic_id, topic, *, ended_by=None):
        # A paper version contributes the latest successful verification only.
        # The survey is identified by the full question set; item_meta lets SQL
        # drop rows from other surveys before any blob is parsed. Rows without
        # meta (legacy or raw inserts) fall back to comparing stored questions.
        questions = current_questions(topic)
        rows = self.rows("""
            SELECT i.version,i.result,i.rowid AS rowid,ir.level AS level,
                   m.question_key AS meta_key FROM items i
            JOIN runs r ON r.id=i.run
            LEFT JOIN item_meta m ON m.run=i.run AND m.version=i.version
            LEFT JOIN item_reading ir ON ir.run=i.run AND ir.version=i.version
            WHERE r.topic=? AND i.status='verified'
              AND (m.question_key=? OR m.question_key IS NULL)
              AND (? IS NULL OR (r.status IN ('completed','partial') AND julianday(r.ended)<=julianday(?)))
            ORDER BY i.rowid DESC
        """, (topic_id, question_key(questions), ended_by, ended_by))
        blocked, excluded = self._exclusions(topic_id, topic)
        entries = []
        for row in rows:
            try:
                result = json.loads(row["result"])
            except (TypeError, ValueError):
                continue
            if not isinstance(result, dict):
                continue
            if row["meta_key"] is None and result.get("questions") != questions:
                continue
            entries.append({"version": row["version"], "result": result,
                            "level": row["level"], "rowid": row["rowid"]})
        latest = pick_best(entries, key=lambda entry: entry["version"])
        for entry in sorted(latest.values(), key=best_rank, reverse=True):
            version, result = entry["version"], entry["result"]
            if paper_key(version) in excluded or blocked.get(paper_key(version)) == "exclude":
                continue
            yield version, result

    def history(self, topic_id, topic):
        questions = current_questions(topic)
        history = []
        seen = set()
        for version, result in self.verified_results(topic_id, topic):
            for fact in result.get("facts", []):
                for rq_id in fact.get("rq_ids", []):
                    if rq_id not in questions:
                        continue
                    key = (version, rq_id, fact["id"])
                    if key not in seen:
                        history.append({**fact, "rq_ids": [rq_id], "version": version})
                        seen.add(key)
        return history


class Checkpointer:
    """Resume-only cache for analyze/verify model outputs.

    Pages are never cached; only the raw proposal/verification JSON is kept so
    an interrupted deep read can resume without re-calling the model. A hit is
    invalid only by age or by a later correction for the same version.
    """

    def __init__(self, store, topic_id, survey_key, model):
        self.store = store
        self.topic_id = topic_id
        self.survey_key = survey_key
        self.model = model

    def get(self, version, stage, input_hash):
        return self.store.checkpoint_get(version, self.topic_id, self.survey_key,
                                         self.model, stage, input_hash)

    def put(self, version, stage, input_hash, data):
        self.store.checkpoint_put(version, self.topic_id, self.survey_key,
                                  self.model, stage, input_hash, data)
