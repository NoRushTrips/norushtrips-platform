# NoRush — Deployment Runbook (Phase 18)

How to put NoRush into production, change it safely and roll it back. Decisions behind it: ADR-005
(two Vercel projects, one Supabase project), ADR-008 (database access), ADR-015 (instant publishing)
and ADR-020 (soft launch).

Never put secrets in source control. Every key and password below lives only in Vercel, Supabase
and the password manager.

---

## Production at a glance (soft launch, 27 October 2026)

- Website: https://norushtrips.com (www redirects to it) — Vercel project `norush-web`.
- Admin: https://admin.norushtrips.com — Vercel project `norushtrips-platform`, previews off.
- Database: Supabase project `tmuzxntizbfhodwrvbxx` ("NoRushTrips"), Mumbai, Postgres 17.
- Repository: github.com/norushtrips-com/Norushtrips-Platform, production from `main`.
- DNS: Hostinger (A `@` → 216.198.79.1, CNAME `www` and `admin` → Vercel). Email: Google
  Workspace (MX untouched).

## 1. Accounts and owners

| What | Account email | Notes |
| --- | --- | --- |
| Domain registrar, email hosting | admin@norushtrips.com | Email hosting must work first: every sign-up below sends a confirmation to it. |
| GitHub (private repository) | admin@norushtrips.com | Organisation owner. Two-factor login on. |
| Supabase (production project) | admin@norushtrips.com | Organisation owner. Two-factor login on. |
| Vercel (two projects) | admin@norushtrips.com | Team owner. Two-factor login on. |
| NoRush admin, first ADMIN | a named person, e.g. nitin@norushtrips.com | One login per person; the admin records who changed what. |
| Enquiry notifications (Phase 16) | hello@ or enquiries@norushtrips.com | Shared inbox for the sales team. |

---

## 2. Repository

1. Create a **private** GitHub repository (e.g. `norush/norush-platform`) under the organisation.
2. Push `main`. Vercel builds **production from `main`** and previews from other branches.
3. Protect `main`: changes arrive by pull request; checks (`pnpm lint`, `pnpm typecheck`,
   `pnpm test`, `pnpm build`) pass first.

Never committed: `.env.local`, any `.env` with real values, Supabase keys.

---

## 3. Supabase production project

### 3.1 Create

- Region: **Mumbai (ap-south-1)**, closest to Indian visitors.
- Plan: Pro before public launch (daily backups, no pausing, point-in-time recovery available).
- Save the database password in the password manager.

### 3.2 Settings (dashboard; these are not in migrations)

| Setting | Value |
| --- | --- |
| Authentication → Sign in / Providers → Allow new users to sign up | **Off** (staff are created by an ADMIN, ADR-012) |
| Authentication → Email → Minimum password length | **12** |
| Authentication → URL Configuration → Site URL | `https://admin.norushtrips.com` |
| Authentication → URL Configuration → Redirect URLs | `https://admin.norushtrips.com/**` |
| Anonymous sign-ins | Off |

### 3.3 Apply the database (migrations only, never the seed)

From the repository root, with the Supabase CLI logged in as the owner:

```bash
pnpm --filter @norush/database exec supabase login
pnpm --filter @norush/database exec supabase link --project-ref <production-project-ref>
pnpm --filter @norush/database exec supabase db push        # applies supabase/migrations in order
```

- `db push` creates every table, Row Level Security policy, database function and the public
  `media` Storage bucket with its upload rules.
- **Never run `db reset` or the seed against production.** The seed holds test accounts
  (`*@norush.test`) and mock content.

### 3.4 First ADMIN account

1. Dashboard → Authentication → Users → **Add user** → email + strong password, **auto-confirm**.
2. Dashboard → SQL editor:

```sql
insert into public.staff_profiles (id, full_name)
select id, 'Full Name' from auth.users where email = 'nitin@norushtrips.com';

insert into public.staff_roles (user_id, role)
select id, 'ADMIN' from auth.users where email = 'nitin@norushtrips.com';
```

Further staff: the same two statements with their role (`CONTENT`, `OPERATIONS`, …).

### 3.5 Keys to copy

- Project URL and **publishable key** (both apps).
- The secret key is **not used** by either app yet; do not set it anywhere.

---

## 4. Vercel projects

Two projects from the same repository (ADR-005).

