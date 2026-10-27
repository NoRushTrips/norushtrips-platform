NoRush Master Product & Technical Blueprint — v1

Status: Integrated source of truth
Purpose: Merge the previously agreed Kora Journey technical architecture with the approved NoRush brand, website, product and customer journey decisions.
Date: 7 October 2026

01 — CORE ARCHITECTURE

Architecture style
Modular monolith.

Primary stack
Next.js + TypeScript + Tailwind CSS
Supabase PostgreSQL
Supabase Auth
Supabase Storage
Vercel
Trigger.dev for reliable background jobs
Resend for transactional email

Deferred / later
n8n and Cloudflare R2 remain optional later-stage additions, not part of the initial stack.

Core rule
Do not add a second CMS, database, auth layer or framework without an explicit architectural decision. In particular, NoRush will not introduce Sanity: CMS/content, CRM, sales and operations remain part of the integrated platform.

02 — PRODUCT VOCABULARY

Internal domain entity
TOUR remains the neutral master product entity in the backend.

Customer-facing language
JOURNEY is the public-facing term used across the NoRush website and customer communication.

Examples
Backend: Tour
Website: Journey
Backend: Tour selling mode
Website: How this journey can be booked

Selling modes
Only two selling modes exist:
FIT
FIXED_DEPARTURE

A private/custom group is still FIT regardless of group size.
A Tour may support FIT, FIXED_DEPARTURE or both.
No separate “private group” or “group tour” selling mode should be created.

03 — CORE DOMAIN MODEL

Content / Product
Destination
Tour
Itinerary
Itinerary Day
Departure
Pricing
Experience
Accommodation
MediaAsset

CRM / Sales
Contact
Lead
TripRequest
Trip
Quote
QuoteVersion
Booking
Traveller
PaymentSchedule
Payment

Operations / Commercial
Supplier
Supplier Rate / Rate Card
BookingService
Task
Communication
AuditLog
DomainEvent

Relationship principles
Destination → many Tours
Tour → many Itinerary Days
Tour → zero or many Fixed Departures
Tour → reusable Experiences / Accommodations / Media
FIT request → customer-specific Trip
Trip → Quote → immutable QuoteVersions
Accepted QuoteVersion → Booking
Booking → Travellers / PaymentSchedule / Payments / BookingServices

04 — NON-NEGOTIABLE DOMAIN INVARIANTS

Tour to Trip
A FIT Trip is cloned from the selected Tour and then becomes independent.
The Trip must never remain live-linked in a way that allows later Tour edits to alter an active customer trip.

Quotes
Quote is the logical commercial record.
QuoteVersion is immutable.
A new commercial change creates a new QuoteVersion; old versions are never overwritten.

Booking
Booking references the accepted QuoteVersion.
Acceptance locks the commercial snapshot that created the Booking.

Historical safety
Changes to master Tours, itineraries, supplier prices or content must never silently alter an already-issued quote or confirmed booking.
Trip / quote / booking snapshots preserve history.

Fixed departures
Fixed departures have dates, capacity, inventory and pricing.
A fixed-departure booking references the relevant Departure.
FIT has no required Departure.

05 — PUBLIC WEBSITE INFORMATION ARCHITECTURE

Launch navigation
Destinations
Journeys
Ways to Travel
About
Plan Your Trip

Not in launch navigation
Journal is intentionally excluded for V1.

Ways to Travel
Family Journeys
Couples & Celebrations

Routes
/
 /destinations
 /destinations/[slug]
 /journeys
 /journeys/[slug]
 /ways-to-travel/family
 /ways-to-travel/couples-celebrations
 /about
 /plan-your-trip

Page responsibilities
Destination page = the broader NoRush point of view on a country/region.
Journey page = a specific recommended Tour presented as a NoRush Journey.
Ways to Travel = discovery by traveller type.
Plan Your Trip = enquiry flow and conversion point.

06 — NORUSH PUBLIC PRODUCT MODEL

Each Journey should support structured fields suitable for both CMS administration and public rendering.

Core public fields
title
slug
journey_number
destination
regions
duration_days
locations
best_seasons
pace_label
pacing_summary
short_description
hero_image
featured
publish_status

Journey content
summary
why_this_journey
highlights
route
itinerary_days
experiences
stays
ways_to_tailor
indicative_price
good_to_know

Commercial / operational linkage
selling_modes
fixed_departures
pricing references
supplier / costing references are operational and not directly exposed publicly

07 — JOURNEY CARD — CANONICAL COMPONENT

Each Journey card should contain:
Hero image
Duration / pace badge
Journey number
Geography
Best season
Journey title
2–3 line description
Pacing field
CTA arrow

Example pacing treatments
3 Bases • No One-Night Stops
2 Lodges • Longer Stays
Tokyo 4N • Hakone 2N • Kyoto 4N

Future
Rush Score may later appear inside the Pacing field without requiring a component redesign.

08 — RUSH SCORE — PARKED PRODUCT CONCEPT

Purpose
Simple customer-facing indication of itinerary pace.

