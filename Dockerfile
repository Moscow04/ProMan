FROM node:20-alpine AS builder
RUN npm install -g pnpm@9.15.0
WORKDIR /app
COPY pnpm-workspace.yaml package.json turbo.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/db/package.json packages/db/
COPY packages/policy/package.json packages/policy/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN pnpm install
COPY . .
RUN pnpm db:generate
RUN pnpm build

FROM node:20-alpine AS api
RUN npm install -g pnpm@9.15.0
WORKDIR /app
COPY --from=builder /app .
EXPOSE 4000
CMD ["node", "apps/api/dist/main.js"]

FROM node:20-alpine AS web
RUN npm install -g pnpm@9.15.0
WORKDIR /app
COPY --from=builder /app/apps/web/.next/standalone /app/
COPY --from=builder /app/apps/web/public /app/apps/web/public/
COPY --from=builder /app/apps/web/.next/static /app/apps/web/.next/static
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
