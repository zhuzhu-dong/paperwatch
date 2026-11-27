import json
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from uuid import uuid4

from .domain import Topic


def dump(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def new_id():
    return uuid4().hex


class Store:
    def __init__(self, path):
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        self.path = path
        with self.transaction() as db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS revisions(
                    id TEXT PRIMARY KEY, topic TEXT, config TEXT);
                CREATE TABLE IF NOT EXISTS runs(
                    id TEXT PRIMARY KEY, topic TEXT, revision TEXT, mode TEXT,
                    status TEXT, started TEXT DEFAULT CURRENT_TIMESTAMP, ended TEXT,
                    snapshot TEXT, cancel INTEGER DEFAULT 0);
                CREATE UNIQUE INDEX IF NOT EXISTS one_run ON runs(status) WHERE status='running';
                CREATE TABLE IF NOT EXISTS events(
                    id INTEGER PRIMARY KEY, run TEXT, stage TEXT, data TEXT,
                    time TEXT DEFAULT CURRENT_TIMESTAMP);
                CREATE TABLE IF NOT EXISTS requests(
                    id TEXT PRIMARY KEY, run TEXT, stage TEXT, reserved TEXT,
                    status TEXT, cost TEXT, usage TEXT);
                CREATE TABLE IF NOT EXISTS items(
                    run TEXT, version TEXT, status TEXT, result TEXT,
                    PRIMARY KEY(run,version));
                CREATE TABLE IF NOT EXISTS scans(
                    revision TEXT, query TEXT, through TEXT, pending TEXT,
                    PRIMARY KEY(revision,query));
                CREATE TABLE IF NOT EXISTS reviews(
                    id TEXT PRIMARY KEY, topic TEXT, version TEXT, action TEXT, data TEXT);
            """)

    @contextmanager
    def transaction(self):
        db = sqlite3.connect(self.path)
        db.row_factory = sqlite3.Row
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

    def topic(self, topic_id):
        rows = self.rows("SELECT id,config FROM revisions WHERE topic=? ORDER BY rowid DESC LIMIT 1",
                         (topic_id,))
        if not rows:
            raise KeyError(topic_id)
        return rows[0]["id"], Topic.model_validate_json(rows[0]["config"])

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

    def event(self, run, stage, **data):
        self.execute("INSERT INTO events(run,stage,data) VALUES (?,?,?)", (run, stage, dump(data)))

    def item(self, run, version, status, result):
        with self.transaction() as db:
            db.execute("BEGIN IMMEDIATE")
            active = db.execute("SELECT 1 FROM runs WHERE id=? AND status='running' AND cancel=0",
                                (run,)).fetchone()
            if not active:
                return False
            db.execute("INSERT OR REPLACE INTO items VALUES (?,?,?,?)",
                       (run, version, status, dump(result)))
            return True

    def results(self, run):
        return [{**row, "result": json.loads(row["result"])} for row in
                self.rows("SELECT version,status,result FROM items WHERE run=? ORDER BY rowid",
                          (run,))]

    def history(self, topic_id, topic):
        rows = self.rows("""
            SELECT i.version,i.result FROM items i JOIN runs r ON r.id=i.run
            WHERE r.topic=? AND i.status='verified' ORDER BY i.rowid DESC
        """, (topic_id,))
        reviews = self.rows("SELECT version,action FROM reviews WHERE topic=? ORDER BY rowid",
                            (topic_id,))
        blocked = {v: a for v, a in ((r["version"], r["action"]) for r in reviews
                                      if r["action"] in {"exclude", "restore"})}
        questions = {q.rq_id: q.model_dump() for q in topic.questions}
        history = []
        seen = set()
        for row in rows:
            version = row["version"]
            if version in topic.history_exclusions or blocked.get(version) == "exclude":
                continue
            result = json.loads(row["result"])
            for fact in result["facts"]:
                for rq_id in fact["rq_ids"]:
                    key = (version, rq_id, fact["statement"])
                    if questions.get(rq_id) != result["questions"].get(rq_id) or rq_id not in questions:
                        continue
                    if key not in seen:
                        history.append({**fact, "rq_ids": [rq_id], "version": version})
                        seen.add(key)
        return history
