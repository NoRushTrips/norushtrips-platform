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

ADR-007 — Visual identity: nr monogram and website direction C4
Status: Approved (pre-Phase 2, 14 October 2026)
Decision
Logo: the lowercase nr arch monogram (Bold) with a Terracotta dot, paired with a lowercase “no rush” wordmark in Outfit. Replaces the earlier upright “No” / italic “rush” direction, the “Nr.” micro mark and the chevron motif.
Supporting motif: the pause symbol ‖. The Plan Your Trip CTA is presented as the pause button; the symbol is never used as the logo.
Website direction C4: Mist #EEF2F1 canvas, White, Cloud #D8DEE3, Ink #1D2430, Dusk #4E5664, Terracotta #C8664A (decorative), Terracotta Deep #A9503A (accent buttons/text, WCAG AA).
Typography: Outfit as the single typeface. Replaces Newsreader + Inter.
Supersedes the Alabaster/Obsidian/Terracotta Coral palette and the Stitch editorial-home reference.
Unchanged
Brand idea, tagline (Time well travelled.), messaging, voice, photography direction and guardrails in 02_NORUSH_BRAND_SYSTEM.md.
Notes
Source of truth: 02_NORUSH_BRAND_SYSTEM.md sections 07 and 09. Working designs live in the “No Rush Logo” design canvas.
Production vector artwork for the monogram is still to be drawn.

ADR-008 — Database access: supabase-js plus Postgres functions
Status: Approved (Phase 9, 15 October 2026)
Decision
Repositories in packages/database use @supabase/supabase-js with generated database types. No ORM and no query builder.
Operations that must be atomic or that protect domain invariants (e.g. accepting a QuoteVersion and creating a Booking, publishing a Tour with its children) are implemented as Postgres functions called via RPC, introduced with the phases that need them (13–14).
The public website uses the publishable key; Row Level Security restricts it to published content. The admin app works through authenticated staff sessions. The service-role/secret key is never used by apps/web.
Notes
Direct SQL connections (e.g. for reporting) require a separate approved decision.

ADR-009 — Supabase project location and local workflow
Status: Approved (Phase 9, 15 October 2026)
Decision
Supabase configuration, migrations and seed data live in packages/database/supabase/, alongside the generated types, clients and repositories in packages/database/src.
Development uses the local Supabase stack (Docker). Wrapper scripts: db:start, db:stop, db:reset, db:types.
The schema is built in small, ordered migrations; seed.sql provides representative content for local development.
Notes
When Supabase is connected to GitHub for deployments, its directory setting points to packages/database/supabase.

ADR-010 — Money storage
Status: Approved (Phase 9, 15 October 2026)
Decision
Money is stored as Postgres numeric (e.g. numeric(14,2)) with an ISO 4217 currency code. Never floating point.
Repositories read numeric values as text and convert them at the boundary to the application Money type (integer minor units). No floating-point arithmetic on money in TypeScript.

ADR-011 — AEO/GEO readiness
Status: Approved (Phase 9, 15 October 2026)
Decision
Content tables carry structured fields that answer engines and generative search can use: FAQs for journeys and destinations; SEO title, description and share image; “who it’s for” and “what’s included” on journeys; last-reviewed date and reviewer; stable slugs with a redirects table.
Structured data (schema.org JSON-LD), sitemap, robots.txt, llms.txt and the AI-crawler policy follow in the “Search & AI discoverability” step after Phase 9.
AI-crawler policy (owner decision, 15 October 2026)
AI crawlers are allowed. robots.txt explicitly allows search and AI agents (including GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended and CCBot) so that NoRush content can be found and cited in AI answers. Internal pages stay disallowed.

ADR-012 — Admin authentication, roles and publishing
Status: Approved (Phase 10, 16 October 2026)
Decision
Staff sign in to apps/admin with email and password (Supabase Auth). Public sign-up stays disabled; staff accounts are created by an ADMIN.
Sessions use @supabase/ssr (cookie-based, server-side). packages/auth holds session helpers, roles and permissions.
All six blueprint roles exist from the start: ADMIN, CONTENT, SALES, TRIP_DESIGNER, OPERATIONS, FINANCE. The owner is ADMIN. Content may be edited by ADMIN and CONTENT.
Publishing lifecycle: draft → review → published → archived. Any content editor may move content to review; only ADMIN may publish. The database enforces this, and sets published_at, independently of the app.
Notes
Permissions are enforced in Row Level Security; the admin UI mirrors them but is not the security boundary.

