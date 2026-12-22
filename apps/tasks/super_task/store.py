"""Task data in one SQLite file: a row per task, and named documents for everything else."""

import json
import os
import secrets
import sqlite3
import threading
from contextlib import contextmanager
from datetime import date, datetime
from pathlib import Path

PRIORITIES = ("P0", "P1", "P2", "P3", "P4")
SCOPES = ("today", "week", "month")
BACKUPS_KEPT = 14
SCHEMA = """
CREATE TABLE IF NOT EXISTS task (id TEXT PRIMARY KEY, row TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS doc (name TEXT PRIMARY KEY, body TEXT NOT NULL);
"""


class NotFound(Exception):
    pass


def status(row):
    if row.get("completed") or row.get("done"):
        return "done"
    return "dropped" if row.get("dropped") else "open"


def parse_due(value, today):
    """`YYYY-MM-DD`, or the older `MM-DD`, which means the date nearest to today."""
    if not value:
        return None
    try:
        if len(value) == 5:
            years = (today.year - 1, today.year, today.year + 1)
            found = [date.fromisoformat(f"{y}-{value}") for y in years]
            return min(found, key=lambda d: abs((d - today).days))
        return date.fromisoformat(value[:10])
    except ValueError:
        return None


def sort_key(row, today):
    priority = row.get("priority")
    rank = PRIORITIES.index(priority) if priority in PRIORITIES else len(PRIORITIES)
    return rank, parse_due(row.get("due"), today) or date.max, -(row.get("weight") or 0)


def period_key(scope, today):
    if scope == "today":
        return today.isoformat()
    if scope == "week":
        year, week, _ = today.isocalendar()
        return f"{year}-W{week:02d}"
    return today.strftime("%Y-%m")


