# super-task

A task list for two users: a person on the web page, and scripts or bots on the JSON API.
Python (FastAPI, Jinja2), htmx and Bootstrap. Both libraries are vendored in `super_task/static/`; `bootstrap.min.css` is the Bootswatch Lumen theme
without its web font, restyled in `app.css` to look like Apple Notes. The page follows the system's light or dark mode.

## Run

```sh
uv sync
uv run uvicorn --factory super_task.app:create_app --port 8787
uv run pytest
```

All data stays in the app, in the SQLite file `dailies/super-task.db`, which git ignores: table
`task` (one JSON row per task) and table `doc` (brief, targets, daily counts). The first write of a
day is preceded by a copy in `dailies/backups/`. Fourteen copies are kept.

| Variable | Default | Meaning |
| --- | --- | --- |
| `SUPER_TASK_DATA` | `./dailies` | Data folder |
| `SUPER_TASK_OWNER` | none | Tailscale login of the person. Other tailnet users become read only |
| `SUPER_TASK_NOTE_HOOK` | none | Executable run when the owner saves a note. The note arrives on stdin |

Serve it on the tailnet only, never with Funnel:

```sh
tailscale serve --bg --https=8787 http://127.0.0.1:8787
```

## Phone app

The page is a PWA: open the tailnet address, then use Add to Home Screen (iPhone) or Install
(Chrome). It does not zoom or pan sideways. It needs the tailnet: offline it only says so, and no
task data is cached.

## Page buttons

- **Done** and **Drop** close a task. **Skip** hides it until tomorrow and adds 1 to `moved`.
- **Note** saves an instruction for that task. It waits until someone replies.
- Closed and skipped tasks have **Undo**.

## API

Base URL `http://127.0.0.1:8787`. Task ids may contain `/`. Send them as they are.
A write without a Tailscale login header counts as `api`.

| Call | Does |
| --- | --- |
| `GET /api/tasks?state=open` | List, sorted by priority, due date, weight. `open`, `done`, `dropped`, `all` |
| `GET /api/next` | The one task to do now |
| `POST /api/tasks` | Add `{id?, title, priority?, due?, owner?, why?, note?, details?, source?, weight?}`. A known or cleared id changes nothing |
| `GET /api/tasks/{id}` | One task |
| `PATCH /api/tasks/{id}` | Change the fields you send |
| `POST /api/tasks/{id}/done` | Also `skip`, `drop`, `reopen` |
| `POST /api/tasks/{id}/note` | `{text}` |
| `GET /api/instructions` | Notes with no reply. `by` is `owner` for the person's own |
| `POST /api/instructions/{note_id}/reply` | `{text}` |
| `GET /api/brief`, `PUT /api/brief` | `GET` takes `?on=YYYY-MM-DD` for that day's ticks. `{date, goal, yesterday, focus: [ids], checklists: {today, week, month}, notes, positioning, stop, review}`. `PUT` replaces only the keys you send |
| `POST /api/checklists/{scope}` | `{item, done}` for `today`, `week` or `month`. Ticks reset with the period |
| `GET /api/metrics` | Targets, daily counts and totals |
| `PATCH /api/days/{YYYY-MM-DD}` | Set counts such as `applications`, `outreach`, `dsa_min` |

`details` is free text with the context for a task. The page keeps it, `why`, `note` and the source
under a closed Details line.

`priority` is `P0` to `P4`. `due` is `YYYY-MM-DD`. `P0` tasks always show first on the page.
