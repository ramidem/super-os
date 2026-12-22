# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
WORKDIR /app
ENV NX_DAEMON=false
RUN npm install -g pnpm@12.16.1

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml nx.json ./
COPY packages/contracts/package.json packages/contracts/
COPY packages/ui/package.json packages/ui/
COPY apps/api/package.json apps/api/
COPY apps/os/package.json apps/os/
COPY apps/ports/package.json apps/ports/
COPY apps/tasks/package.json apps/tasks/
RUN pnpm install --frozen-lockfile

FROM deps AS builder
COPY tsconfig.base.json ./
COPY packages/contracts packages/contracts
COPY apps/api apps/api
RUN pnpm exec nx run contracts:build && pnpm exec nx run api:build

FROM base AS prod-deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/contracts/package.json packages/contracts/
COPY apps/api/package.json apps/api/
RUN pnpm install --prod --frozen-lockfile --filter @super-os/api...

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 appuser

COPY --from=prod-deps --chown=appuser:nodejs /app/node_modules ./node_modules
COPY --from=prod-deps --chown=appuser:nodejs /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder --chown=appuser:nodejs /app/packages/contracts/package.json ./packages/contracts/
COPY --from=builder --chown=appuser:nodejs /app/packages/contracts/dist ./packages/contracts/dist
COPY --from=builder --chown=appuser:nodejs /app/apps/api/package.json ./apps/api/
COPY --from=builder --chown=appuser:nodejs /app/apps/api/dist ./apps/api/dist

USER appuser
WORKDIR /app/apps/api
EXPOSE 4000

CMD ["node", "dist/main.js"]
