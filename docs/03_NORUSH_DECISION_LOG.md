NoRush Architecture Decision Log

Purpose
Records approved decisions made during implementation. Each entry resolves an open question within the architecture defined in 00_NORUSH_MASTER_BLUEPRINT.md; none introduces a parallel system.

Status values: Approved · Superseded · Open

---

ADR-001 — Monorepo tooling
Status: Approved (Phase 1, 13 October 2026)
Decision
pnpm workspaces as package manager/workspace system; Turborepo as task runner/build orchestrator.
Internal packages are referenced with workspace: dependencies.
Notes
Development tooling only; not an application framework or architectural layer.
Do not introduce Nx or another monorepo orchestration tool.
Dependency build scripts are denied by default; any allowed script is listed explicitly under allowBuilds in pnpm-workspace.yaml.

ADR-002 — Version baselines
Status: Approved (Phase 1, 13 October 2026)
Decision
Next.js 16.4.x, App Router — install the latest patched 16.4.x available at implementation time.
Node.js 24 LTS.
Tailwind CSS 4.x with CSS-first configuration (@theme). No tailwind.config.js.
React: the version supported by the selected Next.js release.
pnpm: current stable, pinned in the root packageManager field.
Dependency versions are pinned exactly in package files and the lockfile; no floating ranges.
Implementation notes (Phase 1)
TypeScript is held on the 6.0.x line because typescript-eslint supports TypeScript < 6.1.
ESLint is held on the 9.x line because the plugins bundled by eslint-config-next (react, import, jsx-a11y) do not yet support ESLint 10.
Revisit both when the ecosystem catches up.

ADR-003 — Linting, formatting and testing
Status: Approved (Phase 1, 13 October 2026)
Decision
ESLint (flat config) and Prettier — installed in Phase 1.
Vitest — introduced when testable unit/domain/component logic first appears.
Playwright — introduced when meaningful public/admin browser flows exist.
Do not add empty test infrastructure ahead of need.
Root scripts: dev, build, lint, typecheck, format, format:check, test, test:e2e.
test and test:e2e exist as placeholders until the tools above are introduced.

ADR-004 — agents/ folder and CLAUDE.md
Status: Approved (Phase 1, 13 October 2026)
Decision
agents/ is non-runtime development documentation for coding agents: reusable prompts, phase instructions, checklists and agent-specific guidance.
A concise CLAUDE.md lives at the repository root and points to /docs; it does not duplicate the blueprint.

ADR-005 — Web and admin deployment
Status: Approved (Phase 1, 13 October 2026)
Decision
apps/web → public NoRush website → norushtrips.com
apps/admin → internal admin/CMS/CRM application → admin.norushtrips.com
Two separate Vercel projects deployed from the same monorepo.
One NoRush platform: both apps share the same Supabase project, database and auth system.
Sessions
Do not design around shared authentication cookies across subdomains.
The admin application maintains its own scoped session.
The public website does not require staff authentication.
Environment
Environment variables are configured independently for each Vercel project; each app has its own .env.example.

ADR-006 — Repository housekeeping
Status: Approved (Phase 1, 13 October 2026)
Decision
Git initialised; baseline commit made before application development.
Docs/ renamed to docs/ — /docs is the canonical repository path.
Standard files: .gitignore, .editorconfig, .env.example, README.md.

---

Still open (from blueprint §29 and Phase 0 review)
Data-access approach for the repository layer without an ORM (decide before Phase 9).
Location of Supabase migrations relative to packages/database (decide in Phase 9).
Ways to Travel tagging on the Journey model (decide before Phase 8/9).
Fixed-departure sales path vs. the Booking → accepted QuoteVersion invariant (decide before Phase 13/14).
journey_number format, indicative_price currency, public display of selling modes/departures.
Stitch visual references and production logo assets (needed from Phase 2/3).