| | Website | Admin |
| --- | --- | --- |
| Project name | `norush-web` (norushweb.vercel.app) | `norushtrips-platform` (norushtrips-platform.vercel.app) |
| Root directory | `apps/web` | `apps/admin` |
| Framework | Next.js | Next.js |
| Node.js | 24.x | 24.x |
| Function region | Mumbai `bom1` (apps/web/vercel.json) | Mumbai `bom1` (apps/admin/vercel.json) |
| Install / build | defaults (pnpm workspace detected) | defaults |
| Include files outside root directory | On | On |
| Domain | `norushtrips.com` (+ `www` redirecting to it) | `admin.norushtrips.com` |

### 4.1 Environment variables (Production)

Generate the shared secret once: `openssl rand -hex 32`.

**Website (`apps/web`)**

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://norushtrips.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | production project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | production publishable key |
| `REVALIDATE_SECRET` | the shared secret |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | e.g. `+91 98765 43210` |
| `SITE_INDEXING` | **empty during the soft launch**; `on` at public launch |

**Admin (`apps/admin`)**

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://admin.norushtrips.com` |
| `NEXT_PUBLIC_WEBSITE_URL` | `https://norushtrips.com` |
| `WEBSITE_REVALIDATE_SECRET` | the same shared secret |
| `NEXT_PUBLIC_SUPABASE_URL` | production project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | production publishable key |

`NEXT_PUBLIC_*` values and `SITE_INDEXING` are read **at build time**: change them, then redeploy.

### 4.2 Preview deployments

- Website previews may use the production values (the website only reads published content).
- **Turn off preview deployments for the admin** until a separate staging Supabase project exists;
  a preview admin would edit production data.

### 4.3 Domains and DNS

At the DNS provider, add the records Vercel shows for each domain (`A`/`CNAME`). Vercel issues the
HTTPS certificates. Keep email (MX) records untouched.

---

## 5. First deployment (in this order)

1. Supabase: create project, settings (3.2), `db push` (3.3), first ADMIN (3.4).
2. Vercel website: create, environment variables, deploy, attach `norushtrips.com`.
3. Vercel admin: create, environment variables, deploy, attach `admin.norushtrips.com`.
4. Smoke test (section 6).

## 6. Smoke test after every production deployment

- [ ] `https://norushtrips.com` loads; `/robots.txt` says `Disallow: /` while soft-launched.
- [ ] Admin login works for the ADMIN; a CONTENT login cannot publish.
- [ ] Upload an image in Media; it converts to WebP and shows in the library.
- [ ] Publish a tour; the website shows it within a minute (instant publishing).
- [ ] Send a Plan Your Trip enquiry; it is stored (and, once Phase 16 is live, emailed).
- [ ] WhatsApp buttons open a chat with the right number.
- [ ] `https://admin.norushtrips.com/robots.txt` says `Disallow: /`.

---

## 7. Soft launch → public launch checklist

Live but hidden (ADR-020) until every box is ticked:

- [ ] Real content entered in production: destinations, journeys, photos, prices.
- [ ] Visa details checked against official sources and "Last checked" set.
- [ ] Privacy notice reviewed by a lawyer (DPDP Act, 2023); `PRIVACY_NOTICE_VERSION` updated.
- [ ] Enquiry notification email to the sales inbox works (Phase 16, at least this part).
- [ ] Draft copy reviewed (reassurances, journey and destination text).
- [ ] Then: set `SITE_INDEXING=on` on the website, redeploy, submit the sitemap in Google Search
      Console.

---

## 8. Changing production later

**Code:** pull request → checks → merge to `main` → Vercel deploys both apps.

**Database:** every change is a new file in `packages/database/supabase/migrations`, tested locally
(`pnpm --filter @norush/database db:reset`), committed, then applied with `supabase db push`
**before** merging code that needs it. Migrations are forward-only: never edit one that has run in
production.

## 9. Rollback

- **Website or admin code:** Vercel → project → Deployments → the last good one → **Promote to
  Production** (instant; no rebuild).
- **Database:** write a new migration that reverses the change and `db push` it. For data loss,
  restore from Supabase backups (daily on Pro; point-in-time recovery if enabled).
- **Content:** an editor unpublishes or corrects it in the admin; the website refreshes instantly.
- **Indexing:** clear `SITE_INDEXING` and redeploy to hide the site from crawlers again.

## 10. Monitoring and logs

- Vercel → Logs (both projects) for errors and slow requests.
- Supabase → Logs (API, database, auth, storage).
- Error alerting (e.g. Sentry) is not set up; propose it before public launch if needed. It would be
  a new tool, so it needs an approved decision first.

## 11. Known gaps at soft launch

- Enquiries are stored but nobody is notified, and there is no admin screen for leads (Phase 16,
  Phase 12).
- No staging environment; admin previews are off for that reason.
- Staff accounts are created in the Supabase dashboard (no admin screen for staff yet).
