"""HTTP app: the htmx page under `/` and `/ui`, the JSON API under `/api`."""

import json
import logging
import os
import subprocess
from datetime import date, datetime
from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit

from fastapi import FastAPI, Form, Request
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, ConfigDict, Field
from starlette.middleware.trustedhost import TrustedHostMiddleware

from . import views
from .store import NotFound, Store, sort_key, status

HERE = Path(__file__).parent
log = logging.getLogger(__name__)
Action = Literal["done", "drop", "skip", "reopen"]
Priority = Literal["P0", "P1", "P2", "P3", "P4"]


class Fields(BaseModel):
    model_config = ConfigDict(extra="allow")

    priority: Priority | None = None
    owner: str | None = None
    due: date | None = None
    why: str | None = None
    weight: int | None = Field(None, ge=0, le=3)
    source: str | None = None
    note: str | None = None
    details: str | None = None
    section: str | None = None
    hiring: bool | None = None

    def row(self):
        """Only what the caller sent, without the keys the actions own."""
        data = self.model_dump(mode="json", exclude_unset=True)
        for key in ("completed", "dropped", "skipped", "done", "instructions", "created"):
            data.pop(key, None)
        return data


class NewTask(Fields):
    id: str | None = Field(None, pattern=r"^[^/?#\s]+(/[^/?#\s]+)*$")
    title: str = Field(min_length=1)


class Change(Fields):
    title: str | None = Field(None, min_length=1)


