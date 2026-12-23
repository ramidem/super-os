# Requirements

## Do Now — Core Usability & Bot Parity

### Goal scoring (`apps/api`, `goal-score.ts`)

- [ ] **Repeat counting:** An overdue task counts again each week, so totals are not task counts. Proposed: show only the percent on the goals card.

### 7-day flow message (`apps/web`, reports)

- [ ] **One message:** Under the "7-day flow" chart title, show the first row below that matches. No blame, always a next step, no AI call.

"Pile" is tasks created minus tasks done or dropped over the last 7 days, and `{net}` is that number without its sign. Numbers in the rules are starting values to tune.

<!-- prettier-ignore -->
| #   | Scenario         | Rule                                       | Message                                                     |
| --- | --- | --- | --- |
| 1   | Loading          | Tasks not loaded                           | (skeleton, no message)                                      |
| 2   | Quiet week       | Nothing created, done or dropped           | Quiet week. Pick one task and finish it today.              |
| 3   | Nothing finished | 0 done, pile grew                          | {created} added, none finished. Start with the smallest.    |
| 4   | Pile jumped      | Pile grew by 10+                           | {net} more added than cleared. Park or drop some.           |
| 5   | Bulk add         | Pile grew, 10+ created, 60%+ in one day    | Big capture on {day}. Sort it before adding more.           |
| 6   | Pile growing     | Pile grew                                  | Adding faster than clearing. Finish one before adding one.  |
| 7   | One-day burst    | Pile unchanged, 5+ done, 80%+ in one day   | Most got done on {day}. Try a few each day.                 |
| 8   | Even             | Pile unchanged                             | Even week. Finish one extra to shrink the pile.             |
| 9   | Pile shrinking   | Pile shrank                                | {net} fewer open. Keep this pace.                           |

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