Scale
1–5.

Do not calculate using transit hours or physical activity.

Candidate inputs
Average nights per location
Location-change frequency
Share of one-night stays

Rush Score measures itinerary/logistical pace only.
Physical intensity should remain a separate concept if introduced later.

Revisit Rush Score when the Tour / Journey product model and backend calculation layer are implemented.

09 — DESTINATION MODEL

A Destination page should include:
Hero
Destination overview
NoRush point of view
Key destination qualities
Best time to visit
Recommended Journeys
Regions / places worth time
Plan Your Trip CTA

Destination pages should not become generic tourism directories.
Their purpose is to answer:
“How does NoRush think this destination is worth experiencing?”

10 — JOURNEY DETAIL PAGE

Canonical page sections
Hero
At a glance
Journey overview
Journey highlights
Why this journey / NoRush pacing
Route
Day-by-day itinerary
Experiences
Stays
Ways to make it yours
Indicative price
Good to know
Journey CTA: “Get a price for your dates” (formerly “Plan This Journey”; see decision log)

The public CTA should create or prefill a Trip Request rather than modify the master Tour.

11 — PLAN YOUR TRIP FLOW

Entry route A
Site-wide Plan Your Trip → blank enquiry.

Entry route B
Get a price for your dates (formerly Plan This Journey) → journey/tour is preselected and carried into the enquiry.

Suggested three-step flow

Step 1 — Trip basics
Destination / Journey
Travel dates
Trip duration
Who is travelling
Traveller count

Step 2 — Travel preferences
What matters most
Pace preference:
Take it easy
Balanced
See a little more

Step 3 — Practical details
Budget band
Departure city
Name
Mobile
Email
Free-text notes

Submission result
Contact / Lead
then TripRequest
then customer-specific Trip when qualified / progressed.

Core principle
Recommended first. Flexible where it matters.

12 — CMS & PUBLISHING

CMS is part of the NoRush admin platform, not an external CMS.

Publishing lifecycle
Draft
Review
Published
Archived

Public website reads only approved/published representations.
Operational/admin records must not be exposed directly to anonymous users.

Content admin modules
Tours
Departures
Destinations
Experiences
Accommodations
Media

Public web rendering is data-driven.
Do not hardcode Journey or Destination content into page components.

13 — CRM & SALES FLOW

Canonical flow
Contact
→ Lead
→ Trip Request
→ Trip
→ Quote
→ QuoteVersion
→ Booking
→ Travellers / Payments / Operations

CRM principle
The platform is the single source of truth for every enquiry.

Lead records should support
source
status / stage
assigned owner
traveller requirements
notes
follow-ups
communications
conversion to Trip / Booking

Enquiry sources should converge into one lead structure, regardless of whether the source is website, email, WhatsApp or manual entry.

14 — QUOTATIONS

Source of truth
Quote is web-native.
PDF is an optional export / delivery format, not the primary data store.

Versioning
Never overwrite issued commercial terms.
Every material revision creates a new QuoteVersion.

Quote snapshots may contain
Trip snapshot
Itinerary snapshot
Accommodation / service snapshot
Pricing snapshot
Terms / validity
Currency / exchange-rate metadata

Accepted QuoteVersion creates / anchors the Booking.

15 — SUPPLIERS, COSTING & PRICING

Suppliers may include
Hotels
DMCs
Transporters
Guides
Activities / Experiences

Supplier data can include
Rates
Validity
Payment terms
Cancellation terms
Currency
Commercial notes

Supplier costs / rate cards feed costing.

Pricing should support
validity periods
occupancy
plans
currencies
exchange-rate metadata

Money rule
Do not store monetary values using floating-point types.

16 — MEDIA & STORAGE

Initial media system
Supabase Storage is the source of truth.

Structured MediaAsset records should store metadata and file paths / references.

Use public/private bucket strategy as appropriate.
Private media uses signed URLs where required.

The website should use optimized delivery through the Next.js image pipeline.
Do not embed operational files directly in page code.

17 — AUTH, ROLES & PERMISSIONS

Authentication
Supabase Auth.

Authorization
Supabase Row Level Security plus application permissions.

Previously defined operating roles
ADMIN
CONTENT
SALES
TRIP_DESIGNER
OPERATIONS
FINANCE

Permissions should be granular.
For a solo MVP, roles may initially collapse operationally, but the architecture should preserve the domain separation.

Anonymous access
Published public content only.

18 — ADMIN MODULES

Dashboard
Tours
Departures
Destinations
Experiences
Accommodations
Media
Leads
Trips
Quotes
Tasks
Bookings
Travellers
Payments
Operations
Suppliers
Settings

The admin is an operational application, not merely a content editor.

19 — REPOSITORY / CODE ORGANISATION

Previously agreed structure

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

Request flow principle
UI
→ Server Action / API
→ Application Service
→ Domain
→ Repository
→ PostgreSQL

Avoid business rules living directly inside React components.

20 — PUBLIC UI COMPONENT SYSTEM

Reusable components should be created once and shared.

