# Requirements

## Do Now — Core Usability & Bot Parity

### Task Details, Edit & Notes (`apps/tasks`)

- [x] **Task Details disclosure (`GtdTaskRow.tsx`):** Add collapsible `Details` showing `note` (single field replacing `details`/`why`/context), clickable `source` link/origin, `createdAt`, red overdue highlight, and `moved >= 3` warning.
- [x] **Task edit sheet (`AddTaskSheet.tsx` + `TasksBoard.tsx`):** Add edit trigger on `GtdTaskRow` opening a sheet to update `title`, `entryType`, `folder`, `priority`, `due`, `startDate`, `owner`, `tags`, `flagged`, `alarms`, `recurrenceRule`, and `note` via `PATCH /api/tasks/:id`.
- [x] **Task notes & instruction thread (`GtdTaskRow.tsx` + `TaskNotesThread.tsx`):** Add child `note` input (`POST /api/entries` with `parentId`), `↳` count badge, and inline `↳` reply list inside `Details`.

### Undo for Task Actions (`@super-os/ui`, `apps/web`)

- [x] **Card buttons:** Calendar opens a date picker and schedules the chosen date. Migrate asks "Migrate this task?" first. Drop acts at once.
- [x] **Undo toast:** Drop, migrate and schedule show a toast with `Undo` for 8s. A failed action shows an error and no `Undo`.
- [x] **Exact restore (`PATCH /api/entries/:id`):** Drop restores `status`, `dropped`, `completedAt`; migrate restores `folder`, `moved`, `migratedFrom`; schedule restores `folder`, `due`. Other fields stay as they are.
- [ ] **Done undo:** `Done` shows the same `Undo` toast, restoring `status` and `completedAt`.
- [ ] **Reports triage (`TaskTriageSection.tsx`):** `Done`, `Drop` and `Today` show the same `Undo` toast.
- [ ] **Keyboard shortcut (`TasksBoard.tsx`):** `Cmd+Z` / `Ctrl+Z`, outside inputs, runs the latest undo.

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

### Goals (`apps/web` and `apps/api`)

A goal is one result to reach by a set time (default 12 weeks), e.g. "Land 2 clients". Reviews stays as its own tab.

- [ ] **Goal:** Title, start date and length in days, weeks or years (default 12 weeks), up to 3 active. Shows progress through it, e.g. "week 3 of 12".
- [ ] **Link tasks:** A task can belong to one goal (optional).
- [ ] **Weekly score:** Goal tasks planned at the start of the week that got done, out of all planned. Target 85%.
- [ ] **Goals tab:** New tab listing each goal with its score.
- [ ] **Scores in weekly review:** The review shows each goal's score.

---

## Optional — Brief, Checklists & SSR

### Brief & Checklists (`apps/tasks`)

- [ ] **Mount Brief & Checklists:** Wire `DailyBriefHeader` (goal, yesterday verdict, footer `notes` / `positioning` / `stop` / `review`) and interactive `Today` / `This week` / `This month` checklists (`POST /api/checklists/{scope}`).
- [ ] **Historical brief view:** Add date picker wired to `GET /api/brief?on=YYYY-MM-DD` for past checklist ticks.

### Server Components (`apps/tasks`)

- [ ] **SSR initial data:** Fetch initial tasks, brief, reviews, and metrics on the server in `page.tsx`, `reviews/page.tsx`, and `reports/page.tsx` via `server-only` helpers and pass props down.

---

## Native Mobile (`apps/ios` & Future `apps/android`)

### Monorepo Layout & Conventions

- [ ] **iOS peer app (`apps/ios/`):** Native SwiftUI (iOS 17+) app with no `package.json` (ignored by pnpm). Generate `.xcodeproj` via XcodeGen (`project.yml`) or Tuist instead of committing `.pbxproj`. Organize as `Config/` (`.xcconfig` per env), `App/`, `Core/` (networking, auth, keychain, tokens), `Features/` (Tasks, Brief, Ports, Settings), `Tests/`, and `Resources/`.
- [ ] **Android peer app later (`apps/android/`):** Kotlin + Jetpack Compose (Gradle) with no `package.json`, following the same `Core/` + `Features/` layout. Introduce Kotlin Multiplatform (KMP) only if shared logic duplication becomes costly.
- [ ] **Shared contracts & tokens:** Export an OpenAPI spec from `apps/api` to generate TypeScript, Swift (`Codable`), and Kotlin models from one source of truth. Share design tokens (colors, spacing, radii) as JSON later if exact parity is needed; keep UI views native.
- [ ] **Secrets & env isolation:** Keep `GoogleService-Info.plist` (and future `google-services.json`) out of git; store API base URLs and flags in per-env config files.

### iOS Rollout

- [ ] **Prerequisites:** Install full Xcode (`xcode-select -s /Applications/Xcode.app/Contents/Developer`), register the iOS app in Firebase, and add Firebase iOS SDK via Swift Package Manager.
- [ ] **Auth & API smoke test:** Implement Firebase Auth sign-in/out and a thin `APIClient` attaching `Authorization: Bearer <ID token>`; verify `GET /health` and `GET /api/auth/session` against local `apps/api` (Simulator) and Tailscale HTTPS (device).
- [ ] **First vertical slice:** Build Daily Brief header, Tasks list (`Now`/`Week`/etc.), and Add/Edit Task sheet, then expand to Ports and Settings.
