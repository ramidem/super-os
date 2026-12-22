import json
import sqlite3
import time
from datetime import datetime

import pytest
from fastapi.testclient import TestClient

from super_task.app import create_app
from super_task.store import Store

OWNER = {"Tailscale-User-Login": "owner@example.com"}


class Clock:
    def __init__(self):
        self.now = datetime(2026, 12, 20, 9, 0)

    def __call__(self):
        return self.now


def row(task_id, **fields):
    return {"id": task_id, "title": f"Task {task_id}", "priority": "P1", "owner": "Med", **fields}


@pytest.fixture
def clock():
    return Clock()


@pytest.fixture
def data(tmp_path, clock):
    rows = [
        row("JOB:a", due="12-25"),
        row("MAIL:me/abc", priority="P0"),
        row("bot", owner="Grook"),
        row("old", due="2026-12-14"),
    ]
    store = Store(tmp_path, clock)
    for fields in rows:
        store.add(fields)
    return tmp_path


@pytest.fixture
def client(data, clock):
    app = create_app(data, owner="owner@example.com", clock=clock)
    return TestClient(app, base_url="http://localhost")


def ids(client, state="open"):
    return [t["id"] for t in client.get("/api/tasks", params={"state": state}).json()]


def test_open_tasks_sort_by_priority_then_due(client):
    assert ids(client) == ["MAIL:me/abc", "old", "JOB:a", "bot"]


def test_done_drop_and_reopen_move_between_states(client):
    client.post("/api/tasks/MAIL:me/abc/done")
    client.post("/api/tasks/old/drop")
    assert ids(client, "done") == ["MAIL:me/abc"]
    assert ids(client, "dropped") == ["old"]
    client.post("/api/tasks/MAIL:me/abc/reopen")
    assert "MAIL:me/abc" in ids(client)


def test_skip_hides_for_today_only_and_counts_once(client, clock):
    client.post("/api/tasks/old/skip")
    client.post("/api/tasks/old/skip")
    assert client.get("/api/tasks/old").json()["moved"] == 1
    assert client.get("/api/next").json()["task"]["id"] == "MAIL:me/abc"
    client.post("/api/tasks/MAIL:me/abc/done")
    assert client.get("/api/next").json()["task"]["id"] == "JOB:a"
    clock.now = datetime(2026, 12, 21, 9, 0)
    assert client.get("/api/next").json()["task"]["id"] == "old"
    client.post("/api/tasks/old/skip")
    assert client.post("/api/tasks/old/reopen").json()["moved"] == 1


def test_create_is_idempotent_and_respects_cleared_ids(client, data):
    with Store(data).edit("cleared") as cleared:
        cleared["gone"] = {"date": "2026-12-01"}
    first = client.post("/api/tasks", json={"id": "n1", "title": "New", "completed": "2026-01-01"})
    assert first.status_code == 201 and first.json()["task"]["completed"] is None
    again = client.post("/api/tasks", json={"id": "n1", "title": "Changed"})
    assert again.status_code == 200 and again.json()["task"]["title"] == "New"
    assert client.post("/api/tasks", json={"id": "gone", "title": "x"}).json()["created"] is False
    assert "gone" not in ids(client, "all")


def test_bad_input_is_refused(client):
    assert client.post("/api/tasks", json={"title": "x", "priority": "urgent"}).status_code == 422
    assert client.post("/api/tasks", json={"title": "x", "due": "tomorrow"}).status_code == 422
    assert client.patch("/api/tasks/nope", json={"why": "x"}).status_code == 404
    assert client.post("/api/tasks/nope/done").status_code == 404


def test_patch_changes_only_what_was_sent(client):
    changed = client.patch("/api/tasks/JOB:a", json={"priority": "P2", "completed": "x"}).json()
    assert (changed["priority"], changed["due"]) == ("P2", "12-25")
    assert not changed.get("completed")


def test_writes_keep_unknown_keys_and_back_up_the_day_before(client, data, clock):
    client.patch("/api/tasks/old", json={"score": 7})
    clock.now = datetime(2026, 12, 21, 9, 0)
    client.post("/api/tasks/old/done")
    assert client.get("/api/tasks/old").json()["score"] == 7
    copy = sqlite3.connect(data / "backups" / "super-task-2026-12-21.db")
    saved = json.loads(copy.execute("SELECT row FROM task WHERE id = 'old'").fetchone()[0])
    assert saved["score"] == 7 and saved["completed"] is None