Core components
Header
Footer
Hero
JourneyCard
DestinationCard
SectionHeading
NoRushPrinciples
SeasonGuide
RouteOverview
ExperienceCard
StayCard
EditorialStatement
CTASection
PlanTripForm

Approved visual system (direction C4 — see 02_NORUSH_BRAND_SYSTEM.md and ADR-007)
Calm, airy and contemporary
Generous whitespace
Mist #EEF2F1
White #FFFFFF
Cloud #D8DEE3
Ink #1D2430
Dusk #4E5664
Terracotta #C8664A (decorative accent)
Terracotta Deep #A9503A (accent buttons/text)
Outfit as the single typeface (Light headlines, Regular body/UI)
Logo: nr monogram + “no rush” wordmark
Destination photography supplies most of the colour

Primary CTA
Plan Your Trip — the pause button (‖)

Journey CTA
Get a price for your dates →

21 — BRAND & PRODUCT PRINCIPLES THAT AFFECT CODE

Brand promise
Time well travelled.

Internal principles
Depth over coverage.
Experience before movement.
Recommended, not overwhelming.
Flexible where it matters.

Product impact
The platform should support curated recommended Tours rather than forcing every enquiry to begin from a blank custom itinerary.
FIT customization happens by creating a customer Trip from the recommended Tour, then editing the Trip independently.

22 — BACKGROUND JOBS & COMMUNICATIONS

Trigger.dev
Use for reliable background jobs and workflow steps that should survive request failures or long execution.

Resend
Use for transactional email.

Likely workflow categories
enquiry acknowledgements
internal lead notifications
quote delivery
quote reminders / expiry workflows
booking communication
payment reminders
operational tasks

n8n
Deferred; do not introduce into V1 unless there is a specific integration use-case.

23 — INVOICE & VOUCHER

Design is intentionally deferred until backend / operations implementation.

Reason
Invoices and booking vouchers will be dynamically generated and depend on the final data model for:
booking
traveller
services
tax
payment
confirmation
supplier references

They should inherit the NoRush design system but functionality / data structure comes first.

24 — WHATSAPP

WhatsApp Business branding and integration are on hold for now.

The architecture should allow WhatsApp to become an enquiry / communication source later without creating a parallel CRM record type.

25 — DEVELOPMENT WORKFLOW IN ANTIGRAVITY + CLAUDE AGENT

Claude should treat this blueprint as an architectural source of truth.

Do not ask Claude to recreate approved screenshots as one-off hardcoded pages.
Screenshots are visual references.

Build in layers:
1. Project / repository foundation
2. Design tokens and global typography
3. Shared UI primitives
4. Header / footer
5. Journey Card
6. Homepage
7. Journey Detail template
8. Destination template
9. Ways to Travel pages
10. About page
11. Plan Your Trip flow
12. CMS/admin integration
13. CRM / enquiry flow
14. Quote / booking modules
15. Responsive and accessibility QA

For each visual reference:
Recreate the design using semantic HTML, reusable React components and Tailwind.
Do not embed screenshots into production pages.
Do not duplicate components page by page.

26 — RESPONSIVE PRINCIPLES

Approved desktop designs are art direction, not fixed screenshots.

Responsive behaviour should preserve:
whitespace
editorial hierarchy
image quality
clear CTAs
readability

Example
Journey card grids may move from four columns → two columns → one column / controlled mobile layout.

Do not simply shrink desktop screens.

27 — AUDITABILITY

Use audit_logs and domain_events for important business changes.

High-value audited actions include:
publish/archive content
lead assignment/stage changes
Trip changes
QuoteVersion creation
quote acceptance
Booking creation/status changes
payment changes
supplier/commercial changes

28 — ARCHITECTURAL GUARDRAILS FOR CLAUDE

Do not introduce:
another database
another auth system
Sanity or another external CMS
Prisma or another ORM solely for convenience without explicit approval
n8n in V1 without a defined need
a separate backend microservice for each module
hardcoded Journey data
mutable quote versions
live-linked Tour edits that change an existing Trip
business rules inside presentation components

When a change appears to contradict this blueprint:
stop and propose the change before implementing it.

29 — CURRENT OPEN ITEMS

Database schema implementation details and migrations.
Exact public-content projection strategy.
Exact lead pipeline stages.
Exact quote/pricing UI.
Rush Score formula and thresholds.
Payments gateway.
WhatsApp integration timing.
Invoice/voucher generation implementation.
Final analytics/tracking implementation.

These should be resolved within the architecture above rather than by introducing parallel systems.

Resolved decisions (monorepo tooling, version baselines, lint/format/test tooling, agents/ folder, web/admin deployment, repository housekeeping) are recorded in 03_NORUSH_DECISION_LOG.md.

30 — SOURCE-OF-TRUTH RULE

This document is the integrated NoRush product and technical blueprint.

Where older Kora Journey documents conflict only on brand naming, NoRush terminology and current product decisions supersede them.
Where older Kora Journey technical architecture does not conflict with current NoRush decisions, it remains valid and should be preserved.

