# Super OS

Nx monorepo housing the unified Super OS backend and web apps.

## Architecture

- **`apps/api`** — Single NestJS API serving all Super OS apps.
  - Uses the **Repository Pattern** (`packages/contracts` + abstract repository ports + dynamic `DatabaseModule`) so the backing database can be swapped without touching services or controllers.
  - Default driver: **Firebase Firestore** (`DATABASE_DRIVER=firebase`), with an in-memory adapter (`DATABASE_DRIVER=memory`) for zero-credential local development.
- **`apps/design`** — First Next.js web app showcasing the unified Apple-inspired Super OS design system synthesized from:
  - **Super Finance** (Apple Fitness aesthetic: true-black dark mode, Activity rings, tabular numerals, `18px` grouped cards, Move/Exercise/Stand palette).
  - **Super Task** (Apple Notes aesthetic: amber/yellow accent, incoming chat bubble with tail, collapsible folder lists, circular task checks, left-bordered instruction blocks, pill composer).
- **`packages/contracts`** — Shared TypeScript domain interfaces and DTO contracts.
- **`packages/ui`** — Shared design tokens (`tokens.css`) and React components used across web apps.

## Quick start

```bash
pnpm install
cp .env.example .env

# Run design system showcase (http://localhost:3000)
pnpm dev:design

# Run NestJS API (http://localhost:4000/api/health)
pnpm dev:api
```

## Swapping the database later

1. Implement a new adapter class extending or implementing the module's abstract repository (e.g. `PostgresTaskRepository implements TaskRepository`).
2. Register it in `apps/api/src/database/database.module.ts` under a new `DATABASE_DRIVER` value (e.g. `postgres`).
3. Controllers and services remain unchanged because they inject the abstract repository port token.

## Scripts

- `pnpm build` — Build all projects via Nx
- `pnpm typecheck` — Typecheck all projects via Nx
- `pnpm dev:api` — Start NestJS API
- `pnpm dev:design` — Start Next.js design showcase
- `pnpm graph` — Open Nx dependency graph
