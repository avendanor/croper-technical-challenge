# ──────────────────────────────────────────────────────────────
# Development Dockerfile for the NestJS backend (hot-reload).
# A separate multi-stage production Dockerfile will be added later.
# ──────────────────────────────────────────────────────────────
FROM node:22-alpine

# pnpm via corepack (bundled with Node 22, no extra install)
RUN corepack enable && corepack prepare pnpm@9 --activate

WORKDIR /usr/src/app

# Install deps first to leverage Docker layer caching.
# The `*` keeps the build working even before a lockfile exists.
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install

# Copy the rest of the source (overridden by the bind-mount at runtime).
COPY . .

EXPOSE 3000

# `nest start --watch` recompiles on file change -> hot reload.
CMD ["pnpm", "run", "start:dev"]
