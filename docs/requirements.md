# Requirements

## API & MCP (Auth & Cloud Run)

- [ ] **Step 4 — Cloud Run verification:** Confirm `OWNER_EMAIL` and Firebase/auth env vars are set in Cloud Run, verify unauthenticated requests return `401`, and test connecting OpenBot/Cursor/n8n with separate per-agent tokens.

## Frontend Architecture

- [ ] **Server Components + `server-only`:** Fetch initial data on the server in `page.tsx` via `server-only` helpers and pass props down.

## Super Task Parity (`apps/tasks` & `apps/api`)

- [ ] **Daily brief header:** Show `goal` bubble, brief date/stale warning, `open` / `done today` summary, and collapsible `Yesterday` verdict + lines (`GET /api/brief`).
- [ ] **Checklists:** Render `Today`, `This week`, and `This month` interactive checkboxes (`POST /api/checklists/{scope}`).
- [ ] **Task Details disclosure:** Add collapsible Details showing `details`, `why`, `note`, source link/origin, created date, overdue highlighting, and `moved ×N` stuck warning.
- [ ] **Task notes & bot instructions:** Add task note input (`POST /api/tasks/{id}/note`), waiting/replied badge, and instruction thread replies (`GET /api/instructions`, `POST /api/instructions/{noteId}/reply`).
- [ ] **Brief footer notes:** Render `notes`, `positioning`, `stop`, and collapsible Friday `review`.
- [ ] **Folders & closed groups:** Add collapsible folder groups plus separate `Skipped`, `Done`, and `Dropped` lists.
- [ ] **Stuck counter & day count input:** Show stuck count warning on `/reports` and add UI form to update daily counts (`PATCH /api/days/{YYYY-MM-DD}`).
- [ ] **Task edit UI:** Add inline/sheet editing for priority, due date, owner, folder, and details (`PATCH /api/tasks/{id}`).
- [ ] **Historical brief view:** Add date picker wired to `GET /api/brief?on=YYYY-MM-DD` for past checklist ticks.
- [ ] **MCP parity:** Add MCP tools for `skip`, `reopen`, `note`, `next`, `brief`, `checklists`, `instructions`, and `metrics`.
- [ ] **PWA support:** Add `manifest.json`, icons, service worker (`sw.js`), offline shell, and no-zoom viewport settings.
- [ ] **Daily backups & note hook:** Add Firestore/data backup schedule (14 kept) and an equivalent hook for owner-saved notes (replacing `SUPER_TASK_NOTE_HOOK`).
