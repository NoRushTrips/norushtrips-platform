NoRush Claude Implementation Playbook — v1

Purpose
This playbook translates the NoRush Master Product & Technical Blueprint into an execution sequence for Antigravity IDE with Claude acting as coding agent.

Core rule
Claude must treat the architecture documents in /docs as source of truth.
Do not introduce a new framework, database, ORM, CMS, auth provider, workflow engine, or architectural pattern without explicitly proposing the change first.

WORKING METHOD

For every phase:
1. Read the relevant architecture/spec documents first.
2. State the implementation plan before editing code.
3. Make only the changes required for the current phase.
4. Run the project and relevant checks.
5. Fix errors before stopping.
6. Summarize files created/changed.
7. Record architectural decisions in /docs when a decision is made.
8. Do not move to the next phase automatically.

Use small, testable milestones.
Do not attempt to build the website, CMS, CRM and booking engine in one pass.

PHASE 0 — PROJECT GUARDRAILS

Objective
Prepare Claude to work consistently inside the NoRush architecture.

Claude Prompt
Read all documents inside /docs before making any code changes.

Treat them as the architectural source of truth.

Before implementing anything:
- summarize the approved stack
- summarize the repository structure
- identify any contradictions or missing prerequisites
- list the exact changes you intend to make in this phase

Do not add dependencies yet.
Do not change architecture.
Do not implement features.

Output only:
1. architecture summary
2. proposed implementation sequence
3. questions/blockers, if any

Acceptance criteria
- Claude correctly identifies Next.js, TypeScript, Tailwind, Supabase, Vercel, Trigger.dev and Resend.
- Claude understands modular-monolith architecture.
- Claude understands Tour is internal and Journey is customer-facing.
- Claude does not suggest Sanity, Prisma or a second backend.

PHASE 1 — REPOSITORY FOUNDATION

Objective
Create the monorepo/project structure without business features.

Target structure

apps/
  web/
  admin/

packages/
  database/
  domain/
  ui/
  auth/
  pricing/
  quotations/
  workflows/
  integrations/
  analytics/

docs/
agents/

Claude Prompt
Set up the NoRush repository foundation according to the approved architecture.

Requirements:
- Next.js + TypeScript
- Tailwind CSS
- apps/web
- apps/admin
- shared packages as defined in the architecture
- workspace configuration
- root lint/typecheck/build scripts
- environment variable conventions
- .env.example files where appropriate
- README instructions for local development

Do not implement domain features.
Do not connect Supabase yet beyond placeholders/config scaffolding.
Do not add unapproved frameworks.

After implementation:
- run lint
- run typecheck
- run build for web and admin
- fix all errors
- summarize the final repository tree

Acceptance criteria
- web app runs locally
- admin app runs locally
- shared packages resolve correctly
- root scripts work
- no business logic yet
- no unapproved dependencies

PHASE 2 — DESIGN SYSTEM FOUNDATION

Objective
Translate the approved NoRush brand system into reusable code.

Design tokens

Colours
Mist #EEF2F1
White #FFFFFF
Cloud #D8DEE3
Ink #1D2430
Dusk #4E5664
Terracotta #C8664A
Terracotta Deep #A9503A

Typography
Outfit — single family: Light (300) headlines, Regular (400) body/UI, Medium (500) buttons and labels
Type scale: Display 84 · H1 56 · H2 40 · H3 26 · Body L 19 · Body 16 · Small 13 · Eyebrow 13

Brand principle
Calm, airy and contemporary (direction C4)
Generous whitespace, 8 px spacing rhythm
White cards on Mist with thin Cloud borders
Minimal/no shadows
Corners: 14 px buttons, 12 px inputs, 18 px cards/images, pills for tags and the pause CTA
Terracotta used sparingly; Terracotta Deep for accent buttons/text
Plan Your Trip uses the pause button (‖); other primary buttons are Ink with white text

Claude Prompt
Implement the NoRush design system in packages/ui and apps/web.

Create:
- design tokens
- typography scale
- spacing scale
- container widths
- section spacing
- buttons
- links
- eyebrow labels
- headings
- body styles
- metadata styles
- dividers
- image aspect-ratio utilities
- accessible focus states

Use Outfit for all text (Light for headings, Regular for UI/body).
Build the pause-button CTA (Plan Your Trip) as a reusable component.

Do not build pages yet.
Do not create page-specific CSS.
The goal is a reusable design system.

Create a temporary internal style-preview page that demonstrates every primitive.

Run the app and verify desktop and mobile rendering.

Acceptance criteria
- all approved colours are tokens, not scattered hex values
- typography is reusable
- button variants are defined centrally
- spacing feels editorial, not SaaS-like
- corner sizes follow ADR-007; pills only for tags and the pause CTA
- style-preview page demonstrates all primitives