def test_owner_note_runs_hook_and_waits_for_reply(data, clock, tmp_path):
    seen = tmp_path / "seen.json"
    hook = tmp_path / "hook.sh"
    hook.write_text(f"#!/bin/sh\ncat > '{seen}.tmp' && mv '{seen}.tmp' '{seen}'\n")
    hook.chmod(0o755)
    app = create_app(data, owner="owner@example.com", hook=str(hook), clock=clock)
    client = TestClient(app, base_url="http://localhost")

    client.post("/api/tasks/old/note", json={"text": "from a script"})
    assert not seen.exists()
    note = client.post("/api/tasks/old/note", json={"text": "do it"}, headers=OWNER).json()
    for _ in range(200):
        if seen.exists():
            break
        time.sleep(0.01)
    assert json.loads(seen.read_text())["text"] == "do it"

    assert [n["by"] for n in client.get("/api/instructions").json()] == ["api", "owner"]
    client.post(f"/api/instructions/{note['id']}/reply", json={"text": "done it"})
    assert [n["text"] for n in client.get("/api/instructions").json()] == ["from a script"]


def test_only_owner_or_local_scripts_may_write(client):
    stranger = {"Tailscale-User-Login": "other@example.com"}
    assert client.post("/api/tasks/old/done", headers=stranger).status_code == 403
    assert (
        client.post("/api/tasks/old/done", headers={"Origin": "http://evil.test"}).status_code
        == 403
    )
    assert (
        client.post("/api/tasks/old/done", headers={"Origin": "http://localhost"}).status_code
        == 200
    )
    assert client.get("/api/tasks", headers={"Host": "evil.test"}).status_code == 400


def test_page_buttons_and_checklist(client, clock):
    client.put("/api/brief", json={"goal": "Ship <b>", "checklists": {"today": ["DSA"]}})
    page = client.get("/").text
    assert "Ship &lt;b&gt;" in page
    for label in ('aria-label="Done:', ">Skip<", ">Drop<", ">Note<"):
        assert label in page
    assert 'hx-post="/ui/done/MAIL%3Ame/abc"' in page

    client.post("/ui/done/MAIL%3Ame/abc")
    assert ids(client, "done") == ["MAIL:me/abc"]
    client.post("/ui/note/JOB%3Aa", data={"text": "call them"})
    assert client.get("/api/tasks/JOB:a").json()["instructions"][0]["text"] == "call them"
    client.post("/ui/add", data={"title": "Buy milk"})
    board = client.get("/ui/board").text
    assert board.index("Buy milk") < board.index("Task old")

    client.post("/ui/check/today", data={"item": "DSA", "done": "true"})
    assert client.get("/api/brief").json()["checklists"]["today"] == [{"item": "DSA", "done": True}]
    clock.now = datetime(2026, 12, 21, 9, 0)
    assert client.get("/api/brief").json()["checklists"]["today"][0]["done"] is False
    past = client.get("/api/brief?on=2026-12-20").json()
    assert past["checklists"]["today"][0]["done"] is True


def test_day_counts_feed_the_numbers(client):
    client.patch("/api/days/2026-12-20", json={"applications": 3})
    client.patch("/api/days/2026-12-14", json={"applications": 2})
    table = client.get("/api/metrics").json()["table"]
    assert (table[0]["today"], table[0]["week"]) == (3, 5)
    assert client.patch("/api/days/2026-12-20", json={"aplications": 1}).status_code == 422


def test_brief_picks_lead_the_focus(client):
    client.put("/api/brief", json={"focus": ["JOB:a", "bot", "missing"]})
    assert client.get("/api/next").json()["task"]["id"] == "MAIL:me/abc"
    client.post("/api/tasks/MAIL:me/abc/done")
    assert client.get("/api/next").json()["task"]["id"] == "JOB:a"


def test_context_sits_in_closed_details(tmp_path):
    client = TestClient(create_app(tmp_path), base_url="http://localhost")
    client.post(
        "/api/tasks",
        json={
            "id": "a",
            "title": "A",
            "details": "Acme, remote",
            "source": "https://example.com/job",
        },
    )
    html = client.get("/ui/board").text
    assert '<details id="task-a" data-keep>' in html
    assert "Acme, remote" in html and 'href="https://example.com/job"' in html


def test_page_installs_as_an_app_that_does_not_zoom(client):
    page = client.get("/").text
    assert "user-scalable=no" in page and 'href="/static/manifest.json"' in page
    manifest = client.get("/static/manifest.json").json()
    assert manifest["display"] == "standalone"
    for icon in manifest["icons"]:
        assert client.get(icon["src"]).status_code == 200
    worker = client.get("/sw.js")
    assert worker.headers["content-type"].startswith("text/javascript")
