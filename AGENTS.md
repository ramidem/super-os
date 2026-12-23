# Super OS Agent Instructions

Nx monorepo (`pnpm`, Node `>= 22.18`) for the unified Super OS backend and web apps.

## Repository layout

- `apps/api` — Single NestJS API serving all routes (`DATABASE_DRIVER=firebase|memory`, stateless MCP at `POST /api/mcp`). Per-app env in `apps/api/.env`.
- `apps/os` — Main Next.js hub app (`/` hub, `/design` showcase, `/settings` preferences). Per-app env in `apps/os/.env.local`.
- `apps/ports` — Separate Next.js URL pinger app (port `3001`). Per-app env in `apps/ports/.env.local`.
- `apps/tasks` — Separate Next.js tasks & reports app (port `3002`). Per-app env in `apps/tasks/.env.local`.
- `packages/contracts` — Shared TypeScript interfaces, DTO contracts, and pure logging/tracing/redaction helpers.
- `packages/ui` — Default source of shared UI components, icons (`lucide-react`), `tokens.css`, `AuthGate`, `QueryProvider`, `apiFetchJson`, `tracedFetch`, and `settingsApi`.
- `scripts/leak-check.ts` — Generic leak scanner run on `pre-commit` and `npm test` (native erasable TS).
- `docs/requirements.md` — Open actionable requirements.

## Standing rules

- **UI default:** Always import shared UI components, icons, and tokens from `@super-os/ui` (`packages/ui`) before building app-local components.
- **Web standards:** Always run the `modern-web-guidance` skill first before writing, updating, or auditing any HTML, CSS, or client-side JS.
- **Component size:** At 150 lines in a `.tsx` file, consider splitting (not required). If a `.tsx` file exceeds 200 lines, start refactoring into sibling components or hooks.
- **Logging & tracing:** Reuse shared levels, redaction, and trace-header helpers from `@super-os/contracts`, `AppLoggerService` in `apps/api`, and `tracedFetch`/`createClientLogger` in `@super-os/ui`. Always redact secrets, auth headers, cookies, tokens, and `sos_*` keys.
- **Auth & MCP:** Keep API and `/api/mcp` guards fail-closed in production. Web apps use owner-email Firebase Auth with a shared `httpOnly` session cookie. Per-agent MCP keys (`sos_*`) are stored hashed in DB and shown once.
- **Frontend data layer:** Keep `.tsx` files UI-only with no raw `fetch` calls. Put typed API modules in `src/lib/api/` using `apiFetchJson` from `@super-os/ui`, and wrap client queries/mutations in React Query hooks (`useQuery`/`useMutation` re-exported from `@super-os/ui`).
- **Icons:** Use `lucide-react` via `@super-os/ui` (`Icons.tsx`). Do not add Flaticon or attribution-required icon packs.
- **No PII or secrets:** Never commit personal emails, real IDs, internal hostnames, or API keys. Use `example.com` placeholders and `.env` (gitignored).
- **Database portability:** Keep DB access behind NestJS repository interfaces in `apps/api/src/database/`. Never hardcode Firestore calls in services/controllers.
- **Commits:** Conventional commits enforced by commitlint + Husky (`pre-commit` leak check, `commit-msg` commitlint, `pre-push` `npm test && pnpm lint`). Commits and pushes require explicit owner approval.
- **No hardcoded ports:** Services in `/ports` (`apps/os`) are DB-backed URLs with names (pinger model).

## Project skills

Read the matching skill file before working in that area:

- [super-os-ui](.agents/skills/super-os-ui/SKILL.md) — Design tokens, `@super-os/ui`, Lucide icons, toast deck, reserved error space, component size.
- [super-os-modern-web](.agents/skills/super-os-modern-web/SKILL.md) — Modern Web Guidance workflow, native overlays, motion, accessibility.
- [super-os-api](.agents/skills/super-os-api/SKILL.md) — NestJS repositories, MCP endpoint, URL pinger rules, Cloud Run considerations.
- [super-os-workflow](.agents/skills/super-os-workflow/SKILL.md) — `pnpm`/Nx commands, testing, leak check, commits, verification.
- [vercel-react-best-practices](.agents/skills/vercel-react-best-practices/SKILL.md) — React & Next.js performance rules (waterfalls, bundles, re-renders, server/client perf).

Installed framework skill packs in `.agents/skills/` (tracked in `skills-lock.json`):

- NestJS: `nestjs`, `nestjs-auth`, `nestjs-data`, `nestjs-feature`, `nestjs-production`, `nestjs-testing`
- Next.js: `next-bundle-optimizer`, `next-dev-loop`, `next-performance`
- Nx: `nx-generate`, `nx-plugins`, `nx-run-tasks`, `nx-workspace`, `link-workspace-packages`

## Common commands

```bash
pnpm install
DATABASE_DRIVER=memory pnpm dev:api   # Local API without Firebase credentials
pnpm dev:os                          # Single web app (/, /design, /ports, /settings)
pnpm build                            # Build all projects via Nx
pnpm typecheck                        # Typecheck all projects via Nx
pnpm lint                             # ESLint 10 (TS + React hooks rules)
pnpm format                           # Prettier write all files
pnpm format:check                     # Prettier check formatting
npm test                              # Leak-check test suite (Node native runner)
```

## Note on builds & typecheck

Run `os:build` before `typecheck` when modifying shared UI or Next.js routes so `.next/types` is generated without racing.