PHASE 3 — PUBLIC SITE SHELL

Objective
Build the reusable shell shared by public pages.

Navigation
Destinations
Journeys
Ways to Travel
About
Plan Your Trip

Claude Prompt
Build the public NoRush website shell using the existing design system.

Create reusable:
- Header
- desktop navigation
- mobile navigation
- Footer
- page container
- section wrapper
- primary CTA
- secondary CTA

Navigation:
Destinations
Journeys
Ways to Travel
About
Plan Your Trip

Ways to Travel has only:
- Family Journeys
- Couples & Celebrations

Do not add Journal.
Do not add hotels as a top-level navigation item.

Use semantic HTML and accessible navigation.

Acceptance criteria
- header/footer reused across routes
- mobile navigation works
- no duplicated page shell markup
- correct NoRush visual language

PHASE 4 — JOURNEY CARD COMPONENT

Objective
Build the first core commercial component before full pages.

Canonical Journey Card fields
hero image
duration / pace badge
journey number
geography
best season
title
2–3 line description
pacing summary
CTA arrow

Claude Prompt
Build a reusable JourneyCard component based on the approved NoRush Journey Card specification.

The component must accept typed structured data.

Required fields:
- title
- slug
- journeyNumber
- geography
- duration
- paceLabel
- bestSeason
- shortDescription
- pacingSummary
- heroImage

Example:
Japan, Unhurried
10 Days · Easygoing
Tokyo 4N • Hakone 2N • Kyoto 4N

Requirements:
- accessible image alt text
- responsive layout
- reusable on homepage, journey listing and destination pages
- no business logic inside the component
- no hardcoded Japan-specific text

Create a component preview with at least three mock journeys.

Acceptance criteria
- one canonical JourneyCard implementation
- component is data-driven
- visual hierarchy matches approved reference
- mobile behaviour works cleanly

PHASE 5 — HOMEPAGE V1

Objective
Implement the approved homepage using reusable components and mock structured data.

Approved section sequence
1. Hero
2. Brand idea
3. Featured Journeys
4. The NoRush Way
5. Destinations
6. Ways to Travel
7. Editorial “another night” statement
8. About teaser
9. Final CTA

Claude Prompt
Build the NoRush homepage according to the approved homepage structure and design reference.

Do not treat the reference screenshot as an image.
Recreate the layout using semantic HTML, React components and Tailwind.

Use existing shared components.
Use the canonical JourneyCard for Featured Journeys.

Approved hero:
Headline: Time well travelled.
Supporting copy:
Thoughtfully paced journeys that give you more time to experience a place — and less reason to rush through it.
Primary CTA: Plan Your Trip (pause button)
Secondary CTA: Explore Journeys

Approved editorial statement:
Sometimes, the best thing we can add to your itinerary is another night.

Do not introduce new page sections.
Do not add search, promotions, newsletter popups or generic OTA features.

Use mock structured data for now.
Do not connect the database yet.

Acceptance criteria
- page visually follows approved direction
- all sections responsive
- JourneyCard reused
- no page-specific duplicate primitives
- Lighthouse/accessibility issues are reasonable and documented

PHASE 6 — JOURNEY DETAIL TEMPLATE

Objective
Build one reusable Journey Detail template.

Canonical sections
Hero
At a glance
Overview
Highlights
Why this journey / pacing
Route
Day-by-day itinerary
Experiences
Stays
Ways to make it yours
Indicative price
Good to know
Plan This Journey CTA

Claude Prompt
Build a reusable Journey Detail page template for /journeys/[slug].

Use structured mock data first.

Important:
- this is a template, not a hardcoded Japan page
- Japan, Unhurried should be one mock record used to validate the template
- all sections should render from typed data
- Plan This Journey must preserve the current Journey context for the future enquiry flow

Do not connect CRM yet.
Do not create quote logic.

Acceptance criteria
- one dynamic template
- typed Journey model
- Journey-specific sections data-driven
- CTA carries journey identifier/slug
- responsive desktop/tablet/mobile implementation

PHASE 7 — DESTINATION TEMPLATE

Objective
Build one reusable Destination page.

Canonical sections
Hero
Destination overview
NoRush point of view
Key qualities
When to go
Recommended Journeys
Regions / places worth time
Plan Your Trip CTA

Claude Prompt
Build a reusable Destination page template for /destinations/[slug].

Use structured mock data.
Japan should be used only as the validation example.

The page must answer:
“How does NoRush think this destination is worth experiencing?”

Do not turn the page into a generic tourism directory.
Use the canonical JourneyCard for recommended journeys.

Acceptance criteria
- one Destination template
- JourneyCard reused
- mock destination data separated from UI
- mobile responsive

