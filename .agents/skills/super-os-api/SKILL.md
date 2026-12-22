---
name: super-os-api
description: Architecture rules for apps/api (NestJS), the swappable repository pattern, stateless MCP endpoint, and Super Ports URL pinger. Use when editing backend code, contracts, or apps/ports.
---

# Super OS API & Services

## NestJS Repository Pattern

- `apps/api` is the single NestJS API for all Super OS apps.
- Domain interfaces and DTOs live in `packages/contracts`.
- Controllers and services inject abstract repository tokens — never import Firestore directly outside `apps/api/src/database/`.
- Supported drivers via `DATABASE_DRIVER`:
  - `firebase` — Firestore (default; requires `.env` credentials).
  - `memory` — Zero-credential local development (`DATABASE_DRIVER=memory pnpm dev:api`).
- Keep Spark free-tier limits in mind (50k reads, 20k writes, 20k deletes/day). Avoid tight polling loops writing every check unconditionally.

## Stateless MCP (`POST /api/mcp`)

- Exposes stateless MCP tools (`health_check`, `ports_*`, `tasks_*`).
- `GET /api/mcp` returns `405`.
- Before public/Cloud Run deployment, gate `POST /api/mcp` with Bearer token auth (env) or Cloud Run IAM rather than browser cookies.

## Super Ports (`apps/ports`)

- DB-backed **URL pinger**, never hardcoded ports. Users add a service name and URL.
- Ping behavior: `HEAD` (fallback to `GET` on `405`), timeout, follow redirects, capture status code, latency ms, and timestamp.
- Open hardening items are tracked in `docs/requirements.md` (write-on-state-change, configurable interval, expected status, SSRF blocks including cloud metadata IP, private-target worker).
