# Deploying the website

The website deploys on Vercel (project `norushweb`) from the GitHub repository
`NoRushTrips/norushtrips-platform`: production from `main`, previews from every other branch.
See `docs/04_NORUSH_DEPLOYMENT_RUNBOOK.md` for the full runbook.

Two rules while the Vercel team is on the free Hobby plan (decided 1 December 2026):

- **Commits must be authored by the account owner** (`NoRush Trips <admin@norushtrips.com>`).
  Vercel blocks commits by anyone else ("the commit author did not have contributing access").
  This repository's git identity is set to the owner on the release Mac.
- **A deploy needs a change inside this app or its packages.** Vercel skips (cancels) builds
  for commits that change nothing under `apps/web` or the packages it uses, such as an empty
  commit or a docs-only one. When pushing several commits, make sure the newest one changes
  something under `apps/web` (or the packages), so the build is not skipped.

Moving to Vercel Pro lifts the first rule and allows the repository to live in the
`norushtrips-com` GitHub organisation again.
