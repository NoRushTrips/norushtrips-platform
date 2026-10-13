# Phase checklist

From `docs/01_NORUSH_IMPLEMENTATION_PLAYBOOK.md`. Use it at the start and end of every phase.

## Before editing

- [ ] Read the relevant documents in `docs/`, including the decision log
- [ ] State the implementation plan
- [ ] Confirm the work stays within the current phase

## Before stopping

- [ ] Implementation matches the architecture
- [ ] `pnpm lint` passes
- [ ] `pnpm typecheck` passes
- [ ] `pnpm build` passes
- [ ] `pnpm format:check` passes
- [ ] Relevant tests pass (once Vitest/Playwright are introduced)
- [ ] The affected app(s) run locally
- [ ] New dependencies are justified and pinned in the pnpm catalog
- [ ] Decisions are recorded in `docs/03_NORUSH_DECISION_LOG.md`
- [ ] Files created or changed are summarised
- [ ] Remaining issues are listed explicitly
- [ ] The next phase has **not** been started

## Stop and ask before

Adding a database, auth system, external CMS, ORM, microservice or n8n; changing Tour/Trip/Quote/Booking invariants or selling modes; replacing Supabase or the design system; putting business logic in React components.
