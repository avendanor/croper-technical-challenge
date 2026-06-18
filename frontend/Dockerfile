# Development Dockerfile for the Angular frontend (ng serve + hot reload).
FROM node:22-alpine

# pnpm via corepack (consistent with the backend).
RUN corepack enable && corepack prepare pnpm@9 --activate

WORKDIR /usr/src/app

COPY package.json pnpm-lock.yaml* ./
RUN pnpm install

COPY . .

EXPOSE 4200

# --host 0.0.0.0 to expose outside the container.
# --poll because file-watching over the Docker bind-mount (macOS) is unreliable.
# (pnpm forwards args after the script name directly — no `--` separator needed.)
CMD ["pnpm", "run", "start", "--host", "0.0.0.0", "--poll", "2000"]
