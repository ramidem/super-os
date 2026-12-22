# Requirements

## Logging & Tracing

- [x] **Step 1 — Request context & trace propagation:** Add `apps/api/src/logging/request-context.ts` using `AsyncLocalStorage` (`requestId`, `traceId`, `spanId`, `method`, `path`). Parse W3C `traceparent`, `x-cloud-trace-context`, or `x-request-id` (fallback UUID) and echo `x-request-id` on responses.
- [ ] **Step 2 — Structured logger with redaction:** Add `AppLoggerService` implementing NestJS `LoggerService` with `LOG_LEVEL` config (`debug` dev, `info` prod), single-line JSON in prod (`severity`, `timestamp`, `traceId`, `requestId`, Cloud Logging trace field), pretty output in dev, and recursive redaction of auth headers, cookies, tokens, and `sos_*` keys.
- [ ] **Step 3 — Request access logging & exception filter:** Add `RequestTracingMiddleware` (one canonical log line per request with `statusCode` and `durationMs`; `/api/health` 200 at `debug`) and `AllExceptionsFilter` (4xx `WARNING`, 5xx `ERROR` with stack, clean JSON error returning `requestId` without leaking stacks in prod).
- [ ] **Step 4 — Wire into API & add unit tests:** Hook `AppLoggerService` in `main.ts` (replace `console.log`), register middleware + `APP_FILTER` in `app.module.ts`, add `LOG_LEVEL` to `env.ts`, and cover redaction, trace header parsing, context propagation, and health-check filtering with Jest tests.
- [ ] **Step 5 — OpenTelemetry upgrade (later):** Add `@opentelemetry/sdk-node` + auto-instrumentation exporting to Cloud Trace if multi-service/outbound spans are needed.

## API & MCP (Auth & Cloud Run)

- [x] **Step 1 — Fail-closed API & MCP guards:** Reject unauthenticated `/api/mcp` requests in non-local/production mode (no fail-open when token is unset), and add an owner-auth guard on `/api/settings`, `/api/tasks`, and `/api/ports` that verifies a Google/Firebase ID token (`email_verified === true` and `email === OWNER_EMAIL`).
- [x] **Step 2 — Google Sign-In on public web apps (`os`, `ports`, `tasks`):** Add Google Sign-In (Firebase Auth) restricted to the owner email; send `Authorization: Bearer <id-token>` on API calls (no shared secret across frontend apps).
- [x] **Step 3 — Per-agent MCP keys in `os` Settings (DB-backed):** Add an **API Keys** section in `os` Settings (gated by Step 1 & 2) to generate, label, scope, and revoke per-agent tokens (`sos_...`). Show the raw token once on creation, store only its SHA-256 hash + prefix/scopes/audit metadata in Firestore, and validate `/api/mcp` against active hashed keys (with `lastUsedAt` and audit logging).
- [ ] **Step 4 — Cloud Run verification:** Confirm `OWNER_EMAIL` and Firebase/auth env vars are set in Cloud Run, verify unauthenticated requests return `401`, and test connecting OpenBot/Cursor/n8n with separate per-agent tokens.

## Frontend Architecture

- [ ] **Move API calls out of `.tsx` files:** Keep `.tsx` components UI-only by extracting `fetch` calls into typed `.ts` modules split by server vs. client:
  - [ ] **`src/lib/api/` (typed `.ts` service modules):** Shared `apiFetch` helper (base URL, `getAuthHeaders()`, error handling) plus domain modules (`tasks.ts`, `ports.ts`, `settings.ts`).
  - [ ] **Server Components + `server-only`:** Fetch initial data on the server in `page.tsx` via `server-only` helpers and pass props down.
  - [ ] **Hooks or Server Actions (`actions.ts`):** Wrap client mutations/state in custom hooks (`useTasks.ts`) or `'use server'` action files so `.tsx` only calls named handlers.
