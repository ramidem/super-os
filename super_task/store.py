"""Task data on disk: `data.json` (rows and metrics) and `brief.json` (the daily note)."""

import json
import os
import secrets
import shutil
import threading
from contextlib import contextmanager
from datetime import date, datetime
from pathlib import Path

PRIORITIES = ("P0", "P1", "P2", "P3", "P4")
SCOPES = ("today", "week", "month")
BACKUPS_KEPT = 14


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
        self.lock = threading.RLock()

    def today(self):
        return self.clock().date()

    def stamp(self):
        return self.clock().isoformat(timespec="seconds")

    def read(self, name):
        try:
            return json.loads((self.root / name).read_text())
        except FileNotFoundError:
            return {}

    @contextmanager
    def edit(self, name):
        with self.lock:
            doc = self.read(name)
            before = json.dumps(doc)
            yield doc
            if json.dumps(doc) != before:
                self._write(name, doc)

    def _write(self, name, doc):
        path = self.root / name
        self.root.mkdir(parents=True, exist_ok=True)
        if path.exists():
            self._backup(path)
        temp = path.with_suffix(".tmp")
        temp.write_text(json.dumps(doc, indent=2, ensure_ascii=False) + "\n")
        os.replace(temp, path)

    def _backup(self, path):
        folder = self.root / "backups"
        target = folder / f"{path.stem}-{self.today().isoformat()}.json"
        if target.exists():
            return
        folder.mkdir(exist_ok=True)
        shutil.copy2(path, target)
        for old in sorted(folder.glob(f"{path.stem}-*.json"))[:-BACKUPS_KEPT]:
            old.unlink()

    def tasks(self):
        return self.read("data.json").get("tasks", [])

    def get(self, task_id):
        return _find(self.tasks(), task_id)

    def add(self, fields):
        """Returns (row, created). Posting a known or cleared id changes nothing."""
        task_id = fields.get("id") or f"TASK:{secrets.token_hex(5)}"
        cleared = self.read("cleared.json").get(task_id)
        with self.edit("data.json") as doc:
            rows = doc.setdefault("tasks", [])
            for row in rows:
                if row.get("id") == task_id:
                    return row, False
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
            rows.append(row)
            return row, True

    @contextmanager
    def edit_task(self, task_id):
        with self.edit("data.json") as doc:
            yield _find(doc.get("tasks", []), task_id)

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
        with self.edit("data.json") as doc:
            for row in doc.get("tasks", []):
                for note in row.get("instructions", []):
                    if note["id"] == note_id:
                        note["reply"] = {"at": self.stamp(), "by": by, "text": text}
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
        brief = self.read("brief.json")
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
        with self.edit("brief.json") as doc:
            doc.update(fields, updated=self.stamp())

    def mark(self, scope, item, done):
        with self.edit("brief.json") as doc:
            if item not in doc.get("checklists", {}).get(scope, []):
                raise NotFound(item)
            items = doc.setdefault("marks", {}).setdefault(period_key(scope, self.today()), [])
            if done and item not in items:
                items.append(item)
            elif not done and item in items:
                items.remove(item)

    def day(self, day, counts):
        with self.edit("data.json") as doc:
            row = doc.setdefault("days", {}).setdefault(day, {})
            row.update(counts)
            return row


def _find(rows, task_id):
    for row in rows:
        if row.get("id") == task_id:
            return row
    raise NotFound(task_id)