PHASE 8 — REMAINING PUBLIC PAGES

Objective
Complete the public V1 surface.

Pages
/journeys
/destinations
/ways-to-travel/family
/ways-to-travel/couples-celebrations
/about
/plan-your-trip

Claude Prompt
Implement the remaining public V1 pages using the existing NoRush component system.

Rules:
- do not create a new visual system for these pages
- reuse existing typography, spacing, cards and CTA patterns
- Ways to Travel must remain limited to Family Journeys and Couples & Celebrations
- no Journal
- no hotel directory
- no generic search-engine style filtering

Acceptance criteria
- complete launch navigation
- consistent visual system
- no duplicated components where shared components are appropriate

PHASE 9 — SUPABASE FOUNDATION

Objective
Introduce the real data layer only after the public templates are stable.

Claude Prompt
Connect the project to Supabase according to the approved architecture.

Set up:
- local Supabase workflow
- migrations
- generated TypeScript database types
- environment configuration
- authentication scaffolding
- storage bucket scaffolding
- RLS baseline

Do not build the entire schema in one migration.

Start with the content/product domain:
- destinations
- tours
- itinerary_days
- experiences
- accommodations
- media_assets
- departures
- relevant join tables

Internal entity name remains Tour.
Public application may expose it as Journey.

Use UUID primary keys unless the architecture explicitly requires otherwise.
Use timestamps consistently.
Use proper numeric/decimal treatment for money later.
Do not use floating-point money fields.

Acceptance criteria
- repeatable local migrations
- generated types
- RLS baseline
- web can read published records only
- admin/authenticated flow can be expanded later

Decisions for this phase: ADR-008 (data access), ADR-009 (project location), ADR-010 (money), ADR-011 (AEO/GEO fields).

PHASE 9A — SEARCH & AI DISCOVERABILITY

Objective
Make public pages easy for search engines and AI answer engines to understand and cite (ADR-011).

Claude Prompt
Generate discoverability output from the structured content fields added in Phase 9.

Create:
- schema.org JSON-LD: Organization, WebSite, TouristTrip (journeys), Place / TouristDestination (destinations), FAQPage, BreadcrumbList, Offer (indicative price)
- page metadata from SEO fields with sensible fallbacks, canonical URLs and share images
- sitemap.xml from published records
- robots.txt, including the AI-crawler policy agreed with the owner
- llms.txt summarising the site
- redirects served from the redirects table

Acceptance criteria
- structured data validates
- every published page has a title, description and canonical URL
- sitemap lists only published pages
- AI-crawler policy is explicit

PHASE 10 — CMS / ADMIN FOR CONTENT

Objective
Replace mock Journey/Destination data with managed content.

Claude Prompt
Implement the first NoRush admin content modules.

Modules:
- Destinations
- Tours/Journeys
- Itinerary Days
- Experiences
- Accommodations
- Media
- Departures

Publishing lifecycle:
Draft
Review
Published
Archived

Requirements:
- public website reads published records only
- admin edits operational records
- do not expose raw operational tables to anonymous clients
- public rendering should use controlled queries/server-side access
- preserve the existing public page templates

Acceptance criteria
- user can create/edit/publish a Tour
- published Journey appears on public site
- draft Journey does not appear publicly
- content changes do not require code edits

PHASE 11 — PLAN YOUR TRIP / LEAD CAPTURE

Objective
Wire the public enquiry flow into CRM data structures.

Three-step flow

Step 1
Destination/Journey
Dates
Duration
Who is travelling
Traveller count

Step 2
Travel priorities
Pace preference

Step 3
Budget band
Departure city
Name
Mobile/WhatsApp
Email
Notes

Claude Prompt
Implement the Plan Your Trip enquiry flow.

Two entry modes:
1. blank enquiry from navigation
2. prefilled Journey enquiry from Plan This Journey

On submission:
- create or match Contact
- create Lead
- create TripRequest
- preserve source and Journey context

Do not create a Booking.
Do not modify the master Tour.
Do not create a Quote yet unless explicitly triggered by a later workflow.

Add validation, error handling and confirmation state.

Confirmation copy:
We’ve got it.
We’ll look at what you’ve shared and come back with how we think this journey could work best for you.

Acceptance criteria
- source attribution preserved
- journey context preserved
- no duplicate master Tour mutation
- clean server-side validation
- correct lead/trip request records created

PHASE 12 — CRM CORE

Objective
Build the operational lead-to-trip workflow.

Claude Prompt
Implement the CRM foundation using the approved domain flow:

Contact
→ Lead
→ Trip Request
→ Trip

Create:
- lead list
- lead detail
- assignment
- stages/status
- notes
- tasks/follow-ups
- conversion from qualified TripRequest into a customer-specific Trip

