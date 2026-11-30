# CLAUDE.md

Guidance for coding agents working in the NoRush repository.

## Source of truth

`/docs` is the architectural source of truth. Read the relevant documents before making any architectural change:

- `docs/00_NORUSH_MASTER_BLUEPRINT.md` — product and technical architecture, domain model, invariants
- `docs/01_NORUSH_IMPLEMENTATION_PLAYBOOK.md` — phased execution plan and stop conditions
- `docs/02_NORUSH_BRAND_SYSTEM.md` — brand, voice and visual identity
- `docs/03_NORUSH_DECISION_LOG.md` — approved decisions made during implementation
- `docs/04_NORUSH_DEPLOYMENT_RUNBOOK.md` — production setup, migrations, smoke test and rollback
- `docs/05_NORUSH_WEBSITE_V1_GUIDELINES.md` — the V1 website redesign: look, voice and page blueprints for `apps/web`. For the public website it replaces the visual parts of `02_NORUSH_BRAND_SYSTEM.md`; it never overrides the architecture or the invariants below.

Do not duplicate the architecture here; update `/docs` when a decision is made.

## How to work

- Follow the implementation playbook **one phase at a time**. Do not start the next phase automatically.
- State the plan before editing, change only what the current phase needs, run `lint`, `typecheck` and `build`, fix errors, then summarise.
- Do not introduce unapproved technology (database, auth, CMS, ORM, workflow engine, framework, microservice). Propose it first.
- When the owner asks for the `design-taste-frontend` skill to be run on a page, its design rules may override `docs/02_NORUSH_BRAND_SYSTEM.md` and the visual and copy decisions in `docs/03_NORUSH_DECISION_LOG.md` (owner decision, 25 November 2026; paused the same day: do not use the skill until the owner asks for it again). Record what it overrides in the decision log. It never overrides the architecture, the invariants below, or real facts (contact and legal details, prices). Outside a run of the skill, the brand system applies.
- Keep business rules out of React components: UI → server action/API → application service → domain → repository → PostgreSQL.

## Invariants to preserve

- `Tour` is the internal entity; `Journey` is the customer-facing term.
- Selling modes are only `FIT` and `FIXED_DEPARTURE`.
- A FIT Trip is cloned from a Tour and is independent afterwards.
- `QuoteVersion` is immutable; a Booking references the accepted QuoteVersion.
- Never store money as floating point.
- Anonymous users see published public content only.

If a change appears to contradict the blueprint, **stop and ask** before implementing it.
