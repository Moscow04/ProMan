# TekTariq PM

Enterprise project management platform by TekTariq IT Solutions Limited.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** NestJS, TypeScript, Prisma ORM
- **Database:** PostgreSQL 16
- **Cache/Queue:** Redis 7 + BullMQ
- **Auth:** JWT (Passport) + NextAuth.js
- **Policy:** CASL (RBAC + ABAC)
- **Infra:** Docker, Azure

## Quick Start

```bash
# Install dependencies
pnpm install

# Generate Prisma client
pnpm db:generate

# Push schema to database
pnpm db:push

# Seed with test data
pnpm db:seed

# Start dev servers
pnpm dev
```

## Deployment

See [DEPLOY.md](DEPLOY.md) for Azure VM and App Service deployment instructions.