Critical invariant:
When a FIT Trip is created from a Tour, clone the relevant itinerary/content snapshot into the Trip.
Later edits to the master Tour must not alter the customer Trip.

Acceptance criteria
- lead lifecycle works
- customer Trip can be created
- Trip is independent from future Tour edits
- audit trail records important state changes

PHASE 13 — QUOTES

Objective
Implement the versioned quotation system.

Claude Prompt
Implement Quote and immutable QuoteVersion according to the approved architecture.

Rules:
- Quote is the logical commercial record
- QuoteVersion is immutable
- every material revision creates a new QuoteVersion
- never overwrite an issued QuoteVersion
- snapshots must preserve itinerary/pricing/terms at that version
- PDF is an export, not the source of truth

Create:
- quote list/detail
- create quote from Trip
- create new version
- compare/version history
- mark sent
- accept quote flow

Do not create Booking until an accepted QuoteVersion exists.

Acceptance criteria
- immutable version history
- accepted version identifiable
- historical quote remains unchanged after Trip/Tour edits

PHASE 14 — BOOKING / PAYMENTS FOUNDATION

Objective
Create bookings from accepted commercial terms.

Claude Prompt
Implement Booking creation from an accepted QuoteVersion.

Rules:
- Booking references accepted QuoteVersion
- commercial snapshot is locked
- booking may link to a Departure for fixed-departure sales
- FIT does not require a Departure

Add:
- Travellers
- PaymentSchedule
- Payments
- BookingServices scaffolding

Do not finalize invoice/voucher visual generation yet.

Acceptance criteria
- booking cannot be created from an unaccepted quote
- booking history is stable
- travellers and payments attach correctly
- fixed departure reference supported

PHASE 15 — SUPPLIER / COSTING FOUNDATION

Objective
Introduce supplier and costing structures without overbuilding.

Claude Prompt
Implement supplier and rate-card foundations.

Supplier types:
Hotels
DMCs
Transporters
Guides
Experiences

Support:
rates
validity
currency
payment terms
cancellation terms
commercial notes

Costing must support decimal/numeric money values.
Do not use floating point.

Do not expose supplier cost data publicly.

Acceptance criteria
- rates are date-valid
- costing can reference supplier rates
- public website cannot access private cost data

PHASE 16 — WORKFLOWS & EMAIL

Objective
Add reliable background processing only after core flows exist.

Claude Prompt
Integrate Trigger.dev and Resend according to the approved architecture.

Initial workflows:
- enquiry acknowledgement
- internal lead notification
- quote delivery
- booking confirmation
- payment reminder scaffolding

Do not add n8n.
Do not move core business logic into Trigger.dev jobs.
Jobs orchestrate reliable background work around the domain/application layer.

Acceptance criteria
- workflows are retry-safe
- emails are triggered by meaningful domain events
- application data remains source of truth

PHASE 17 — RESPONSIVE, ACCESSIBILITY & PERFORMANCE QA

Objective
Harden the public site after functional integration.

Claude Prompt
Perform a structured QA pass across the NoRush public website.

Review:
- desktop
- tablet
- mobile
- keyboard navigation
- focus states
- semantic heading structure
- image sizing
- Core Web Vitals
- accessibility
- broken routes
- loading/empty/error states

Do not redesign approved visual direction.
Fix implementation issues while preserving the brand system.

Acceptance criteria
- no obvious mobile breakpoints
- no horizontal overflow
- forms keyboard accessible
- images optimized
- acceptable performance baseline

PHASE 18 — PRODUCTION DEPLOYMENT

Objective
Deploy controlled V1.

Claude Prompt
Prepare the NoRush platform for production deployment.

Review:
- Vercel project configuration
- Supabase production environment
- environment variables
- database migrations
- RLS policies
- storage permissions
- email configuration
- error monitoring/logging
- deployment runbook
- rollback steps

Do not place secrets in source control.

Acceptance criteria
- reproducible deployment
- production migration process documented
- public site and admin environments clearly separated
- rollback procedure documented

AGENT STOP CONDITIONS

Claude must stop and ask before:
- adding a new database
- adding a new auth system
- adding an external CMS
- adding Prisma or another ORM
- introducing microservices
- adding n8n
- changing Tour/Trip/Quote/Booking invariants
- changing selling modes
- replacing Supabase
- replacing the approved design system
- creating business logic directly inside React UI components

DEFINITION OF DONE FOR EACH PHASE

A phase is not done because code was generated.

A phase is done only when:
- implementation matches the architecture
- code compiles
- relevant tests/checks pass
- the app runs
- errors are fixed
- new dependencies are justified
- changed files are summarized
- remaining issues are explicitly listed
- the next phase has not been started automatically

