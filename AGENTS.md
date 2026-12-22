# Super OS Agent Instructions

Nx monorepo (`pnpm`, Node `>= 22.18`) for the unified Super OS backend and web apps.

## Repository layout

- `apps/api` — Single NestJS API serving all routes (`DATABASE_DRIVER=firebase|memory`, stateless MCP at `POST /api/mcp`).
- `apps/os` — Main Next.js app (future separate apps allowed) (`/` hub, `/design` showcase, `/ports` URL pinger, `/settings` preferences).
- `packages/contracts` — Shared TypeScript interfaces and DTO contracts.
- `packages/ui` — Default source of shared UI components, icons (`lucide-react`), and `tokens.css`.
- `scripts/leak-check.ts` — Generic leak scanner run on `pre-commit` and `npm test` (native erasable TS).
- `docs/requirements.md` — Open actionable requirements.

## Standing rules

- **UI default:** Always import shared UI components, icons, and tokens from `@super-os/ui` (`packages/ui`) before building app-local components.
- **Web standards:** Always run the `modern-web-guidance` skill first before writing, updating, or auditing any HTML, CSS, or client-side JS.
- **Component size:** Keep React component files around ~150–300 lines max; split subcomponents into sibling files before they sprawl.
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