class Store:
    def __init__(self, root, clock=datetime.now):
        self.root = Path(root)
        self.clock = clock
        self.path = self.root / "super-task.db"
        self.lock = threading.Lock()
        self.root.mkdir(parents=True, exist_ok=True)
        with self._db() as db:
            db.executescript(SCHEMA)

    def today(self):
        return self.clock().date()

    def stamp(self):
        return self.clock().isoformat(timespec="seconds")

    @contextmanager
    def _db(self, write=False):
        db = sqlite3.connect(self.path, timeout=10, isolation_level=None)
        try:
            if write:
                self._backup(db)
                db.execute("BEGIN IMMEDIATE")
            yield db
            if write:
                db.execute("COMMIT")
        finally:
            db.close()  # an uncommitted transaction rolls back here

    def _backup(self, db):
        folder = self.root / "backups"
        target = folder / f"super-task-{self.today().isoformat()}.db"
        with self.lock:
            if target.exists():
                return
            folder.mkdir(exist_ok=True)
            temp = target.with_suffix(".tmp")
            copy = sqlite3.connect(temp)
            db.backup(copy)
            copy.close()
            os.replace(temp, target)
            for old in sorted(folder.glob("super-task-*.db"))[:-BACKUPS_KEPT]:
                old.unlink()

    def tasks(self):
        with self._db() as db:
            return _tasks(db)

    def get(self, task_id):
        with self._db() as db:
            return _task(db, task_id)

    def docs(self):
        with self._db() as db:
            found = db.execute("SELECT name, body FROM doc")
            return {name: json.loads(body) for name, body in found}

    def doc(self, name):
        with self._db() as db:
            return _doc(db, name)

    @contextmanager
    def edit(self, name):
        with self._db(write=True) as db:
            body = _doc(db, name)
            yield body
            db.execute("REPLACE INTO doc VALUES (?, ?)", (name, _dump(body)))

    @contextmanager
    def edit_task(self, task_id):
        with self._db(write=True) as db:
            row = _task(db, task_id)
            yield row
            _save(db, task_id, row)

    def add(self, fields):
        """Returns (row, created). Posting a known or cleared id changes nothing."""
        task_id = fields.get("id") or f"TASK:{secrets.token_hex(5)}"
        with self._db(write=True) as db:
            try:
                return _task(db, task_id), False
            except NotFound:
                pass
            cleared = _doc(db, "cleared").get(task_id)
            if cleared:
                return {"id": task_id, "cleared": cleared}, False
            row = {
                "priority": None,
                "owner": None,
                "due": None,
                "why": None,
                "weight": 1,
                "source": None,
                "note": None,
                "section": None,
                "hiring": None,
                "moved": 0,
                "nudged": None,
                **fields,
                "id": task_id,
                "created": self.today().isoformat(),
                "completed": None,
                "dropped": None,
            }
            db.execute("INSERT INTO task VALUES (?, ?)", (task_id, _dump(row)))
            return row, True

    def act(self, task_id, action):
        today = self.today().isoformat()
        with self.edit_task(task_id) as row:
            if action == "done" and status(row) != "done":
                row.update(completed=today, dropped=None)
            elif action == "drop" and status(row) != "dropped":
                row.update(completed=None, dropped=today)
                row.pop("done", None)
            elif action == "skip" and row.get("skipped") != today:
                row.update(skipped=today, moved=(row.get("moved") or 0) + 1)
            elif action == "reopen":
                row.update(completed=None, dropped=None)
                row.pop("done", None)
                if row.pop("skipped", None) == today:
                    row["moved"] -= 1  # an undone skip was a mis-tap, not a postponement
            return row

    def add_note(self, task_id, text, by):
        note = {"id": secrets.token_hex(4), "at": self.stamp(), "by": by, "text": text}
        with self.edit_task(task_id) as row:
            row.setdefault("instructions", []).append({**note, "reply": None})
        return note

    def reply(self, note_id, text, by):
        with self._db(write=True) as db:
            for row in _tasks(db):
                for note in row.get("instructions", []):
                    if note["id"] == note_id:
                        note["reply"] = {"at": self.stamp(), "by": by, "text": text}
                        _save(db, row["id"], row)
                        return note
        raise NotFound(note_id)

    def pending_notes(self):
        return [
            {"task_id": row["id"], "title": row["title"], **note}
            for row in self.tasks()
            for note in row.get("instructions", [])
            if not note.get("reply")
        ]

    def brief(self, on=None):
        brief = self.doc("brief")
        marks = brief.pop("marks", {})
        lists = brief.get("checklists", {})
        day = on or self.today()
        brief["checklists"] = {
            scope: [
                {"item": item, "done": item in marks.get(period_key(scope, day), [])}
                for item in lists.get(scope, [])
            ]
            for scope in SCOPES
        }
        return brief

    def put_brief(self, fields):
        with self.edit("brief") as doc:
            doc.update(fields, updated=self.stamp())

    def mark(self, scope, item, done):
        with self.edit("brief") as doc:
            if item not in doc.get("checklists", {}).get(scope, []):
                raise NotFound(item)
            items = doc.setdefault("marks", {}).setdefault(period_key(scope, self.today()), [])
            if done and item not in items:
                items.append(item)
            elif not done and item in items:
                items.remove(item)

    def day(self, day, counts):
        with self.edit("days") as days:
            row = days.setdefault(day, {})
            row.update(counts)
            return row


def _dump(value):
    return json.dumps(value, ensure_ascii=False)


def _tasks(db):
    return [json.loads(row) for (row,) in db.execute("SELECT row FROM task ORDER BY rowid")]


def _task(db, task_id):
    found = db.execute("SELECT row FROM task WHERE id = ?", (task_id,)).fetchone()
    if not found:
        raise NotFound(task_id)
    return json.loads(found[0])


def _save(db, task_id, row):
    db.execute("UPDATE task SET row = ? WHERE id = ?", (_dump(row), task_id))


def _doc(db, name):
    found = db.execute("SELECT body FROM doc WHERE name = ?", (name,)).fetchone()
    return json.loads(found[0]) if found else {}
