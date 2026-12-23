# Requirements

## Do Now — Core Usability & Bot Parity

### Goals card (`apps/web`, hub and reports)

One card for all goals. It replaces the per-goal list.

- [ ] **Overall score:** One ring, the same as on `/goals`, over all active goals (start date ≤ today ≤ end date): total done / total planned. Same ratings: On track (85%+), Close (60-84%), Behind (under 60%), Nothing to score yet.
- [ ] **Content:** Ring, rating, one advice message and a "View goals" link to `/goals`. Show the card with no goals too.
- [ ] **One message:** Show the first row below that matches. No blame, always a next step, no AI call.

`{goal}` is the lowest-scoring goal the row applies to (tie: ends soonest). A "finished week" is any week before the current one. Numbers in the rules are starting values to tune.

<!-- prettier-ignore -->
| #   | Scenario             | Rule                                               | Message                                                                         |
| --- | --- | --- | --- |
| 1   | Loading              | Goals not loaded yet                               | (skeleton, no message)                                                          |
| 2   | Load failed          | Request error                                      | Couldn't load your goals. Try again shortly.                                    |
| 3   | No goals             | None exist                                         | No goals yet. Pick one result for the next 12 weeks and give it a #tag.         |
| 4   | All ended            | No active or upcoming goal                         | Your goals have ended. See how they went, then set the next one.                |
| 5   | Not started          | Only upcoming goals                                | {goal} starts {date}. Add its first tasks with due dates now.                   |
| 6   | All dropped          | Nothing planned, some dropped                      | Everything planned was dropped. Still the right goal? Add one task you will do. |
| 7   | Nothing to score     | Nothing planned or dropped                         | Nothing to score yet. Tag a task #{tag} and give it a due date.                 |
| 8   | Just ended           | A goal ended in the last 7 days                    | {goal} ended at {percent}%. Note what worked, then renew it or let it go.       |
| 9   | Last week, on track  | 7 days or less left, 85%+                          | Last week of {goal} and you're on track. Finish what's left.                    |
| 10  | Last week, short     | 7 days or less left, under 85%                     | Last week of {goal}. Pick the task that matters most and do it.                 |
| 11  | First week, no start | All goals in week 1, 0 done                        | First week. Do one small task today to get moving.                              |
| 12  | First week, moving   | All goals in week 1, 1+ done                       | Good start: {done} done. Keep the next step small and dated.                    |
| 13  | Stalled              | Last 2 finished weeks planned work, 0 done         | No progress on {goal} for 2 weeks. Do one 15-minute step, or rethink it.        |
| 14  | Nothing planned      | This week has 0 planned, earlier weeks had some    | Nothing planned for {goal} this week. Add one task with a due date.             |
| 15  | Too many goals       | More than 3 active                                 | {count} goals split your time. Keep 3 or fewer active.                          |
| 16  | Overloaded           | Last finished week: 10+ planned, under 60%         | {planned} tasks in a week is a lot. Choose 3 that move {goal}.                  |
| 17  | All behind           | 2+ goals, all under 60%                            | All goals are behind. Pause one and focus on the rest.                          |
| 18  | One lagging          | Overall 60%+, a goal under 60%                     | Doing well overall, but {goal} is behind. Give it your first task tomorrow.     |
| 19  | Slipping             | Last finished week 15+ points below the one before | Down from {before}% to {last}%. Plan less this week and finish it.              |
| 20  | Recovering           | Up 15+ points, still under 85%                     | Up from {before}% to {last}%. Repeat what worked.                               |
| 21  | Tasks moving         | 30%+ of planned was migrated (last 2 weeks)        | Tasks keep moving. Split the oldest into a step you can do today.               |
| 22  | Dropping a lot       | More dropped than done (last 2 weeks)              | More dropped than done. Plan only what you mean to do.                          |
| 23  | Undated tasks        | Open goal tasks without a due date                 | {count} goal tasks have no due date, so they don't count yet. Date them.        |
| 24  | Streak               | Last 3+ finished weeks 85%+                        | {count} weeks on target. Keep this pace, no need to add more.                   |
| 25  | Perfect              | 100%                                               | All planned work done. If it felt easy, aim a bit higher next week.             |
| 26  | On track             | 85-99%                                             | On track. 85% is the target, so no need to chase every task.                    |
| 27  | Close                | 60-84%                                             | Close. Finish one open task before adding new ones.                             |
| 28  | Behind               | Under 60%                                          | Behind. Cut this week to 1-3 tasks and start with the smallest.                 |

Needed for the rules:

- [ ] **Undated count (`apps/api`):** Row 23 needs the number of open goal tasks without a due date in each goal report.

Open questions (scoring today, `goal-score.ts`):

- [ ] **Early-week dip:** Tasks due later this week already count as not done. Proposed: count only those due by today.
- [ ] **Repeat counting:** An overdue task counts again each week, so totals are not task counts. Proposed: show the percent only on this card.

---

## Attachments (budget risk)

Today the API stores only a name, type, size and link. There is no file upload, size limit or web UI. Build the limits before any upload, since storage and downloads cost money. Sizes below are proposed.

- [ ] **Limits (`apps/api`):** 5 MB per file, 5 files per task, 500 MB per user. Measure size on the server, never trust the sent `size`.
- [ ] **Allowed input:** Images and PDF only. Reject `data:` links and links outside our own storage.
- [ ] **Ownership:** Only attach to the user's own task.
- [ ] **Cleanup:** Deleting an attachment or its task also deletes the file.
- [ ] **Downloads:** Private files, short-lived links, long browser cache.
- [ ] **Cost guard:** Cloud budget alert and a switch that turns uploads off.
- [ ] **MCP, last:** Add `attachments_list`, `attachments_create` and `attachments_delete` once the limits are in.

---

## Do Soon — Daily Loop & Phone Deploy

### Collections (`apps/web`)

- [ ] **Collection detail & progress:** Support collection detail cards/pages, creating sub-items directly under a collection, and progress counts (`done / total` items).
- [ ] **Re-parenting (1-level max):** Allow assigning or changing `parentId` from `AddTaskSheet` (edit mode) to move tasks into or out of a collection, enforcing 1 level of nesting (only root tasks can have sub-items).

### PWA, Ops & Cloud Run

- [ ] **PWA offline (`apps/web`):** Add service worker (`sw.js`), offline shell, and no-zoom viewport settings.
- [ ] **Daily backups & owner-note hook (`apps/api`):** Add scheduled Firestore backup (14 kept) and an owner-note webhook replacing `SUPER_TASK_NOTE_HOOK`.
- [ ] **Cloud Run verification (Step 4):** Confirm `OWNER_EMAIL` and Firebase/auth env vars in Cloud Run, verify unauthenticated requests return `401`, and test per-agent MCP tokens.

---

## Optional — Brief, Checklists & SSR

### Brief & Checklists (`apps/web`)

- [ ] **Mount Brief & Checklists:** Wire `DailyBriefHeader` (goal, yesterday verdict, footer `notes` / `positioning` / `stop` / `review`) and interactive `Today` / `This week` / `This month` checklists (`POST /api/checklists/{scope}`).
- [ ] **Historical brief view:** Add date picker wired to `GET /api/brief?on=YYYY-MM-DD` for past checklist ticks.

### Server Components (`apps/web`)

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
