# Requirements

## Logging & Tracing

- [x] **Step 1 — Request context & trace propagation:** Add `apps/api/src/logging/request-context.ts` using `AsyncLocalStorage` (`requestId`, `traceId`, `spanId`, `method`, `path`). Parse W3C `traceparent`, `x-cloud-trace-context`, or `x-request-id` (fallback UUID) and echo `x-request-id` on responses.
- [x] **Step 2 — Structured logger with redaction:** Add `AppLoggerService` implementing NestJS `LoggerService` with `LOG_LEVEL` config (`debug` dev, `info` prod), single-line JSON in prod (`severity`, `timestamp`, `traceId`, `requestId`, Cloud Logging trace field), pretty output in dev, and recursive redaction of auth headers, cookies, tokens, and `sos_*` keys.
- [x] **Step 3 — Request access logging & exception filter:** Add `RequestTracingMiddleware` (one canonical log line per request with `statusCode` and `durationMs`; `/api/health` 200 at `debug`) and `AllExceptionsFilter` (4xx `WARNING`, 5xx `ERROR` with stack, clean JSON error returning `requestId` without leaking stacks in prod).
- [x] **Step 4 — Wire into API & add unit tests:** Hook `AppLoggerService` in `main.ts` (replace `console.log`), register middleware + `APP_FILTER` in `app.module.ts`, add `LOG_LEVEL` to `env.ts`, and cover redaction, trace header parsing, context propagation, and health-check filtering with Jest tests.
- [x] **Step 5 — OpenTelemetry upgrade (later):** Add `@opentelemetry/sdk-node` + auto-instrumentation exporting to Cloud Trace if multi-service/outbound spans are needed.

## API & MCP (Auth & Cloud Run)

- [x] **Step 1 — Fail-closed API & MCP guards:** Reject unauthenticated `/api/mcp` requests in non-local/production mode (no fail-open when token is unset), and add an owner-auth guard on `/api/settings`, `/api/tasks`, and `/api/ports` that verifies a Google/Firebase ID token (`email_verified === true` and `email === OWNER_EMAIL`).
- [x] **Step 2 — Google Sign-In on public web apps (`os`, `ports`, `tasks`):** Add Google Sign-In (Firebase Auth) restricted to the owner email; send `Authorization: Bearer <id-token>` on API calls (no shared secret across frontend apps).
- [x] **Step 3 — Per-agent MCP keys in `os` Settings (DB-backed):** Add an **API Keys** section in `os` Settings (gated by Step 1 & 2) to generate, label, scope, and revoke per-agent tokens (`sos_...`). Show the raw token once on creation, store only its SHA-256 hash + prefix/scopes/audit metadata in Firestore, and validate `/api/mcp` against active hashed keys (with `lastUsedAt` and audit logging).
- [ ] **Step 4 — Cloud Run verification:** Confirm `OWNER_EMAIL` and Firebase/auth env vars are set in Cloud Run, verify unauthenticated requests return `401`, and test connecting OpenBot/Cursor/n8n with separate per-agent tokens.

## Frontend Architecture

- [ ] **Move API calls out of `.tsx` files:** Keep `.tsx` components UI-only by extracting `fetch` calls into typed `.ts` modules split by server vs. client:
  - [x] **`src/lib/api/` (typed `.ts` service modules):** Shared `apiFetchJson` helper in `@super-os/ui` (auth headers, tracing, error handling) plus shared `settingsApi.ts` and domain modules (`apps/os/src/lib/api/mcpKeys.ts`, `apps/ports/src/lib/api/ports.ts`, `apps/tasks/src/lib/api/tasks.ts`).
  - [ ] **Server Components + `server-only`:** Fetch initial data on the server in `page.tsx` via `server-only` helpers and pass props down.
  - [x] **Hooks or Server Actions (`actions.ts`):** Wrapped client queries/mutations in React Query hooks (`useMcpKeys`, `usePortsMonitor`, `useTasks`, `useMetrics`) so `.tsx` only calls named handlers.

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

## Docker

- [x] **Step 1 — Clean up Tailscale test routes:** Turn off `--https=3001`, `--https=3002`, `--https=3010`, and `--https=4010` (existing routes untouched), stop local `super-os` dev processes (leaving Super Review on `:3000` untouched), and reset `NEXT_PUBLIC_API_URL` in `.env.local` to `http://localhost:4000/api`.
- [x] **Step 2 — Prep repo for containers:** Add `.dockerignore` (exclude `node_modules`, `.next`, `dist`, `.git`, `.nx`, `.env*`) and enable `output: 'standalone'` in `apps/{os,ports,tasks}/next.config.*`.
- [x] **Step 3 — Dockerfiles (Cloud Run compatible):** Add multi-stage Node 22 Alpine `apps/api/Dockerfile` (builds `contracts` + `api`, non-root, listens on `PORT`) and shared parameterized `Dockerfile.web` (`ARG APP=os|ports|tasks`, `NEXT_PUBLIC_*` build args, runs standalone `server.js` as non-root).
- [x] **Step 4 — `docker-compose.yml`:** Run `api` (`4000:4000`, `env_file`, `/api/health` healthcheck), `os` (`3010:3000`), `ports` (`3001:3000`), and `tasks` (`3002:3000`) with `depends_on: service_healthy` and `restart: unless-stopped`.
- [x] **Step 5 — Verify & commit:** Run `docker compose build && docker compose up -d`, verify `/api/health` (`200`), `/api/tasks` (`401`), and `os`/`ports`/`tasks` (`200`), then commit container files only (all `.env*` stay gitignored).