class Text(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


class Mark(BaseModel):
    item: str
    done: bool = True


class Brief(BaseModel):
    model_config = ConfigDict(extra="allow")

    checklists: dict[Literal["today", "week", "month"], list[str]] | None = None
    focus: list[str] | None = None


class Day(BaseModel):
    model_config = ConfigDict(extra="forbid")

    applications: int | None = Field(None, ge=0)
    outreach: int | None = Field(None, ge=0)
    followups: int | None = Field(None, ge=0)
    freelance_outreach: int | None = Field(None, ge=0)
    dsa_min: int | None = Field(None, ge=0)
    money_actions: int | None = Field(None, ge=0)
    responses: int | None = Field(None, ge=0)
    interviews: int | None = Field(None, ge=0)
    offers: int | None = Field(None, ge=0)
    income_php: float | None = Field(None, ge=0)
    note: str | None = None


def create_app(data_dir=None, owner=None, hook=None, clock=datetime.now):
    """`owner` is the Tailscale login of the person; `hook` runs when they leave a note."""
    data_dir = data_dir or os.environ.get("SUPER_TASK_DATA") or HERE.parent / "dailies"
    owner = owner or os.environ.get("SUPER_TASK_OWNER")
    hook = hook or os.environ.get("SUPER_TASK_NOTE_HOOK")
    store = Store(data_dir, clock)
    templates = Jinja2Templates(directory=HERE / "templates")
    app = FastAPI(title="Super Task")
    app.mount("/static", StaticFiles(directory=HERE / "static"), name="static")

    def who(request):
        """Tailscale Serve sets the login header; a local script sends none."""
        login = request.headers.get("tailscale-user-login")
        if not login:
            return "api"
        return "owner" if login == owner else login

    @app.middleware("http")
    async def guard_writes(request, call_next):
        if request.method not in ("GET", "HEAD"):
            origin = request.headers.get("origin")
            if origin and urlsplit(origin).netloc != request.headers.get("host"):
                return JSONResponse({"detail": "cross-origin write refused"}, 403)
            if owner and who(request) not in ("owner", "api"):
                return JSONResponse({"detail": "read only for this user"}, 403)
        return await call_next(request)

    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost", "*.ts.net"])

    @app.exception_handler(NotFound)
    def not_found(request, error):
        return JSONResponse({"detail": f"not found: {error}"}, 404)

    def add_note(request, task_id, text):
        by = who(request)
        note = store.add_note(task_id, text, by)
        if hook and by == "owner":
            payload = {"task_id": task_id, "title": store.get(task_id)["title"], **note}
            try:
                process = subprocess.Popen([hook], stdin=subprocess.PIPE, start_new_session=True)
                process.stdin.write(json.dumps(payload).encode())
                process.stdin.close()
            except OSError:
                log.exception("note hook failed; the note stays pending")
        return note

    def context(request):
        today = store.today()
        brief = store.brief()
        return {
            "board": views.board(store.tasks(), today, brief.get("focus") or ()),
            "metrics": views.metrics(store.docs(), today),
            "brief": brief,
            "today": today,
        }

    def render(request, name="board.html"):
        return templates.TemplateResponse(request, name, context(request))

    @app.get("/", response_class=HTMLResponse)
    def page(request: Request):
        return render(request, "page.html")

    @app.get("/sw.js")
    def service_worker():  # served from the root so that its scope is the whole app
        return FileResponse(HERE / "static" / "sw.js", media_type="text/javascript")

    @app.get("/ui/board", response_class=HTMLResponse)
    def ui_board(request: Request):
        return render(request)

    @app.post("/ui/add", response_class=HTMLResponse)
    def ui_add(request: Request, title: str = Form(min_length=1)):
        store.add({"title": title.strip(), "source": "web"})
        return render(request)

    @app.post("/ui/note/{task_id:path}", response_class=HTMLResponse)
    def ui_note(request: Request, task_id: str, text: str = Form("")):
        if text.strip():
            add_note(request, task_id, text.strip()[:2000])
        return render(request)

    @app.post("/ui/check/{scope}", response_class=HTMLResponse)
    def ui_check(
        request: Request,
        scope: Literal["today", "week", "month"],
        item: str = Form(),
        done: bool = Form(),
    ):
        store.mark(scope, item, done)
        return render(request)

    @app.post("/ui/{action}/{task_id:path}", response_class=HTMLResponse)
    def ui_action(request: Request, action: Action, task_id: str):
        store.act(task_id, action)
        return render(request)

    @app.get("/api/me")
    def me(request: Request):
        return {"you": who(request)}

    @app.get("/api/tasks")
    def list_tasks(state: Literal["open", "done", "dropped", "all"] = "open"):
        today = store.today()
        rows = [views.decorate(r, today) for r in store.tasks()]
        if state != "all":
            rows = [r for r in rows if r["status"] == state]
        return sorted(rows, key=lambda r: sort_key(r, today))

    @app.post("/api/tasks", status_code=201)
    def create_task(task: NewTask):
        row, created = store.add(task.row())
        return JSONResponse({"created": created, "task": row}, 201 if created else 200)

    @app.get("/api/next")
    def next_task():
        picked = store.doc("brief").get("focus") or ()
        found = views.board(store.tasks(), store.today(), picked)
        return {"task": next(iter(found["urgent"] + found["focus"]), None)}

    @app.get("/api/instructions")
    def instructions():
        return store.pending_notes()

    @app.post("/api/instructions/{note_id}/reply")
    def reply(request: Request, note_id: str, body: Text):
        return store.reply(note_id, body.text, who(request))

    @app.post("/api/tasks/{task_id:path}/note", status_code=201)
    def note(request: Request, task_id: str, body: Text):
        return add_note(request, task_id, body.text)

    @app.post("/api/tasks/{task_id:path}/{action}")
    def act(task_id: str, action: Action):
        return store.act(task_id, action)

    @app.get("/api/tasks/{task_id:path}")
    def get_task(task_id: str):
        row = store.get(task_id)
        return {**row, "status": status(row)}

    @app.patch("/api/tasks/{task_id:path}")
    def change_task(task_id: str, change: Change):
        with store.edit_task(task_id) as row:
            fields = change.row()
            fields.pop("id", None)
            if fields.get("title", "") is None:
                fields.pop("title")
            row.update(fields)
            return row

    @app.get("/api/brief")
    def get_brief(on: date | None = None):
        return store.brief(on)

    @app.put("/api/brief")
    def put_brief(brief: Brief):
        fields = brief.model_dump(exclude_unset=True)
        fields.pop("marks", None)
        store.put_brief(fields)
        return store.brief()

    @app.post("/api/checklists/{scope}")
    def mark(scope: Literal["today", "week", "month"], body: Mark):
        store.mark(scope, body.item, body.done)
        return store.brief()["checklists"][scope]

    @app.get("/api/metrics")
    def get_metrics():
        data = store.docs()
        keys = ("plan", "targets", "days", "weeks", "months", "kpi")
        return {
            **views.metrics(data, store.today()),
            **{k: data.get(k) for k in keys},
        }

    @app.patch("/api/days/{day}")
    def patch_day(day: date, counts: Day):
        return store.day(day.isoformat(), counts.model_dump(exclude_unset=True))

    return app