ADR-013 — Media uploads
Status: Approved (Phase 10.5, 16 October 2026); amended in Phase 10.8 (owner decisions, 21 October 2026)
Decision
Content editors (ADMIN, CONTENT) upload images and videos through the admin to the public Supabase Storage bucket "media"; Storage policies enforce this. Every file has a media_assets row with its kind (image or video) and required alt text (called "description" for videos).
Several files can be uploaded at once (up to 20). Each file gets its own row in the form with a preview, alt text and optional credit; all are checked before any is uploaded.
Images: JPEG, PNG, WebP or AVIF, up to 10 MB. Every uploaded image is converted to WebP on the server with sharp (quality 80, longest side at most 2560 px, turned upright, metadata including location removed); only the WebP is kept. SVG uploads are not allowed because SVG files can carry scripts; the bundled SVG placeholders stay as external URLs.
Videos: MP4 or WebM, up to 50 MB (Supabase's per-file limit on the free plan). Editors compress videos before upload; they are stored as uploaded, without conversion.
Files never pass through the admin's server functions (Vercel caps a request body at 4.5 MB). The browser uploads each file to Storage under incoming/ with a one-time signed URL; the admin then converts an image (or moves a video) to its final path and records it. The incoming file is removed on success and on failure.
Stored file names are generated (year/uuid.ext), never taken from the upload.
Tours, destinations and the homepage may have a hero video, in the same layout (owner decision: the C4 image panel, not a full-width background). The homepage hero image and video are chosen in the admin's Homepage screen and stored in site_settings, a single-row table that is public to read and editable by ADMIN and CONTENT; like other content saves, a change goes live at once (ADR-015). The homepage copy stays in the website code, and the bundled image is used when no image is chosen.
A hero video plays over the hero image, which stays as its poster, the largest paint and the fallback. The video is not loaded for visitors who prefer reduced motion or have data saving on, and has a pause button. Image slots accept only images and video slots only videos; a database trigger enforces this.
A file that is still used by a tour, destination, experience or place to stay cannot be deleted from the admin.
Folders (owner request, 26 October 2026): content editors organise the library into nested folders (media_folders). A file sits in at most one folder or at the top level; uploads go into the folder being viewed, and a file is moved from its detail page. Folder names are unique within their parent (ignoring case) and contain no slash. A folder can be renamed but not moved, and only an empty folder can be deleted (the database refuses otherwise). Folders are visible to staff only; the public site never reads them.
The NoRush Idea photos (withdrawn, 28 October 2026): editing The NoRush Idea's photos and words in the admin was added and withdrawn the same day; see "The NoRush Idea" below. The homepage hero remains the only homepage content chosen in the admin.
Wherever an image or video is chosen (tours, destinations, experiences, places to stay, the homepage), a media picker replaces the dropdown: it shows the current choice and opens a dialog to browse folders with thumbnails, search all files by description, or clear the choice.
The public site optimises Storage images with next/image (remote pattern limited to the media bucket path).
Notes
The browser's native file picker is visually hidden and replaced by a "Choose files" button, because its built-in "No file chosen" text confused editors. The hidden input stays focusable.
Image dimensions are measured by sharp; video dimensions in the browser. Locally, Storage runs on 127.0.0.1, so the web app allows local-IP image optimisation only when the Supabase URL is local.
Images uploaded before Phase 10.8 keep their original format.
An upload abandoned between the browser upload and the final step (e.g. the tab is closed) can leave a file under incoming/; these are safe to delete.

ADR-014 — Departures management
Status: Approved (Phase 10.6, 16 October 2026)
Decision
Departures are managed in the admin by ADMIN, CONTENT and OPERATIONS, only for tours sold as FIXED_DEPARTURE.
A departure may carry its own price (numeric, with currency, both or neither; ADR-010). When empty, the tour's indicative price applies. One departure per tour per start date.
The end date defaults to the start date plus the tour's duration minus one day.
Every staff member may read tours, including drafts; writing stays with content editors.
Notes
Departures remain non-public (open decision). Inventory (places sold) arrives with bookings.

ADR-015 — Instant publishing
Status: Approved (Phase 10.7, 16 October 2026)
Decision
Public pages stay statically generated and cached. After a content change (save, publish, unpublish), the admin calls the website's POST /api/revalidate, which refreshes every cached page, the sitemap and llms.txt; pages rebuild on their next visit.
The call carries a shared secret (REVALIDATE_SECRET in apps/web, WEBSITE_REVALIDATE_SECRET in apps/admin), compared in constant time. Without the secret configured, the endpoint is disabled.
Journeys and destinations published after a deploy render on their first visit; unknown or unpublished addresses return 404.
A failed refresh never undoes the change; the editor is told the website will update at the next deploy.
Notes
The whole site is refreshed rather than individual pages, because content appears in many places (cards, listings, JSON-LD). Redirects are still loaded at build time.

ADR-016 — Lead capture (Plan Your Trip)
Status: Approved (Phase 11, 16 October 2026)
Decision
The public site records an enquiry only through the database function submit_enquiry (SECURITY DEFINER, granted to anon), keeping the publishable key as the site's only credential (ADR-008). Anonymous visitors cannot read or write contacts, leads or trip_requests.
One submission creates or matches a Contact, then creates a Lead (source "website", status "new") and a TripRequest. Contacts are matched by email, then mobile; existing contact details are never overwritten, and the details as typed are kept on the Lead.
Journey context: a TripRequest stores the Tour id plus its slug and title at the time; only published Tours can be attached. The master Tour is never modified.
Source attribution: entry point (Plan Your Trip or Plan This Journey), first landing page of the session, external referrer and UTM tags.
Spam: a hidden field and a minimum fill time (owner decision); bots are shown the normal confirmation. The database also limits a contact to five enquiries an hour. Cloudflare Turnstile can be added later if needed.
Privacy (owner decision): a short notice beside the submit button links to /privacy. Sending the form is the consent; the time and notice version are stored on the Lead. Mobile numbers are stored as +<country><number>, with India (+91) assumed for 10-digit numbers.
Option lists (owner decisions): INR budget bands per person excluding flights; eight travel priorities; pace from blueprint §11.
Vitest is introduced in packages/domain for the enquiry rules (ADR-003).
Notes
The privacy notice at /privacy is DRAFT and needs legal review (DPDP Act, 2023) before launch; change PRIVACY_NOTICE_VERSION with it.
Lead stages beyond "new", assignment and the admin lead screens are Phase 12. Acknowledgement and internal notification emails are Phase 16.

ADR-017 — Journey call to action
Status: Approved (owner decisions, 26 October 2026)
Decision
The journey call to action is “Get a price for your dates” (replacing “Plan This Journey”) in the hero, the sticky price panel and the closing section. It is the pause button and opens the enquiry with the journey preselected (blueprint §11, route B), unchanged.
The sticky panel has one action, a line on what happens next (“We’ll tailor it to you and reply within 1 working day.”) and, for questions, “Have a question? Talk to a specialist” on WhatsApp, with a first message naming the journey. The second button that opened a blank enquiry (“Not sure yet? Plan your trip”) is removed.
Notes
The WhatsApp number is set per environment (NEXT_PUBLIC_WHATSAPP_NUMBER in apps/web); without it the link is hidden.
The reply promise (1 working day) is an owner commitment; change the copy if it changes.
Fixed-departure tours may later show the next departure and “Reserve your place” instead.

ADR-018 — Green for ticks
Status: Approved (owner decision, 26 October 2026)
Decision
A second colour joins Terracotta for one job: ticks that mean “yes” (what a journey includes, why book with NoRush) are Green (#169C46, token green), and the WhatsApp button uses WhatsApp Green (#25D366, token whatsapp).
Notes
WhatsApp Green itself is too pale for small ticks (about 2:1 on White); Green is a deeper shade of it that meets the 3:1 contrast for icons on White and Mist. Green stays functional and is not used for decoration, headings or buttons.
Crosses for what is not included are Red (#D93025, token red), on the same terms (owner decision, 26 October 2026).

ADR-019 — Visa rules and Must know
Status: Approved (owner decisions, 26 October 2026)
Decision
Visa rules and Must know are written once per destination (admin: destination → “Visa & must know”) and shown on the destination page and on each journey whose primary destination it is, only when the destination is published.
Visa rules are for Indian passport holders, in structured fields: whether a visa is needed (visa, e-visa, on arrival, not required), how to apply, processing time, approximate cost, the official link (https only, enforced by the database) and the date last checked. The page shows the date when set, the official link and a note to confirm on the official site and, for other passports, to check their own rules.
Must know replaces Good to know on journey pages: the journey’s own notes come first (“On this journey”), then the destination’s points grouped by topic (culture and etiquette, money and costs, food and drink, health and safety, getting around, phones and internet, also worth knowing), then the price note and review date.
Notes
Seed visa text is sample copy and has no “last checked” date; it must be verified against official sources before launch.

ADR-020 — Soft launch
Status: Approved (owner decision, 27 October 2026)
Decision
NoRush goes to production as a soft launch: both apps are deployed and work, but the website is kept out of search engines and AI crawlers until it is ready (robots.txt disallows everything and every page carries noindex). One build-time setting, SITE_INDEXING=on, opens it up; the admin is never indexed.
Production starts with an empty database (migrations only, never the seed); real content, photos and prices are entered through the admin. The public-launch checklist and the deployment, migration and rollback procedures are in docs/04_NORUSH_DEPLOYMENT_RUNBOOK.md.
Account ownership: a business role mailbox (admin@norushtrips.com) owns GitHub, Supabase and Vercel; each staff member signs in to the admin with their own address.
Risk accepted: until the enquiry notification email exists, enquiries are stored without anyone being told.

ADR-021 — Business identity
Status: Approved (owner decisions, 27 October 2026)
Decision
The business’s public identity is one record (business_profile) edited only by ADMIN in the admin’s “Business identity” page (permission settings.manage; enforced by RLS): contact (brand and legal name, phone, WhatsApp, general and privacy email, working hours), social profiles (Instagram, Facebook, YouTube, LinkedIn, X, Pinterest), local SEO (office address, Google Business Profile and Maps links, opening hours, service area, year founded, GSTIN, registrations) and SEO/AI defaults (site description, default share image, an “About NoRush” summary, Google and Bing verification codes).
The website uses it for the footer (contact and profiles; legal name, GSTIN and registrations), every WhatsApp button (the Vercel setting is only a fallback), the TravelAgency structured data (address, hours, contact point, sameAs, identifiers), the default description and share image, site verification tags, the privacy contact and llms.txt.
Notes
Name, address and phone must match the Google Business Profile exactly (local SEO). Analytics and tracking pixels are deliberately excluded until a consent decision (DPDP Act); the enquiry notification email belongs to Phase 16.

Phase order (owner decision, 21 October 2026)
CRM is parked until the end. Because Quotes are created from a customer Trip (CRM) and Bookings from an accepted QuoteVersion, Phases 12–14 move together to the end.
Next: Phase 17 (responsive, accessibility and performance QA), then Phase 18 (production deployment). The order of the remaining phases (15 suppliers and costing, 16 workflows and email, then 12–14) is decided after deployment.
Risk accepted: until Phase 16 or Phase 12, enquiries are stored in the database but nobody is notified and there is no admin screen for them.

Eyebrow style (owner decision, 22 October 2026)
Amends ADR-007 and brand system §07. Eyebrows drop the short Terracotta rule and the dot, and the uppercase wide-tracked style, which read as generic template styling. They are now Title Case labels in Medium weight, coloured Terracotta Deep on light sections (Cloud on Ink, white over photography for contrast). The shared Eyebrow component takes a tone instead of colour overrides.

Plan Your Trip hover (owner decision, 22 October 2026)
On hover or keyboard focus, the pause symbol in the Plan Your Trip button eases into a play symbol: pausing is how a NoRush journey starts. Reduced-motion visitors see an instant swap. Applies to every Plan Your Trip button through the shared PauseBadge.

Next.js security patch (23 October 2026)
Next.js and eslint-config-next moved from 16.4.0 to 16.4.2 (patch release), amending the ADR-002 baseline. 16.0.0–16.4.0 carry two critical remote-code-execution advisories (GHSA-2464-fhr4-w9xw, Image Optimization with SVG; GHSA-673q-mjm6-r5xr, `use cache`) and a high denial-of-service advisory (GHSA-p3m5-59mp-jv5r, Server Actions); Next.js refused production builds until upgraded. Remaining audit item: braces (high, build tooling only, no fixed release yet).

Card photographs (owner decision, 23 October 2026)
Every card image (journeys, destinations, Ways to Travel, experiences) gets one gentle treatment: a light grade (contrast 94%, saturation 92%, brightness 99%), a soft Ink fade at top and bottom so labels stay readable, and a faint inner edge where the image sits directly on the page. No colour tint, per brand system §08. Values live in apps/web/app/globals.css.

Journey page hero (owner decision, 23 October 2026)
Nothing above the headline: no breadcrumb trail, label or days pill. Breadcrumb structured data stays.

Journey page layout (owner decisions, 23–24 October 2026)
Below the hero: a breadcrumb and share strip (Facebook, X, WhatsApp, Email as plain links, no third-party scripts), then two columns on a white background, where borders rather than colour bands mark sections. The content column holds the About This Journey card (key facts with outline icons), a Journey Details introduction, section tabs and the sections; the itinerary days collapse and expand. The tabs pin directly below the main navigation, which stays visible; the current section's tab is marked. A sidebar with the price, Plan This Journey and reassurances starts level with the About card and pins level with the tabs; on small screens it sits in the content. The reassurance points and introduction are draft copy.

Ways to Travel (Phase 9 note, 15 October 2026)
Ways to Travel stays out of the database schema for now; the section may not be kept. The public site keeps its mock data for it. The tagging decision remains open.

Question hover (owner decision, 28 October 2026)
On hover or keyboard focus, a question answers gently: a Terracotta line draws across its top border, the question eases slightly right and warms to Terracotta, and the + fills Terracotta. Reduced-motion visitors get the colour changes without the movement. Applies to every question list through the shared QuestionList: the NoRush Way section (Home and About) and the FAQs on destination, journey and other pages.

The NoRush Idea (owner decision, 28 October 2026)
The homepage section after the hero sets out the NoRush philosophy in the same layout and motion as The NoRush Way: the eyebrow and heading ("More time where it matters.") pinned on the left, four expandable ideas on the right with the question hover, the first open. Both sections share one component (QuestionSection), so they stay alike. The ideas draw on brand system §01, §02 and §05 and are draft copy. This replaces the photo version made earlier the same day: its photos, the admin panel and the site_settings columns are removed (migration 20261028120000_drop_home_idea_section).

Homepage de-templating (owner decision, 23 November 2026)
The homepage read as templated in places, so it was simplified. (1) The NoRush Idea and The NoRush Way are merged into one section, placed after Featured Journeys so real journeys come before philosophy: the core proposition "More time where it matters." is the heading, a one-line intro introduces the four NoRush Way questions, and the four separate ideas are dropped (supersedes "The NoRush Idea" above). The About page keeps The NoRush Way unchanged. (2) Each idea is said once: the hero supporting line and the Featured Journeys intro were rewritten to be concrete instead of repeating "not just to see, but to experience". (3) Eyebrows are removed from homepage sections; only the About teaser keeps one. Other pages are unchanged. (4) The Family and Couples & Celebrations cards use the founder's own Vietnam photos (library P313 and P369, faces not visible, GPS metadata stripped) instead of placeholder illustrations; they are bundled in apps/web/public/images/ways-to-travel until Ways to Travel moves to the database. (5) The footer does not repeat the region when it equals the city.

Homepage design review (25 November 2026, awaiting owner approval)
A design skill (design-taste-frontend) was run on the homepage with the brand system overriding it. Section order, copy, palette and type are unchanged. (1) The "another night" statement sits on the founder's own photograph (library P373, location data removed, bundled in apps/web/public/images/home) instead of a plain Ink band, and its quote mark is dropped. (2) Ways to Travel cards show their photographs large, above the text. (3) Destinations run two across on phones (homepage only). (4) The Featured Journeys intro lines up with its heading. (5) Readability and touch, on every page that uses them: a stronger shade behind the navigation bar over full-screen heroes, and larger touch areas for the logo, hero text link and (on phones) footer links. Not adopted because they contradict decisions here: full-screen-only sections, dealt fonts and palettes, scroll moments, rewriting the approved headlines and masking contact details.

Design skill may override the brand system (owner decision, 25 November 2026)
When the owner asks for the design-taste-frontend skill to be run, it may override the brand system and the earlier visual and copy decisions in this log. Each run records what it overrode. Architecture, invariants and real facts (contact and legal details, prices) are not affected. This came after the homepage design review above, which was done with the brand system overriding the skill.

Homepage redesign by the design skill (25 November 2026, awaiting owner approval)
Scope chosen by the owner: layout, copy and motion; fonts, colours and logo stay. It builds on the homepage design review above and, on the homepage only, overrides the following.
(1) Phase 5 section order and the 23 November de-templating: the sections are now hero, recommended journeys, destinations, Ways to Travel, the "another night" statement and the close; the three from journeys to Ways to Travel each fill a screen on large screens. The About teaser is dropped.
(2) Hero: tried as a framed photograph with a plain headline and a film played on request; the owner preferred the earlier full-screen video hero with "Time well travelled.", which is restored (ADR-013 unchanged).
(3) The NoRush Way: tried as four rules beside a photograph (too plain and generic), as one Vietnam route drawn to scale (too specific to one destination) and as the same ten nights planned two ways; the owner removed the section from the homepage altogether. The NoRush Way and its four questions are on the About page.
(4) The "another night" statement: tried as a scroll-held section of three Vietnam photographs; the owner found the animation hard to understand, so it is removed and the statement stands on the photograph of the homepage design review above (item 1), after Ways to Travel.
(5) Other headings are reworded; the new copy is DRAFT. The close was tried beside a photograph; the owner preferred the earlier centred "Take your time.", which is restored.
The bundled photographs come from the founder's library and the media library, with location data removed and no recognisable faces.
The owner paused use of the design skill on 25 November 2026; the brand system applies again.

Website V1 redesign (owner decision, 30 November 2026)
The public website is redesigned from the V1 prototypes built outside this repository (No Rush V1: home, journey page, How NoRush trips are different). docs/05_NORUSH_WEBSITE_V1_GUIDELINES.md is the reference for the website's look, voice and page structure, and for the website it replaces the visual identity and website direction of the brand system (Mist, Ink and Terracotta; direction C4) and the earlier homepage and journey-page visual and copy decisions in this log. New palette: yellow and pine; type: Plus Jakarta Sans with Caveat for handwritten touches; home line "Unrushed trips." The backend, admin, database and the invariants in the master blueprint stay as they are: the redesign changes apps/web presentation only, and any data it needs is added with additive migrations. Work happens on the redesign-v1 branch and launches as a whole. The design-taste-frontend skill is not used for the website (tried on the journey page, 27 November 2026; the owner preferred the V1 direction). The work that was uncommitted before this decision (the 25 November homepage skill run and the NoRush Idea moved into code, including the migration dropping the home_idea columns) is committed on wip/pre-v1-homepage, and redesign-v1 builds on it because it matches the production database, where the home_idea columns are already dropped. Its homepage is replaced in the V1 home phase. Open: fixed departures on the website, the tagline, the currency for indicative prices, the URL of the How NoRush trips are different page (see docs/05 §11).

Traveller stories (owner decision, 30 November 2026)
The homepage's "From people who stayed" (docs/05 §7) is fed from a new stories table (migration 20261130100000_stories.sql, additive). A story holds the traveller's words (up to 200 characters), where they stayed, an optional name as they agreed to be named, an optional photo and journey, and a display order. It follows the publishing lifecycle of tours and destinations (ADR-012): content editors create and edit stories in the admin (Stories) and may submit them for review; only an ADMIN may publish; anonymous visitors read published stories only (RLS). The homepage shows up to three, lowest order first, and hides the section when none is published. Stories are published only with the traveller's permission.

---

Still open (from blueprint §29 and Phase 0 review)
Ways to Travel tagging on the Journey model, and whether the section stays (see Phase 9 note).
Fixed-departure sales path vs. the Booking → accepted QuoteVersion invariant (decide before Phase 13/14).
journey_number format, indicative_price currency, public display of selling modes/departures.
Production logo assets — final vector artwork of the nr monogram (needed from Phase 2/3). Visual direction resolved by ADR-007.

## Tagline and logo final (owner decisions, 1 December 2026)

The tagline is "Unrushed trips." everywhere: the home hero, the browser title ("NoRush · Unrushed trips."), the footer, the About line band and the site's search and AI metadata. "Time well travelled." is retired, which updates the master tagline in 02_NORUSH_BRAND_SYSTEM.md. The road-N mark (a road that bends once, drawn as an N, always yellow) with the wordmark "NoRush Trips" is the final logo. Business facts for the brand guidelines are left unconfirmed for now.

## Journey and destination hero (owner decision, 17 December 2026)

Journey and destination pages open with a full-screen photograph (or the destination's video) that runs under the navigation bar, with the title and facts over it, and on destinations the lead and actions, like the home hero's closing screen. The breadcrumb moves below the hero. Both pages share one component (PhotoHero). This replaces the title-first hero and the journey page's three-photo gallery; the two smaller photos still appear under Experiences.

## Destination and journey pages share one look (owner decisions, 17 December 2026)

Destination and journey pages are built from the same parts: section titles in extra-bold capitals with a pale grey second line, a yellow pill on the current item of the section menu, large yellow numbers, taped postcards, the home page's postcard frame for cards, and questions split in two with the first one open. The details are in 05_NORUSH_WEBSITE_V1_GUIDELINES.md.

Destination pages no longer show the NoRush view; When to go and the visa rules move into "Before you go", with one tree drawn in four seasons. The NoRush view's text stays in the admin. On journey pages the trip card stays beside the Overview and Itinerary, so the Overview there has one column and no postcard; highlights and pacing move into the Overview, and visa and good to know become one "Before you go" section.

Open: places and the two postcards have no photo field of their own. The postcards borrow photos from journeys and destinations, and the place cards have an empty photo area until the fields exist.

## Plan your trip is split: journey and form (owner decision, 17 December 2026)

The chosen journey stands on the left and the enquiry form on the right, so the form is on the first screen. Before, the journey and "How it works" both came ahead of the form. "How it works" now follows the form, or stands beside it when no journey is chosen. From step 2 the left side shows the answers so far, each finished step with Edit. The form's questions and what it saves are unchanged.

## Journey hero has a lead (owner decision, 18 December 2026)

The journey's short description (admin) sits under the title in the hero, the same way the destination page shows its intro. It moves out of the Overview, so it is said once. This brings back the line under the journey title that was removed earlier.

## Journey page: "Prefer to talk?" after the hero (owner decision, 18 December 2026)

A pale yellow section right after the hero offers a conversation with a trip designer: three short promises with yellow ticks, the message people will send drawn as a WhatsApp bubble, and "Start this chat" on the brand yellow, like every main button (email when no WhatsApp number is set). Chosen from four designs and four variations of the chosen one (option B, with the yellow ticks of option A). The promises are draft copy; "small group" from the reference was left out because the website presents private trips only (fixed departures are still an open decision).

## Journey page layout test (owner request, 18 December 2026; not decided)

A copy of every journey page at /journeys/[slug]/v2, hidden from search (noindex, canonical to the real page) and linked nowhere, to compare a different layout: the Overview and Itinerary at full width; the Overview with the journey's paragraphs and "Why we've paced it this way" as a quote on the left and two photos (the first experience photos, with their names) on the right; Who it's for and the pacing points are removed, and Moments you'll remember is its own full-width section after the Overview (18 December 2026): a card per moment with a photo, then its title (semibold, smaller than a section title) and a line of description (no numbers), three to a row, moved along by "Next moment" or a swipe. Moments have no photo of their own in the admin yet, so the journey's photos stand in one each and the rest show a labelled "Photo to add" slot; the description is sample text for now, and the owner will add a photo and a line per moment to the database later (a database field, still to be approved); the trip card replaced by a bar at the foot of the screen (journey, price, Talk to us, Plan this trip) that appears after the hero and steps aside at the closing section. After the Overview, "at a glance" follows the owner's reference (18 December 2026): fact tiles (length, way to travel, stays, start, end, pace, best time, flexibility, region) beside a price card with Plan this trip and the business phone and hours, the same block as v3; the reference's "View dates and reserve your slot" and GST line are left out because the website presents private trips only and the price shown is the journey's own. The sections below the Itinerary are unchanged. The real journey page is unchanged until the owner chooses; the losing version is then removed.

A third version, /journeys/[slug]/v3 (also hidden, 18 December 2026), follows the owner's reference wireframe section by section in NoRush type, colours and sizes: a hero with photos changed by arrows or dots (never on a timer), the talk strip, the Overview with two photos, "at a glance" facts beside the price card, highlights, the days as cards, included and not, before you go as cards with the visa rules, traveller stories, stays, getting around, photos, the enquiry form, our story, other journeys and questions. Parts with no content in the admin (stay photos, vehicles, the founder video, kilometres and hours per day) show labelled empty slots rather than invented content; departure dates are left out because the website presents private trips only, so the wireframe's "Save me a seat" is the existing enquiry form. Like the wireframe, the page sits on Mist and each section is a white box with rounded corners and a thin Cloud line (the plan section is pale yellow); facts inside the boxes are Mist tiles (owner's choice, 18 December 2026).

## Journey page: moments as cards, the trip card hands over to a bar at the Itinerary (owner decision, 23 December 2026)

The journey page keeps its current layout, with two changes taken from the v2 test. "Moments you'll remember" in the Overview becomes photo cards (a photo above each moment's title, two in view, "Next moment" or a swipe) instead of a numbered list. The trip card stays beside the Overview unchanged and stops where the Itinerary starts; from there the Itinerary and all later sections run full width, and v2's bar at the foot of the screen (journey, length and pace, price, Talk to us, Plan this trip) takes over until the closing section. Moments have no photo of their own in the admin yet, so the journey's photos stand in (experiences first, then the destination and hero), repeating when there are fewer photos than moments. A photo per moment needs a database field, still to be approved. The v2 and v3 test pages are not chosen, and were removed on 25 December 2026 before the push to production.

## Journey page: a photo gallery after Experiences (owner decision, 23 December 2026)

"Photos / from the journey" follows Experiences, with Photos in the section menu: one large photo with thumbnails under it (design D, chosen from four: a mosaic grid, a filmstrip row, taped postcards, and the large photo with thumbnails). It opens full screen and never moves on its own. No gallery field is added to the admin: it shows the journey's existing photos (the hero, the experiences' photos and the destination's) and is left out when there are fewer than three, so for now only Japan shows it.

## Admin: duplicate a tour (owner request, 23 December 2026)

A tour's edit page has a Duplicate button (for staff who can edit content). It makes a new tour with all of the original's content: text, itinerary, route, notes, questions, price, photos, experiences, stays and destination. The title gets "(copy)", the web address the first free one ending in -copy (then -copy-2 and so on), the next journey number, not featured, and no review date. The copy is always a draft, so it stays off the website until someone publishes it, and the admin opens it with a note to change the title and web address first. The rule lives in the domain (copyOfTour); the copy is created as a draft and then saved with the existing save_tour transaction, so no database change was needed. This is the admin copying a Tour; it is not the CRM's FIT Trip cloned from a Tour, which is still parked.

## Itinerary day details (owner decisions, 23 December 2026)

Each itinerary day can now have, besides its title, place and description: a subtitle, one photo from the media library, the distance and the travel time (short text, so "4–5 hrs" works), the altitude in metres (the website also shows feet), where the night is spent and the meals (Breakfast, Lunch, Dinner tick boxes, stored as B, L, D). All are optional. The stay is one text field that suggests the names in Accommodations as you type and also takes a new name; a new name is kept on that day only and is not added to Accommodations. On the journey page an open day shows the subtitle, the description, the facts and the photo; anything empty is left out.

Database: migration 20261223100000_itinerary_day_details adds the columns to itinerary_days and replaces save_tour (same signature) to save them. Apply it to production with `supabase db push` before deploying the code that uses it (runbook §8). A day's photo counts as a use of that image in the media library.

Also fixed in the admin: the first keystroke typed into a row field (itinerary days, qualities, seasons and other row lists) was lost, because marking the form as changed re-rendered it mid-keystroke; that mark is now made just after.

## Departures: worked-out end date, group size and a bookings counter (owner requests, 25 December 2026)

Amends ADR-014. A departure's end date is optional: left empty, it is the start date plus the tour's length minus one day, and the form shows the result as you type ("Ends on 12 Jul 2027 (9 days)"). A typed end date overrides it. A stored end date that matches the tour's length counts as worked out, so changing the start date moves it too.

A departure now has a minimum group size (optional), a maximum group size (the former "Places", optional, up to 99) and a Booked count with − and + buttons. The count is kept by hand: online bookings do not exist yet (Phases 13–14 are parked), and when they arrive the count can be derived from them. The minimum cannot exceed the maximum, and bookings cannot exceed the maximum; the database checks both too. The Departures list shows "2 / 10 · 8 left" ("Full" at the maximum) and "Needs 3 more to run (min 5)" or "Minimum reached". The status (scheduled, closed, cancelled) is still set by hand; a full departure is not closed automatically. Departures stay non-public.

Database: migration 20261225100000_departure_group_size adds min_group_size and booked_count to departures. Apply it to production with `supabase db push` before deploying the code that uses it (runbook §8).

## Journeys page: a journey finder, and "Customise for your group" (owner decisions, 25 December 2026)

The Journeys page becomes a place to choose a journey. Under the title, "How to find your journey" explains the page in four numbered points (DRAFT copy). Then a filter panel above the journey cards:

- How you travel: Group departures (tours sold as FIXED_DEPARTURE) and Private journeys (tours sold as FIT). A tour sold both ways appears under both.
- Length: Up to 6 days, 7–10, 11–14 and 15+ days.
- Region: the destinations of the published journeys (shown only when there is more than one).
- Type: a new list of seven types, set per tour in the admin (Basics, "Type of journey", any number): Culture & heritage, Nature & landscapes, Adventure & road trips, Wildlife, Food & local life, Wellness & slow stays, Family. Only types that a published journey uses are offered.

Choices in one group widen the results (or); choices in different groups narrow them (and). The filters are kept in the address (for example ?travel=group&type=nature), so a filtered list can be shared. The result count is announced to screen readers; when nothing matches, the page offers Clear filters and Plan your own trip. Each card shows a pill for how it travels (Private journey, Group departure or Group or private). In the admin the selling modes now read "Private journey (FIT, any dates)" and "Group departure (fixed dates)".

This ends the website's "private trips only" position (decision log, 18 December 2026, and open decision 11 in docs/05): group departures are now named in public. Departure dates, places left and booking are still not shown; departures stay non-public (ADR-014), and a group departure is enquired about like any journey.

Every journey card, and the trip card on the journey page, has "Customise for your group". It opens Plan your trip with that journey chosen (/plan-your-trip?journey=…&customise=1), titled "Customise it / for your group.", and the first step asks "What would you like to change?" (optional, any of: Make it longer, Make it shorter, A slower pace, Upgrade the stays, Add or swap places, Just our own group). The enquiry is stored as a customisation, with the changes chosen. This is an enquiry, not a FIT Trip: cloning a Trip from the Tour stays in the parked CRM phases. Customisation enquiries have no admin view and no email alert yet; they are in the database only, like every enquiry today.

Database: migration 20261225110000_journey_finder adds tours.tour_types, trip_requests.customise and trip_requests.customise_changes (each list checked against its allowed values), and replaces save_tour and submit_enquiry with the same signatures and grants. submit_enquiry stores customise only when the enquiry names a journey. Apply it to production with `supabase db push` before deploying the code that uses it (runbook §8). Until types are set in the admin, the Type filter is hidden.

### Revised the same day: the reference layout (owner decision, 25 December 2026)

The owner did not like the pill rows and asked for a panel like their reference (a filter card with type buttons, drop-down fields and range sliders). The page title section ("Fewer stops. More of each place.", with its breadcrumb and lead) is removed; "How to find your journey" opens the page, smaller, as its title. The filter card now has: How you travel (All journeys, Group departures, Private journeys), Search, Region, Travel month, Type, Pace, Price from (two-thumb slider) and Length (two-thumb slider, replacing the day ranges), with the count. Choices are one per field; every field narrows the list.

- Pace stands in for the reference's Difficulty level: tours have a pace and no difficulty. A difficulty field would be a new database field, not approved.
- Travel month is read from each journey's Best time text (domain: bestMonths). Months and ranges ("June – September", wrapping the year) are read directly; season names ("Spring · Autumn") through the primary destination's seasons; "Any" or "Year-round" means every month. A journey whose best time names no month or season is left out when a month is chosen, and only months some journey covers are offered. No database change.
- Price from uses the tour's existing indicative price, compared in whole units of the currency most journeys use; a journey without a price drops out only once the price slider is narrowed.

## Hotel collector agent and staff-only hotel research (owner decision, 25 December 2026)

Claude Code has a project command, /hotel-collector. Its instructions, save script and hotel records live in agents/hotel-collector; SKILL.md is copied to .claude/skills/hotel-collector so that Claude Code offers the command. Given a hotel's name, it researches the hotel, writes a record file and saves it to the local database: a place to stay in Accommodations (name, location, description, destination) and a private research record (rooms, ratings, good and bad points, amenities, contacts, up to ten photo links with their usage rights, notes). Saving a hotel again refreshes the research only; what was edited in Accommodations is kept. The save script works through the local Supabase container and cannot reach production.

The research is for staff. It shows read-only as "Hotel research" on the place to stay's page in the admin, to content editors only, and has no public access. The research copies of the photos are kept in private storage, because most photos still need the hotel's permission. Ratings are a dated snapshot and are not shown on the website. Nothing changes on the public website, and the Stay by stay section stays removed.

Database: migration 20261225120000_accommodation_research adds the accommodation_research table (additive; deleting a place to stay deletes its research). Apply it to production with `supabase db push` before deploying the admin code that reads it (runbook §8).

Photos are saved too (owner decision, the same day). After saving the hotel, the script downloads its photos (up to ten per run) to ~/Downloads/NoRush Hotels/<record id>/ on the owner's Mac and saves the same files with the hotel, so a place to stay can hold several pictures. Allowed sources: photos supplied by the owner or the hotel, Wikimedia Commons, and the hotel's own website; never booking sites, Google or Tripadvisor. They are for staff review until the hotel gives written permission. The admin shows them in "Hotel research" with caption, credit and usage rights, through signed URLs that expire after 30 minutes; a photo that was not saved shows as a link. Saving again adds no duplicates and removes nothing.

Database: migration 20261225130000_accommodation_photos adds the accommodation_photos table and a private Storage bucket, "hotel-research" (JPEG, PNG, WebP or AVIF, 20 MB each), both readable by content editors only and written only by the save script (additive). Deleting a place to stay deletes its photo rows, but its files stay in the bucket. Apply it to production with `supabase db push` before deploying the admin code that reads it. The script saves to the local database only, so hotels and photos saved there do not appear in production.

Pictures also go to the media library (owner decision, the same day). The agent downloads the photos, looks at each one and writes its alt text; the script then adds them to the local media library in Hotels / <hotel's short name>, creating the folder if needed, as WebP with the admin's own settings. The credit names the hotel, and for a free licence also the author and licence. Each picture is added once: saving the hotel again keeps alt text, credits and folders edited in the admin and does not bring back a deleted picture. No picture is attached to a tour, destination, page or the place to stay's own image. Files and details in the media library are publicly readable by link, so hotel pictures must not be copied to the production library before the hotel gives written permission.

Database: migration 20261225140000_accommodation_photos_media adds media_id and media_added_at to accommodation_photos (additive). Apply it to production together with the two migrations above.

Later the same day the owner found the filter card too big. "How you travel" now sits alone just above the results, and the page splits below it: the other filters in a column on the left (behind a "Filters" button on phones), the journeys on the right, two across.

## Destination places: one photo each (owner request, 25 December 2026)

- Each "Places worth time" row in the admin destination form (Places & journeys tab) has an optional photo, chosen from the media library like an itinerary day's photo.
- Stored as `destination_places.media_id` (migration `20261225150000_destination_place_photos.sql`, which also replaces `save_destination`); deleting the photo from the library leaves the place without one.
- The destination page's place cards show the photo; a place without one keeps the blank photo area.
- The media library lists the use as "Destination (place name)".
- The destination creator keeps a place photo chosen in the admin when it updates a destination, for a place of the same name.

## Phone bottom bar: always in view, a little shorter (owner decision, 25 December 2026)

- The phone bottom bar no longer slides away while scrolling; it stays in view.
- Less space above the icons, so the bar is shorter (72px on an iPhone 13, before the home indicator).
- Its height is shared as `--tab-bar-h`: the journey page's trip bar sits just above it, and the page's bottom space and the home hero's end text follow it.
