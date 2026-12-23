# Requirements

## Do Now — Core Usability & Bot Parity

### Data Model Alignment (`docs/data-model.md`)

- [x] **Contracts (`packages/contracts`):** Replace `TaskEntity` with `EntryBase`, `TaskEntry`, `NoteEntry`, `EventEntry`, and `EntryEntity` (`type: 'task' | 'note' | 'event'`), dropping `notes`/`why`/`details`/`completed`/`instructions`. Add `UserEntity` (`id`, `email`, `username`, `name`), `CollectionEntity` (`filterRules`, `entryIds`), and `AttachmentEntity` (`entryId`).
- [x] **Contracts — settings, reviews & MCP (`packages/contracts`):** Update `WeeklyReviewEntity` (`linkedTasks` -> `linkedEntries`, `id` = `${userId}_${week}`), `AppSettings` (`userId` key, `appAccents: web, design`, drop `portsRefreshSec`), and `McpKeyScope` (`entries:read`, `entries:write`, `health:read`).
- [x] **API — multi-user & entries (`apps/api`):** Migrate `tasks` -> `entries` with `userId` scoping, event fields (`endDate`, `allDay`, `location`), and `parentId` nesting (`task | note | event` -> `task | note`). Add `users`, `collections`, and `attachments` modules/repositories.
- [x] **API — cleanup (`apps/api`):** Remove unused `ports` module, `brief.controller.ts`, and `instructions.controller.ts` (child `note` entries replace instructions; `reviews` replaces brief).
- [x] **Web — entries & API client (`apps/web`):** Switch `lib/api/`, `TasksBoard`, `GtdTaskRow`, `AddTaskSheet`, `ReportsView`, and `Reviews` to `EntryEntity`; add `collections`, `attachments`, and `users` API client helpers.
- [x] **Web — collections, attachments & `@username` UI (`apps/web`):** Wire `Collections` (`filterRules` + `entryIds`), `Attachments` (`entryId` upload/list), and `@username` mention autocomplete in the UI.

### Task Details, Edit, Notes & Skipped (`apps/tasks`)

- [x] **Task Details disclosure (`GtdTaskRow.tsx`):** Add collapsible `Details` showing `note` (single field replacing `details`/`why`/context), clickable `source` link/origin, `createdAt`, red overdue highlight, and `moved >= 3` warning.
- [x] **Task edit sheet (`AddTaskSheet.tsx` + `TasksBoard.tsx`):** Add edit trigger on `GtdTaskRow` opening a sheet to update `title`, `entryType`, `folder`, `priority`, `due`, `startDate`, `owner`, `tags`, `flagged`, `alarms`, `recurrenceRule`, and `note` via `PATCH /api/tasks/:id`.
- [ ] **Task notes & instruction thread (`GtdTaskRow.tsx` + `lib/api/tasks.ts`):** Add `Note` input (`POST /api/tasks/:id/note`), `waiting` / `replied` badge, and inline `↳ reply` list inside `Details`.
- [ ] **Skipped tasks (`TasksBoard.tsx` + `gtdFilters.ts`):** Add `Skip` action (`POST /api/tasks/:id/skip`) on open tasks and a `Skipped` group/filter (`skipped === today`) with `Reopen`.

### Undo for Task Actions (`@super-os/ui`, `apps/web`, `apps/api`)

- [ ] **Toast action button (`packages/ui/src/components/ToastCard.tsx`):** Add optional `action?: { label: string; onClick: () => void }` to `ToastInput` and render an inline action button that dismisses the toast after running.
- [ ] **Snapshot & toast-triggered undo (`useTaskBoardActions.ts` + `TaskTriageSection.tsx`):** Before `done`, `drop`, `skip`, `migrate`, or `schedule`, snapshot the task's prior `status`, `folder`, `due`, and `moved` count; on success, show a toast with an `Undo` button (5–8s window) that reverts the change.
- [ ] **Exact state restore (`apps/api/src/modules/tasks`):** Support restoring prior `folder`, `due`, `status` (`open`), and `moved` count via `PATCH /api/tasks/:id` (or `reopen` + `PATCH`) so accidental `migrate` or `done` doesn't leave inflated `moved` counts or stale timestamps.
- [ ] **Keyboard shortcut (`TasksBoard.tsx`):** Bind `Cmd+Z` / `Ctrl+Z` (when no input/textarea is focused) to pop and run the latest undoable task action.

### MCP Tool Parity (`apps/api/src/modules/mcp/mcp.service.ts`)

- [ ] **Task lifecycle & notes:** Register `tasks_act` (`done`, `drop`, `skip`, `reopen`, `migrate`), `tasks_next`, and `tasks_note`.
- [ ] **Brief, checklists & instructions:** Register `brief_get`, `brief_put`, `checklists_mark`, `instructions_list`, and `instructions_reply`.
- [ ] **Metrics & reviews:** Register `metrics_get`, `days_patch`, `reviews_list`, and `reviews_put`.

---

## Do Soon — Daily Loop & Phone Deploy

### Collections (`apps/web`)

- [ ] **Smart collections & folder view:** A collection works like a smart folder/playlist — it can hold direct items (`folder: 'Collections'` or `parentId`) AND/OR saved filter rules (`tags`, `folder`, `priority`, `flagged`, `owner`, `due` window) so tasks appear automatically without moving them out of `Today`/`Next`/`Waiting`.
- [ ] **Collection detail & progress:** Support collection detail cards/pages, creating sub-items directly under a collection, and progress counts (`done / total` items).
- [ ] **Re-parenting (1-level max):** Allow assigning or changing `parentId` from `AddTaskSheet` (edit mode) to move tasks into or out of a collection, enforcing 1 level of nesting (only root tasks can have sub-items).

### PWA, Ops & Cloud Run

- [ ] **PWA support (`apps/tasks`):** Add `manifest.json`, icons (`180`, `192`, `512`), service worker (`sw.js`), offline shell, and no-zoom viewport settings.
- [ ] **Daily backups & owner-note hook (`apps/api`):** Add scheduled Firestore backup (14 kept) and an owner-note webhook replacing `SUPER_TASK_NOTE_HOOK`.
- [ ] **Cloud Run verification (Step 4):** Confirm `OWNER_EMAIL` and Firebase/auth env vars in Cloud Run, verify unauthenticated requests return `401`, and test per-agent MCP tokens.

---

## Optional — Brief, Checklists & SSR

### Brief & Checklists (`apps/tasks`)

- [ ] **Mount Brief & Checklists:** Wire `DailyBriefHeader` (goal, yesterday verdict, footer `notes` / `positioning` / `stop` / `review`) and interactive `Today` / `This week` / `This month` checklists (`POST /api/checklists/{scope}`).
- [ ] **Historical brief view:** Add date picker wired to `GET /api/brief?on=YYYY-MM-DD` for past checklist ticks.

### Server Components (`apps/tasks`)

- [ ] **SSR initial data:** Fetch initial tasks, brief, reviews, and metrics on the server in `page.tsx`, `reviews/page.tsx`, and `reports/page.tsx` via `server-only` helpers and pass props down.
