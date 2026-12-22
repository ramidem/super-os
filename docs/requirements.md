# Requirements

## API & MCP (Auth & Cloud Run)

- [x] **Step 1 — Fail-closed API & MCP guards:** Reject unauthenticated `/api/mcp` requests in non-local/production mode (no fail-open when token is unset), and add an owner-auth guard on `/api/settings`, `/api/tasks`, and `/api/ports` that verifies a Google/Firebase ID token (`email_verified === true` and `email === OWNER_EMAIL`).
- [x] **Step 2 — Google Sign-In on public web apps (`os`, `ports`, `tasks`):** Add Google Sign-In (Firebase Auth) restricted to the owner email; send `Authorization: Bearer <id-token>` on API calls (no shared secret across frontend apps).
- [ ] **Step 3 — Per-agent MCP keys in `os` Settings (DB-backed):** Add an **API Keys** section in `os` Settings (gated by Step 1 & 2) to generate, label, scope, and revoke per-agent tokens (`sos_...`). Show the raw token once on creation, store only its SHA-256 hash + prefix/scopes/audit metadata in Firestore, and validate `/api/mcp` against active hashed keys (with `lastUsedAt` and audit logging).
- [ ] **Step 4 — Cloud Run verification:** Confirm `OWNER_EMAIL` and Firebase/auth env vars are set in Cloud Run, verify unauthenticated requests return `401`, and test connecting OpenBot/Cursor/n8n with separate per-agent tokens.

## Frontend Architecture

- [ ] **Move API calls out of `.tsx` files:** Extract raw `fetch` / API calls from React components into dedicated API/service modules (using Next.js server/client boundaries cleanly).
