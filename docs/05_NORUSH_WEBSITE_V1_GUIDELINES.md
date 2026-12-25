# NoRush Website V1 — Design Guidelines

Living document · 30 November 2026 · Status: **draft for owner approval**

This document defines the look, voice and page structure of the redesigned public website (V1). It was written from the approved V1 prototypes after a UI audit of all three pages.

**Visual reference.** The prototypes live outside this repository in `~/Documents/Latest/No Rush V1/`:

| File | What it shows |
| --- | --- |
| `index.html` | Home page |
| `tour.html` | Journey page (Harbour and Hills, Italy) |
| `how-norush-is-different.html` | How NoRush trips are different (on the website, a section of About: `/about#different`) |

The prototypes use sample content. In the build, all content (journeys, days, prices, stays, FAQs, stories) comes from the database and the admin. These guidelines govern presentation only.

---

## 1. Scope and precedence

- **Applies to:** the public website, `apps/web`.
- **Replaces, for the website only:** the visual identity and website direction in `02_NORUSH_BRAND_SYSTEM.md`. That covers the Mist, Ink and Terracotta palette, website direction C4 and the master tagline on the website. It also replaces the visual and copy decisions for the homepage and journey page in `03_NORUSH_DECISION_LOG.md`.
- **Does not change:**
  - the architecture and invariants in `00_NORUSH_MASTER_BLUEPRINT.md`
  - the data model
  - the admin application's look
  - real facts: contact and legal details, prices
- **Order of authority:** the owner's explicit instruction comes first, then this document, then the brand system for anything not covered here.
- **The design-taste-frontend skill is not used for the website.** It was tried on the journey page on 27 November 2026 and the owner preferred this direction.

---

## 2. Brand and voice

**Name and line**
- The name is NoRush Trips, written as NoRush in running text.
- The home hero line is **"Unrushed trips."**, with the subline "Go to fewer places. Stay longer in each."
- The tagline is **"Unrushed trips."** everywhere: hero, page title, footer, About (owner decision, 1 December 2026). "Time well travelled." is retired.

**Logo**
- The road-N mark plus the wordmark "NoRush Trips".
- The mark is always **yellow**, including on the white navigation.

**Voice**
- Clear, direct and unemotional.
- Short headline, longer subline.
- Say the fact, not the feeling: "Four nights in Vernazza, six in Val d'Orcia", not "an unforgettable escape".
- No virtue words about ourselves: honest, actually, simply, genuine.
- No exclamation marks, no puns in headings.

**Fixed wording**

