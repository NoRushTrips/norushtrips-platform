# NoRush

_Time well travelled._

Monorepo for the NoRush platform: the public website and the internal admin/CMS/CRM application, built as a modular monolith on Next.js, Supabase and Vercel.

Architecture, product and brand decisions live in [`docs/`](docs/), which is the source of truth. Start with [`docs/00_NORUSH_MASTER_BLUEPRINT.md`](docs/00_NORUSH_MASTER_BLUEPRINT.md) and [`docs/03_NORUSH_DECISION_LOG.md`](docs/03_NORUSH_DECISION_LOG.md).

## Repository layout

```
apps/
  web/            Public website (norushtrips.com), port 3000
  admin/          Internal admin/CMS/CRM (admin.norushtrips.com), port 3001
packages/
  database/       Supabase clients, generated types, repositories
  domain/         Framework-free domain model and invariants
  ui/             Shared design system and components
  auth/           Supabase Auth integration, roles, permissions
  pricing/        Money, rates and costing (decimal only)
  quotations/     Quote / immutable QuoteVersion services
  workflows/      Trigger.dev background jobs
  integrations/   External providers (Resend, later WhatsApp, payments)
  analytics/      Analytics and tracking
docs/             Architecture source of truth
agents/           Non-runtime guidance for coding agents
```

Internal packages ship TypeScript source (no build step), are referenced with `workspace:*` and are compiled by Next.js via `transpilePackages`.

## Prerequisites

- Node.js 24 LTS (see `.nvmrc`)
- pnpm, pinned in `package.json` → `packageManager`. Enable it with Corepack:

```sh
corepack enable pnpm
```

## Local development

```sh
pnpm install
cp apps/web/.env.example apps/web/.env.local
cp apps/admin/.env.example apps/admin/.env.local
pnpm dev            # web on http://localhost:3000, admin on http://localhost:3001
```

Run a single app with `pnpm --filter @norush/web dev` or `pnpm --filter @norush/admin dev`.

## Scripts

| Script              | What it does                                                  |
| ------------------- | ------------------------------------------------------------- |
| `pnpm dev`          | Run both apps in development                                  |
| `pnpm build`        | Production build of both apps                                 |
| `pnpm lint`         | ESLint (flat config at the repo root) in every workspace      |
| `pnpm typecheck`    | TypeScript in every workspace (apps run `next typegen` first) |
| `pnpm format`       | Format with Prettier                                          |
| `pnpm format:check` | Check formatting                                              |
| `pnpm test`         | Placeholder until Vitest is introduced (ADR-003)              |
| `pnpm test:e2e`     | Placeholder until Playwright is introduced (ADR-003)          |

Tasks are orchestrated and cached by Turborepo.

## Environment variables

- Each app has its own `.env.example`; copy it to `.env.local`. Real `.env*` files are git-ignored.
- `apps/web` and `apps/admin` are separate Vercel projects with independently configured variables (ADR-005). Both point at the same Supabase project.
- `NEXT_PUBLIC_*` values are exposed to the browser. Anything secret (for example `SUPABASE_SECRET_KEY`) must never use that prefix and belongs to `apps/admin` server code only.
- When adding a variable that affects a build, add its pattern to `env` in `turbo.json` so caching stays correct.

## Dependencies

- Versions are pinned exactly in the pnpm catalog in `pnpm-workspace.yaml`; packages reference them with `catalog:`.
- Dependency build scripts are denied unless explicitly reviewed (`allowBuilds` in `pnpm-workspace.yaml`).
- Do not add frameworks, databases, ORMs, CMSs, auth providers or workflow engines without an approved decision in `docs/`.
