---
name: super-os-workflow
description: Tooling, verification, leak-check, and git commit conventions for super-os. Use before running builds, tests, or preparing commits.
---

# Super OS Workflow

## Runtime & package manager

- Node `>= 22.18` (runs erasable `.ts` natively without `tsx` or a build step).
- Package manager: `pnpm` (`pnpm-lock.yaml`).
- Monorepo runner: Nx (`nx.json`).

## Leak check & privacy

- `scripts/leak-check.ts` is generic (no personal allowlists).
- Blocks non-noreply emails, 40+ char IDs, `.ts.net`/`.local` hostnames, API key prefixes, and dotted-quad IP URLs.
- Use `example.com` placeholders in code, tests, docs, and showcases.
- `.env` stays local and gitignored; keep `.env.example` generic.

## Git hooks & CI

- `.husky/pre-commit`: runs `scripts/leak-check.ts`.
- `.husky/commit-msg`: runs `commitlint` (conventional commits).
- `.husky/pre-push`: runs `npm test` (21 leak-check tests).
- Never commit or push without explicit owner approval.

## Verification order

```bash
npx nx run ui:build
npx nx run ui:typecheck
npx nx run web:build
npx nx run web:typecheck
npm test
```

Run app builds before `typecheck` when shared packages or routes changed so Next.js generates `.next/types` cleanly without race conditions.
