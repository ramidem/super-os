# Requirements

## Super Task Architecture (`gtd` + `bullet journal` + `apple reminders`)

```mermaid
flowchart LR
  Capture["Capture (Inbox)"] --> Clarify{"Actionable?"}
  Clarify -->|"No"| Ref["Drop / Someday"]
  Clarify -->|"Yes, < 2m"| DoNow["Do now"]
  Clarify -->|"Delegate"| Wait["Waiting For (owner)"]
  Clarify -->|"Defer"| Organize["Next / Scheduled / Project"]
  Organize --> Engage["Today / Now"]
  Engage -->|"Unfinished"| Migrate["Migrate (>, <, drop)"]
  Migrate --> Organize
  Organize --> Review["Weekly Review"]
```

### Core Concepts

- **Bullet journal types (`entryType`):**
  - `task` (`•`): actionable item (`open` | `done` | `dropped` | `migrated`)
  - `event` (`o`): time-bound item (`startDate` + `due` / `alarms`)
  - `note` (`-`): context/reference attached to a task or daily log
- **Bullet journal migration (`migrate`):**
  - `>` migrate forward (move unfinished task to tomorrow, next week, or next month; increments `moved`)
  - `<` schedule (assign `startDate` / `due` / `alarms` into `Scheduled` or `Reminders`)
  - `×` drop (not worth doing; moves to `Archive`)
- **GTD buckets (`folder` / `list`):**
  - `Inbox`: fast capture, zero friction, clarify daily
  - `Next`: concrete next actions (`@context` in `tags`, `flagged` for today's picks)
  - `Waiting`: delegated (`owner` set)
  - `Scheduled`: upcoming `due` / `startDate` / `recurrenceRule`
  - `Projects`: parent tasks (`parentId` links subtasks)
  - `Someday`: parked ideas, reviewed weekly
  - `Archive`: `done` and `dropped` items
- **Reminders (`alarms` + `recurrenceRule`):**
  - Time or location `alarms` for things that must fire at a moment
  - `recurrenceRule` (`daily` | `weekly` | `monthly` | `yearly`) auto-spawns or resets on `done`

---

## Current State & Needed Changes (`apps/tasks`, `apps/api`, `packages/contracts`)

### Done in UI (Static / LocalStorage)

- [x] **GTD + BuJo board layout (`TasksBoard.tsx`, `GtdTaskRow.tsx`, `gtdFilters.ts`):** `Inbox`, `Today`, `Next`, `Scheduled`, `Waiting`, `Archive`, and `Weekly Review` tabs (`?tab=` URL sync), context `@tag` + `flagged` filters, BuJo type markers (`•`, `o`, `-`), and `>` / `<` / `×` row actions.
- [x] **Add task sheet (`AddTaskSheet.tsx`):** BuJo type, GTD list, priority, due date, flagged, tags, owner, and reminder alarm fields.
- [x] **Weekly Review + `/reviews` (`WeeklyReviewPanel.tsx`, `ReviewTriageSheet.tsx`, `PastReviewsCard.tsx`, `ReflectionForm.tsx`):** 4-step review checklist with triage sheets, shared 3-box 500-char reflection form, collapsible past review cards with `Linked tasks` toggle, and `+ Review` navigation.
- [x] **Reports page (`/reports`):** Wired to `GET /api/metrics` via `useMetrics`.

### Needed Changes

- [x] **Wire `TasksBoard` to `apps/api`:** Replace `INITIAL_STATIC_TASKS` and local `useState` mutations in `TasksBoard.tsx` with `useTasks(apiBase)` so create, done, migrate, schedule, drop, and reopen persist to Firestore/API.
- [x] **BuJo & migration contracts + API (`packages/contracts`, `apps/api`):**
  - Add `entryType?: 'task' | 'event' | 'note'` and `migratedFrom?: string | null` to `TaskEntity`, `CreateTaskInput`, and `UpdateTaskInput`.
  - Add `'migrate'` to `TaskAction` and implement `POST /api/tasks/:id/migrate` (increments `moved`, updates `due` / `folder`).
  - On `POST /api/tasks/:id/done` when `recurrenceRule` is set, compute next `due` / `startDate` and spawn the next open task.
- [x] **Quick capture bar (`QuickCaptureBar.tsx`):** Mount `QuickCaptureBar` in `TasksBoard.tsx` and add single-line `#tag`, `@owner`, and `!due` parsing straight into `Inbox`.
- [x] **Weekly reviews API persistence:** Replace `localStorage` (`REVIEWS_STORAGE_KEY`), `INITIAL_PAST_REVIEWS`, and hardcoded `'2026-W52'` with API endpoints (`GET /api/reviews`, `PUT /api/reviews/:week`), dynamic ISO week calculation, and automatic Mon–Sun `linkedTasks` snapshotting (completed, migrated, or dropped tasks for that week).
- [x] **Projects (`parentId`) & Someday buckets:** Add subtask grouping/nesting via `parentId` and `Someday` bucket support in filters and add/edit flows.
- [x] **Reminder webhook hook:** Use one OpenBot webhook routine as the single reminder hook; when `alarms` or `due` fires, `apps/api` `POST`s `{ id, title, due, alarms, url }` to the webhook URL.

---

## API & MCP (Auth & Cloud Run)

- [ ] **Step 4 — Cloud Run verification:** Confirm `OWNER_EMAIL` and Firebase/auth env vars are set in Cloud Run, verify unauthenticated requests return `401`, and test connecting OpenBot/Cursor/n8n with separate per-agent tokens.

## Frontend Architecture

- [ ] **Server Components + `server-only`:** Fetch initial data on the server in `page.tsx` via `server-only` helpers and pass props down.

## Super Task Parity (`apps/tasks` & `apps/api`)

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
