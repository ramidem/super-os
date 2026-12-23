# Requirements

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

## Goal Scoring (12 Week Year)

The method comes first, then the app follows. Week score: tasks done ÷ tasks planned, 85% or more is on track. **Silent** means the pages checked give no rule. Only **Decided** rows are agreed.

<!-- prettier-ignore -->
| # | Question | 12 Week Year | Our rule | Why | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Does a goal task need a due date? | Each task is due in a set week [G] | Required when the task is part of a goal | No date means a late task never counts as a miss | Decided |
| 2 | Made this week, due later: which week counts? | The week it is due [G] | Score it in its due week, not the week it was made | A plan is about when work is due, not when you wrote it down | Proposed |
| 3 | Late, but still matters? | Goes into the next week's plan [F]. Some guides say start fresh [T] | Counts as planned again each week until done | Work that matters stays visible until it is finished | Proposed |
| 4 | Late, and no longer matters? | Left out of the plan [F] | Drop it. Weeks already ended keep their miss | No credit or blame for dead work, but history is not rewritten | Proposed |
| 5 | Done early? | Silent | Count it in its due week, so it cannot hide this week's miss | Extra done tasks would raise a bad week's score | Proposed |
| 6 | Half done? | Done or not done, no half marks [B] | Not done. Split big tasks | Half marks make the score a guess | Proposed |
| 7 | A daily habit done 4 of 5 times? | Silent | Each day is its own task: 4 of 5 | Each day is a separate promise | Open |
| 8 | Added mid-week, due this week? | Silent | Counts this week | Otherwise new urgent work is invisible | Proposed |
| 9 | Can I move a due date to avoid a miss? | Silent | Moving before the week starts is planning. After that, the miss stays | Moving dates late would turn every miss into a clean week | Open |
| 10 | Sick or on vacation? | Silent. One guide says re-plan the remaining weeks [B] | Re-date before the week starts | Planned time off is not a failure | Open |
| 11 | A week with nothing planned? | Silent | Not scored: neither 0% nor 100% | Nothing was promised, so there is nothing to judge | Proposed |
| 12 | 100% with tasks in only 1 of 12 weeks? | Silent | Show "1 of 12 weeks planned" beside the score | A high score alone can hide empty weeks | Decided |
| 13 | Is the goal score all tasks or the average of the weeks? | Silent | Total done ÷ total planned | Every task weighs the same, so a small week cannot swing it | Open |
| 14 | One task late 5 weeks: 5 misses? | Silent for the goal score | Yes by rows 3 and 13, so one task can sink a score | Delay has a cost, though one old task can dominate | Open |
| 15 | Do weeks run Monday to Sunday? | Silent | 7-day blocks from the goal's start date | The method counts weeks of the cycle, not calendar weeks | Open |
| 16 | One task in two goals? | Silent | Counts in both | It moves both goals forward | Open |
| 17 | Can easy tasks inflate the score? | It measures actions, not results [B] | Show the goal's result beside the score | Doing many small things is not the same as progress | Open |
| 18 | 85% or higher, goal still not reached? | Possible: the score is not the result [B] | Review the tasks at week 13 | Good execution of the wrong tasks needs new tasks | Proposed |

Sources, none of them the full book: [F] [Field Guide, ch. 9](https://www.oreilly.com/library/view/the-12-week/9781119475248/c09.xhtml), seen only as a search summary. [G] [Griply guide](https://griply.app/guides/productivity/12-week-year). [B] third-party guides and summaries, such as [Goals and Progress](https://goalsandprogress.com/12-week-year-planning-method/). [T] [template site](https://content.terabox.com/hub/free-12-week-year%2Dtemplates-to-hit%2Dyour-goals-in-90-days). No Reddit threads turned up.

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