| Use | Never |
| --- | --- |
| unpack **less** | unpack once (another brand's slogan) |
| **our trip designers** | a named person, "experts", "agents" |
| private trip, just your people | group, small group, join others |
| Journey (customer-facing) | Tour (internal only) |

**Calls to action**
- **Plan this trip** on a journey page: in the trip card, the phone price bar and the journey close.
- **Plan your trip** everywhere else: in the navigation and on the home and other pages.
- **Talk to us** is the secondary action, always worded this way. "Our trip designers" appears in the heading or text beside it, not in the button.
- A button is a verb plus what you get. Never use "Learn more" or "Click here".

**Proof**
- No invented testimonials, quotes, ratings or figures on the live site.
- The stories section is hidden until real stories exist in the admin.

---

## 3. Colour

Colours are set as tokens. Use presets only: no open colour picker in the admin.

| Token | Value | Use |
| --- | --- | --- |
| `--yellow` | `#FFC533` | primary buttons, the logo mark, open-state accents (itinerary number and arrow), handwritten-note tape |
| `--yellow-tint` | `#FFF6DC` | soft backgrounds: other-journeys band, journeys band |
| `--pine` | `#123232` | closing section background, secondary button outline, focus ring |
| `--dark-2` | `#1D4342` | second panel of the closing section |
| `--ink` | `#0E1E1E` | **all running text** and headings |
| `--ink-soft` | `#566564` | small secondary details only: breadcrumbs, "per person, 2 sharing", fact labels, captions |
| `--caps` | `#5F6B6A` | small spaced capitals (5.5:1 on white) |
| `--mist` | `#F3F5F4` | hover bands, quiet fills |
| `--line` | `#DDE3E1` | hairlines between rows and sections |
| `--mustard` | `#876500` | the price asterisk and other small accent text on white |
| `--yes` | `#2F7D4F` | the tick for included items only |
| `--no` | `#B8432F` | the dash for not-included items only |
| `--dark-text` | `#D6E0DD` | running text on pine |

**Rules**
- Yellow buttons on white, a pine closing section with white buttons.
- Running text is never grey. Grey is only for short secondary details.
- Never put yellow on white for small text. The open-day arrow is an accepted exception, chosen by the owner, even though its contrast is low. So are the large yellow numbers in the numbered lists of destination and journey pages, which are decorative (owner decision, 17 December 2026).

---

## 4. Typography

**Faces**
- **Plus Jakarta Sans**, weights 400, 500, 600 and 700, for everything; 800 only for the section titles on destination and journey pages.
- **Caveat 600** for handwritten touches only: photo notes, the itinerary move note, the trip-card sign-off "Your dates. Your pace.", the questions box line.
- Never a third family.

**Scale**

| Role | Size | Weight | Notes |
| --- | --- | --- | --- |
| Home hero line | `clamp(3.4rem, 8.6vw, 7.5rem)` | 700 | home hero only; tracking −0.055em |
| Hero statement (scroll end) | `clamp(2.5rem, 6vw, 5rem)` | 700 | home hero only |
| Page title, `--fs-h1` | `clamp(2.7rem, 5.2vw, 4.6rem)` | 700 | journey and inner pages |
| Feature heading, `--fs-feature` | `clamp(2.1rem, 3.8vw, 3.4rem)` | 700 | home sections, "Other slow journeys", closing section |
| Section title, destination and journey pages | 44px, 34px on phones | 800 | capitals, line-height 0.98, tracking −0.045em, on two lines with the second in pale grey (#b9c4c1): "Our journeys / in Japan." (owner decision, 17 December 2026) |
| Lead, `--fs-lead` | `clamp(1.05rem, 1.25vw, 1.15rem)` | 400 | the line under a feature heading or page title; ink |
| Body | 16px, line-height about 1.6 | 400 | all running text; ink; 15.5px on phones for long paragraphs |
| Lists and facts | 14.5 to 15px | 400 | included lists, good-to-know, highlights |
| Day titles (itinerary) | 17px, 15.5px on phones | 700 | **capitals, tracking 0.01em: the only all-caps titles on the site, apart from the section titles on destination and journey pages** |
| Small spaced capitals | 12px, tracking 0.16em | 700 | itinerary details, list labels; colour `--caps` |
| Eyebrow | 15px, tracking 0.12em, capitals, pine, with a yellow highlighter stroke across the lower half that draws itself once in view (owner decision, 30 November 2026) | 700 | above section headings; `SectionEyebrow` |
| Meta | 13 to 14px | 500 | breadcrumbs, fact labels; `--ink-soft` |

- Headings use `text-wrap: balance` and tight tracking: −0.035em to −0.055em.
- Text never shrinks to fit. Nothing under 12px.

---

## 5. Layout and spacing

**Grid and spacing**
- Content is 1200px wide at most, with side gutters of at least 22px plus the safe area.
- Tight spacing between sections on detail pages: `clamp(36px, 4.2vw, 56px)` above and below each section, with a 1px line between sections.
- The home page uses larger section spacing: `clamp(96px, 13vw, 190px)`.

**Navigation**
- The top navigation is fixed and translucent white: logo, Philosophy, Places, Stories, then **Plan your trip**.
- Under 860px it becomes a full-screen menu.
- Detail pages add a **sticky section menu** under the navigation. Links are 15px; the current section is bold pine, on a yellow pill (owner decision, 17 December 2026). It scrolls sideways on phones.

**Journey page layout**
- Content on the left, the trip card on the right (340px).
- **The trip card stops where the Itinerary starts.** The Itinerary and every section below it run full width (owner decision, 23 December 2026).
- From there a bar at the foot of the screen takes over from the card, on every screen size: the journey's name in Caveat with its length and pace, the price, Talk to us and Plan this trip (phones keep the price and the button). It slides in once the card is about half gone and steps aside at the closing section.

**Full-width sections**
- Booking steps: 4 in a row.
- They drop to 2 columns under 1080px and 1 column on phones.

**Breakpoints**

| Width | Name |
| --- | --- |
| 1080px | card → phone bar |
| 860px | tablet stacking |
| 599px | phone |

Every page is checked at 1440, 1100, 820 and 390px. Nothing may scroll sideways.

---

## 6. Components

**Buttons**
- Pill shape, at least 48px high, 24px side padding, weight 600.
- **Primary:** yellow with pine text. Hover goes pine with white text.
- **Secondary:** white with a 1.5px pine outline. Hover fills pine.
- **On pine:** the main action stays yellow; the second action (Talk to us) is a white pill.
- Press scales to 0.97.
- One filled primary per view.

**Breadcrumb**
- 14px `--ink-soft`, with a small chevron between items.

**Journey and destination hero** (owner decision, 17 December 2026)
- The photo (or the destination's video) fills the first screen from the top edge, with the navigation bar over it, like the end of the home hero.
- Over the foot of the photo, in white on a dark shade: the title (page title size, no eyebrow above it), then on destinations the lead and the two actions, then the fact row with hairlines between items.
- The breadcrumb comes below the photo, above the section menu.
- A video's pause control sits at the top right, below the navigation bar.

**Trip card**

The order inside the card:
- "From".
- Price at 34px with a **mustard asterisk at 0.8em**, then the **"?" helper**. The helper opens on **hover** (and keyboard focus), closes 180ms after the pointer leaves, and opens on **tap** on touch screens. It lists "What changes the price".
- "per person, 2 sharing".
- **Facts as a 2×2 grid:** a grey label over a bold value. Length, Stays, Best months, Trip.
- Plan this trip (primary), then Talk to us (secondary).
- A small reassurance line.
- The Caveat sign-off.

No icons in the facts.

**Itinerary (numbered list)**
- **No box.** Hairlines above the first row and under each row.
- **Each row:**
  - a large pale day number (01–11), 32px desktop and 24px phone, `#E3E8E6`
  - the day title in capitals
  - small spaced capitals on the right: what kind of day it is, then the place ("2 hours walk · Vernazza")
  - a thin chevron
- **Hover:** a `--mist` band across the row, and the number darkens.
- **Open:**
  - the number and the arrow turn **yellow**, and the arrow points up
  - the title goes full ink
  - the description appears indented, with a 2px pale-yellow line on its left
  - above it, the day's subtitle (17px, 600); below it, the day's facts in the trip card's style (small grey label, bold value): Distance, Travel time, Altitude ("3,500 m (11,483 ft)"), Stay, Meals ("Breakfast, Dinner"); and the day's photo (3:2) beside them on wide screens, below on phones (owner decision, 23 December 2026). Each is left out when not filled in.
- An "Open all days" button sits above the list.
- **No tags** (no planned or free pills) and **no icons** (no sparkles).
- In a narrow column the details move under the title.

**What's included**
- Two open lists side by side, with no boxes.
- Each has a spaced-capitals label ("INCLUDED", "NOT INCLUDED") with a hairline under it.
- One item per line between hairlines, at 16px.
- A thin green tick or red dash, 16px, with no circle behind it.
- On tablets and phones the lists stack.

**FAQ**
- A full-width question list with hairlines.
- Destination and journey pages split it like The NoRush Way on the home and About pages: "Your questions about [destination]." pinned on the left, the questions on the right with the first one open, and no eyebrow (owner decision, 17 December 2026).
- Question at 17.5px/600, answer at 16px/400 ink.

**Handwritten touches**
- Postcard frames with a white border and tape, slightly rotated (−2° to 1.5°).
- Notes in Caveat.
- Use them sparingly: at most one per screen.

**Journey cards** (owner decisions, 30 November 2026: card S2 with button B4, chosen from preview rounds)
- The trip leads, not the country. A white postcard frame: the photo (4:3.2) with the length on it in a small white pill ("10 days").
- Under the photo the journey's name in Caveat (2rem), then the country and best time in 13px dusk.
- Where you stay, between a hairline above: each place on its own line with one yellow dot per night (up to 7) and "4 nights" on the right, so the long stays show at a glance. Read from the journey's pacing summary in the admin ("Tokyo 4N • Hakone 2N • Kyoto 3N"). At most four stops; a longer route lists three and adds "+ 2 more stops". No route, no list.
- "Explore this trip" in pine with an arrow and a full yellow underline ("Plan this trip" when the journey has no page yet). The whole card is one link.
- On hover the card lifts 4px, the photo zooms slightly, the underline turns pine and the arrow steps forward.
- Used everywhere a journey is listed: home "Our signature journeys", Journeys, destination pages, Ways to Travel. Plan your trip shows a version that is not a link.

**Destination cards** (owner decision, 30 November 2026: option B, a sibling of the journey card)
- The journey card's white postcard frame: the photo (4:4.4) with the journey count in a small white pill ("2 journeys"; none when there are none yet).
- Under it the name in Caveat (2.125rem), then our one line on the place in 14px dusk, two lines at most. Keep summaries short (about 80 characters) so they read in full.
- "Explore Japan" in pine with an arrow and a full yellow underline ("Plan a trip here" when the destination has no page yet). The whole card is one link.
- On hover the card lifts 4px, the photo zooms slightly, the underline turns pine and the arrow steps forward.

**Closing section**
- Pine and dark-pine split, side by side on desktop and stacked on smaller screens, with the yellow road N between them. The road draws itself once (2.8s) when the section comes into view; under reduced motion it is shown drawn.
- On one side: eyebrow, feature heading, lead and the page's main action, yellow: **Plan this trip / Plan your trip**.
- On the other side: "Prefer to talk?", "Speak to our trip designers." and a white **Talk to us** pill. It opens WhatsApp, or email when no WhatsApp number is set in Business identity.

**Phone bottom bar** (owner decision, 1 December 2026: design T6 with 24px icons, chosen from preview rounds)
- Phones only (under 768px). A fixed rounded white sheet (top corners 1.5rem, soft shadow) with five items: Journeys, Destinations, the road-N logo raised in a 56px yellow circle labelled "Plan trip" (Plan your trip), Talk to us (WhatsApp) and Menu (opens the phone menu). Icons 24px, labels 11px; the current section's item is pine.
- It stays in view while scrolling, a little shorter at the top (owner decision, 25 December 2026; it used to slide away on the way down); it keeps clear of the phone's home indicator, and pages get matching space under the footer. On journey pages the trip bar sits just above it.
- On phones the floating WhatsApp bubble is hidden: "Talk to us" replaces it. The home hero's closing actions sit above the bar.
- Still to decide: how the journey page's planned phone price bar sits with it.

**Footer** (owner decision, 30 November 2026, chosen from preview rounds)
- White, with a hairline above. "Unrushed trips." on the left (1.5rem, semibold, ink); the Explore, NoRush, Contact and Follow columns on the right; grey links that darken on hover; the legal line under a hairline.
- At the foot, the giant name: the yellow road-N mark stands in for the N, then "oRush" in light grey (cloud) fading towards the bottom, as if it sinks into the page. It fills the full content width on every screen (the letter spacing stretches, not the letters) and is decorative (hidden from screen readers).

**Motion**
- Gentle fade-up reveals on scroll (0.9s) and hover transitions of 0.2–0.35s.
- Everything rests under reduced motion.
- No carousels on timers, parallax on text or scroll-jacking. The home hero's road-N scroll moment is the one exception.

---

## 7. Page blueprints

**Home** (`/`)
1. Hero: "Unrushed trips.", subline, Plan your trip and Our signature journeys, then the road-N photo window that opens as you scroll. On phones the journeys link sits above the button. The closing statement over the photo: on phones the headline is 48px and the text one short line ("Several nights in each place. No group, no packed schedule.") over a deeper shade; from 640px, the full paragraph.
2. Our philosophy · "Why fewer places?": a statement whose words fill in as you read, a postcard photo, and a link to "How NoRush trips are different" (`/about#different`).
3. Destinations · "Where would you like to go?" and one line: destination cards in a scroll row, each opening its destination page, with a link to all destinations (owner decision, 30 November 2026). The arrows hide when every card fits.
4. Signature journeys · "Start with a journey we’d take ourselves." and one line: journey cards in a scroll row, each leading to its journey page, with a link to all journeys.
5. In their words · "From people who stayed." and "Short notes from travellers, shared with their permission.": shown only when real stories exist. Stories are added in the admin (Stories) and published by an ADMIN; up to three, as taped notes in Caveat (decision log, 30 November 2026).
6. Closing section (Ready when you are · "Take the slow road.").
7. Footer.
- Every section opens the same way (owner decision, 30 November 2026): an eyebrow (small pine capitals marked with the yellow highlighter, `SectionEyebrow`), the headline, then one line, with the same spacing (14px between each).

**Explanations do not live on the home page.** They belong on dedicated pages.

**Journey page** (`/journeys/[slug]`)
1. Hero: full-screen photo with the title, the journey's short description (as on destination pages; owner decision, 18 December 2026) and the fact row over it, then the breadcrumb.
   Then "Prefer to talk? Speak to our trip designers." at full width on pale yellow: one line and three promises with yellow ticks (DRAFT: Customisable pace · Private trips · Direct designer support) on the left; on the right the message people will send, drawn as a WhatsApp bubble, a yellow "Start this chat" (the brand button) and "We reply within 1 working day." Without a WhatsApp number, "Email us" and no bubble (owner decisions, 18 December 2026: option B).
2. Sticky section menu.
3. With the trip card beside it (its actions end with a quiet "Customise for your group" link; owner decision, 25 December 2026), so in one column:
   - Overview: "[Journey] / the NoRush way.", "About this journey", "Why we've paced it this way" (the pacing points as small grey pills) and "Moments you'll remember" as cards: a photo above each moment's title on a Mist card, two in view, moved along by "Next moment" or a swipe (owner decision, 23 December 2026)
4. Full width, in this order, in the same look as the destination page (owner decision, 17 December 2026), with the bar at the foot of the screen:
   - Itinerary: "Your 10 days / in Japan.", the numbered list (full width since 23 December 2026)
   - What's included / and what's not: two lists with ticks and dashes
   - Experiences / chosen for you: photo cards in the home page's postcard frame
   - Photos / from the journey (owner decision, 23 December 2026: design D): one large photo with arrows, its caption and "1 / 4" over a dark shade at its foot, and a row of thumbnails under it (the current one ringed in yellow). Clicking the large photo opens it full screen, where arrows, the keyboard and a swipe move through the photos. Nothing moves on its own. The photos are the journey's own (hero, experiences, destination); the section and its menu item are left out with fewer than three.
   - Before you go / to Japan: a postcard photo on the left; on the right Good to know, numbered (the journey's notes, then the destination's topics, each one paragraph), then the visa rules
   - Your questions / about this journey: split, the first one open
   - How booking works / in four steps: yellow numbers
5. Other slow journeys, then the closing section and footer.

**Removed by the owner — do not re-add:**
- the "Ten nights, two ways" comparison on the journey page
- the route map
- the Stay by stay section
- the separate Price section
- When to go
- Make it yours
- the eyebrow above the title

**Destination page** (`/destinations/[slug]`)
1. Hero: full-screen photo or video with the name, lead, Plan your trip and See the journeys, and the fact row (Best time, Journeys, Places worth time) over it, then the breadcrumb.
2. Sticky section menu.
3. Every section at full width, with **no sidebar** (owner decision, 30 November 2026): Overview (two columns on laptops, 5:7: on the left the title in extra-bold (800) 44px capitals (34px on phones) with "the NoRush way." in pale grey on its own line, the summary and one square photo from the destination's journeys as a small taped postcard (the Our philosophy style, with the destination's name handwritten), which stay in view until the right column ends; on the right "About [destination]" and "What makes [destination] special" with points numbered in yellow (26px), both headings 20px and plain; stacked on phones and tablets. The NoRush view is no longer shown; its text stays in the admin: owner decisions, 17 December 2026), Journeys (journey cards), Places worth time (the home page's white postcard frame, four across on laptops: a photo area showing the place's photo chosen in the admin (blank without one; owner request, 25 December 2026), with the suggested stay on a white pill, the place in Caveat, its text and one yellow dot per night, outlined when optional; owner decision, 17 December 2026), Good to know (the same two-column layout as the Overview: on the left "Before you go to [destination]." in capitals, one line and a second postcard photo; on the right "Good to know" with numbered topics, each a short paragraph without bullets, then "When to go": the seasons side by side, each under the same tree drawn at that time of year, with a yellow "Our pick" pill at the top left of a recommended season's pale yellow picture (the drawings' pink, greens and oranges are used nowhere else); owner decision, 17 December 2026), FAQ. The visa rules come last in Good to know, the same part as on journey pages; there is no separate Visa section (owner decision, 17 December 2026).
4. Closing section and footer.

**Journeys** (`/journeys`; owner decisions, 25 December 2026)
1. No page title section (no breadcrumb, no "Fewer stops. More of each place."). The page opens with "How to find your journey" as its title (28–32px) and four short numbered points in one row (DRAFT copy): how you travel, length and region, what you love, make it yours.
2. On the pale yellow band (owner decision, 25 December 2026: the filter card was too big): "How you travel" with three pill buttons just above the results, in the same sizes as the filter column (13px label, 14px buttons as tall as its fields). Each has a small icon (a grid, two people, a heart) and the number of journeys it holds on a yellow tint; the others are white with a soft shadow, the chosen one is pine with a yellow icon and count (owner request, 25 December 2026: the plain pills looked dull). On phones they sit in one row that scrolls sideways. Then a split: on the left a compact white "Filter journeys" column (13.5rem wide, 13px labels, 36px fields, staying in view as you scroll on laptops) with Search (title, destination, places), Region, Travel month, Type, Pace, a two-thumb Price from slider and a two-thumb Length slider, one under the other, and Clear filters at its top once one is used; on the right the journey cards, their top level with the column's (the count is read to screen readers only) in a smaller size (owner request, 25 December 2026): three across on laptops (four were tried and found too small), two on tablets; a 24px handwritten title, smaller labels on the photo, the route on one short line ("Tokyo 4N · Hakone 2N · Kyoto 3N") instead of the list of stays, and under "Explore this trip" a small yellow pill button sized to its text (13px, 32px tall; the brand action colour), "Customise for your group" with a sliders icon, pine on hover (owner requests, 25 December 2026: first the plain link, then an outlined button, did not draw enough attention). On phones the column is behind a "Filters" button (showing how many are in use) above the cards. A field is left out when it would offer no real choice (one region, no types set, one pace). Pace stands in for the reference's Difficulty: NoRush has no difficulty field. Filters live in the address.
3. Each card has a pine pill at its top right (Private journey, Group departure or Group or private) and, beside "Explore this trip", a quieter "Customise for your group" link. When nothing matches: one line, Clear filters and Plan your own trip.
4. Closing section and footer.

**Plan your trip** (`/plan-your-trip`, and `?journey=` from a journey; owner decision, 17 December 2026)
1. Breadcrumb, then two columns on laptops (5:7). On the right the enquiry form in three steps, always on the first screen. On the left "Tell us how / you travel." and one line, which stay in view beside the form:
   - With a journey chosen: its postcard (photo, name, best time and nights), not a link, with "Choose another journey" and "Start without one" under it. On phones it is one short row above the form.
   - Without one: "How it works", numbered in yellow. On phones it comes after the form.
   - From step 2 the left side becomes "Your trip so far": the journey as one short row, then the three steps with the answers given, a tick and Edit on each finished one. Contact details are never shown there. On phones it comes after the form.
   - The form is compact, so the first two steps fit a laptop screen: choices sit side by side at their own width. Each step opens with the top of the form in view.
   - From "Customise for your group" (`&customise=1`, owner decision, 25 December 2026): the title is "Customise it / for your group.", the line "Tell us what you would like to change, and we will shape this journey for your own group.", and step 1 opens with "What would you like to change?" (optional tick boxes).
2. With a journey chosen, "How it works / in four steps." comes below the form.
3. Footer.

**About** (`/about`): one page with a section menu, holding what the blueprint splits over About and How NoRush trips are different. There is no separate How-different page (owner decision, 30 November 2026).
1. Breadcrumb, page title, lead.
2. Section menu, pinned under the navigation bar as on journey and destination pages: Our philosophy, Our story, How we’re different, The NoRush Way.
3. Our philosophy (`#philosophy`): "Why fewer places?", the same section as on the home page (the statement filling in as you read, beside the taped postcard). It takes the place of the blueprint's Philosophy menu link.
4. Our story (`#story`): "That is what NoRush is about.", the approved About text.
5. The line band: "NoRush. Unrushed trips."
6. How we’re different (`#different`): "Fewer stops. Longer stays." The words pinned on the left; on the right, a typical tour against a NoRush trip, drawn from a real journey's route. No photo here, because the philosophy postcard already uses the river.
7. The NoRush Way (`#norush-way`): four questions every journey has to pass.
8. Closing section and footer.
- The home "Why fewer places?" link and the footer's "How we’re different" lead to `/about#different`.

---

## 8. Patterns to avoid

These were tried and rejected:

- Boxes or rounded panels around lists: itinerary, included items.
- Dark filled pills or badges ("PLANNED") and big dark number circles.
- Icons sitting in tinted circles.
- Heavy filled "+" buttons and sparkle or star icons.
- Soft-grey running text.
- Paragraphs capped narrower than their column.
- Long trip-card fact lists with icons and second lines.
- A box-in-box card layout. One box deep at most.
- Changing fonts or backgrounds without the owner asking.

---

## 9. Accessibility checklist

- Text contrast is at least 4.5:1, or 3:1 for 24px and up. Icons that signal state should reach 3:1. The open-day arrow is a recorded exception.
- Tap targets are at least 44×44px on phones. Extend small links with padding rather than making them look bigger.
- **Keyboard:**
  - Every control is reachable.
  - Focus shows a 2–3px pine outline.
  - Escape closes menus and popovers.
- `details`/`summary` are used for expandable rows. Day numbers are hidden from screen readers, and the title carries "Day N:".
- Every content image has alt text. Decorative images have empty alt.

---

## 10. Audit record (30 November 2026)

**Fixed before this document was written**
- One type scale across all three pages: section, feature and lead sizes. Home headings went from 80px to the feature size, and "Other slow journeys" from 64px.
- Leads and running text in ink, not grey.
- Small spaced capitals darkened to `--caps`.
- The secondary action is "Talk to us" everywhere.

**Not treated as design issues**
- Sample text, the prototype notes and the sample stories.
- Whether a journey is one place or two stays.

All of this content comes from the backend.

**Open for owner review**
- The rounded yellow "Questions about this trip?" panel and the grey highlight tiles in the Overview. Both are boxed patterns.
- The booking steps' grey boxes with large yellow number circles.
- Eyebrow labels: on every journey-page section but rarely elsewhere. Decide where they add information.
- "How we're different" is not in the main navigation, and the page has one section.
- Phone tap areas: breadcrumb links, the section menu's "FAQ", the "?" helper and footer links.
- FAQ copy: "we'll be honest", "actually there".
- The closing section is very tall on phones because of the road graphic.
- Polish: a placeholder tint behind loading postcard photos, a sharper home hero photo, slightly darker resting itinerary numbers.

---

## 11. Open decisions

- ~~**Fixed departures.**~~ Decided 25 December 2026: group departures are named on the website (the Journeys filter and card pills); dates and booking are not shown yet. See the decision log.
- **Currency** for indicative prices on the website.
- **Launch order.** The whole site at once (recommended), or the journey page first?
