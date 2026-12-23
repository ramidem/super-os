# Requirements

## Do Now — Core Usability & Bot Parity

### Task Details, Edit, Notes & Skipped (`apps/tasks`)
- [x] **Task Details disclosure (`GtdTaskRow.tsx`):** Add collapsible `Details` showing `note` (single field replacing `details`/`why`/context), clickable `source` link/origin, `createdAt`, red overdue highlight, and `moved >= 3` warning.
- [x] **Task edit sheet (`AddTaskSheet.tsx` + `TasksBoard.tsx`):** Add edit trigger on `GtdTaskRow` opening a sheet to update `title`, `entryType`, `folder`, `priority`, `due`, `startDate`, `owner`, `tags`, `flagged`, `alarms`, `recurrenceRule`, and `note` via `PATCH /api/tasks/:id`.
- [ ] **Task notes & instruction thread (`GtdTaskRow.tsx` + `lib/api/tasks.ts`):** Add `Note` input (`POST /api/tasks/:id/note`), `waiting` / `replied` badge, and inline `↳ reply` list inside `Details`.
- [ ] **Skipped tasks (`TasksBoard.tsx` + `gtdFilters.ts`):** Add `Skip` action (`POST /api/tasks/:id/skip`) on open tasks and a `Skipped` group/filter (`skipped === today`) with `Reopen`.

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

### Reports & Task Tracking (`apps/web/src/components/reports/ReportsView.tsx`, Hub `/`)
- [x] **Stuck tasks & migration health:** Fetch tasks in `ReportsView`, show stuck alert (`moved >= 3`), total moved, overdue open, on-time rate, and `Done`/`Migrated`/`Dropped` ratio.
- [x] **Group 1 — Schema & API (`packages/contracts`, `apps/api`):** Add `completedAt` timestamp on `done` transitions (preserved across later edits) so completion trends and cycle time stay accurate.
- [x] **Group 2 — Task Health & Bottleneck Charts (`ReportsView` + `@super-os/ui`):**
  - `ActivityRings` hero (done rate, on-time rate, today's progress).
  - `DonutChart` pair: task outcomes (`Done`/`Migrated`/`Dropped` + intentional drop rate) and open tasks by GTD folder (`Inbox`, `Today`, `Next`, `Waiting`, `Collections`, `Someday`).
  - `BarChart`: 7-day net flow (created vs. completed) + median cycle time by priority (`P0/P1` vs. `P2–P4`).
- [x] **Group 3 — Actionable Triage & Stalled Alerts (`ReportsView`):** List clickable/triageable overdue open tasks, `moved >= 3` stuck tasks, stale `Waiting` items (> 7 days), and stalled `Collections` (0 open sub-items).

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
