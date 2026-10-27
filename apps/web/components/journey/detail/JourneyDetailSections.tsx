// Journey Detail template (blueprint §10; playbook Phase 6). Layout (owner decision, 23 October
// 2026): hero and trail full width; then a content column with section tabs (JourneySubnav) beside
// a sticky sidebar (JourneySidebar); then the closing call to action. Every block renders from
// typed JourneyDetail data; nothing here is journey-specific.
import Image from "next/image";
import { AspectFrame, Eyebrow, PauseIcon, Text } from "@norush/ui";
import { formatDate, formatMoney, plural } from "@/lib/format";
import { getBusiness } from "@/lib/business";
import { whatsAppLink } from "@/lib/contact";
import { absoluteUrl } from "@/lib/seo";
import { ClosingCta } from "../../site/ClosingCta";
import { HeroTextCta, PlanThisJourneyCta } from "../../site/Cta";
import { CardPhotoShade } from "../../site/CardPhotoShade";
import { PageHero } from "../../site/PageHero";
import { QuestionList } from "../../site/QuestionList";
import { DetailBlock, sectionText } from "../../detail/DetailBlock";
import { FactCard, type Fact } from "../../detail/FactCard";
import { MustKnowBlock, VisaBlock, hasMustKnow, hasVisa } from "../../detail/TravelInfo";
import { WhatsAppIcon } from "../../site/WhatsAppIcon";
import type { JourneyDetail } from "../types";
import { ExpandAll } from "./ExpandAll";

type Props = { journey: JourneyDetail };

const journeyNo = (n: number) => String(n).padStart(2, "0");

/**
 * Section headings (owner decision, 26 October 2026): conversational, in the reader's words, and
 * naming the destination and length where people search for them ("10-day Japan itinerary"), but
 * not in every heading. Tab labels stay short.
 */
const where = (journey: JourneyDetail) => journey.geography.destination.trim();
export const journeyHeadings = {
  glance: (j: JourneyDetail) =>
    where(j)
      ? `Your ${j.duration} days in ${where(j)} at a glance`
      : `Your ${j.duration} days at a glance`,
  overview: (j: JourneyDetail) =>
    where(j) ? `What makes this ${where(j)} journey special` : "What makes this journey special",
  highlights: "Moments you’ll remember",
  itinerary: (j: JourneyDetail) =>
    `Your ${j.duration}-day ${where(j) ? `${where(j)} ` : ""}itinerary, day by day`,
  included: (j: JourneyDetail) =>
    j.whatsExcluded.length > 0 ? "What’s included, and what’s not" : "What’s included",
  experiences: "Experiences we’ve chosen for you",
  stays: "Where you’ll stay",
  visa: (j: JourneyDetail) =>
    where(j)
      ? `Do Indian passport holders need a visa for ${where(j)}?`
      : "Visa for Indian passport holders",
  mustKnow: (j: JourneyDetail) =>
    where(j) ? `Must know before you go to ${where(j)}` : "Must know before you go",
  pacing: "Why we’ve paced it this way",
  questions: (j: JourneyDetail) =>
    where(j)
      ? `Your questions about travelling in ${where(j)}`
      : "Your questions about this journey",
};

/**
 * The sections that get a tab, in page order; only those with content are shown. Most important
 * first (owner decision, 26 October 2026): highlights, the itinerary (route and days), what's included and
 * not, then the rest. The overview leads above the tabs.
 */
export function journeySections(journey: JourneyDetail): { id: string; label: string }[] {
  return [
    { id: "highlights", label: "Highlights", show: journey.highlights.length > 0 },
    {
      id: "itinerary",
      label: "Itinerary",
      show: journey.route.length > 0 || journey.itinerary.length > 0,
    },
    {
      id: "included",
      label: "What’s Included",
      show: journey.whatsIncluded.length > 0 || journey.whatsExcluded.length > 0,
    },
    { id: "experiences", label: "Experiences", show: journey.experiences.length > 0 },
    { id: "stays", label: "Stays", show: journey.stays.length > 0 },
    { id: "visa", label: "Visa", show: hasVisa(journey.travel) },
    {
      id: "must-know",
      label: "Must Know",
      show: hasMustKnow(journey.travel, journey.goodToKnow) || Boolean(journey.lastReviewedAt),
    },
    {
      id: "pacing",
      label: "Why This Journey",
      show: Boolean(journey.whyThisJourney.body) || journey.whyThisJourney.pacingPoints.length > 0,
    },
    { id: "questions", label: "Questions", show: journey.faqs.length > 0 },
  ]
    .filter((s) => s.show)
    .map(({ id, label }) => ({ id, label }));
}

/** Hero */
export function JourneyHero({ journey }: Props) {
  return (
    // Nothing above the headline (owner decision, 23 October 2026): no breadcrumb trail, label or
    // days pill. Days and pace follow in At a Glance; breadcrumb JSON-LD stays for search.
    <PageHero
      title={journey.title}
      intro={journey.shortDescription}
      image={journey.heroImage}
      video={journey.heroVideo}
      actions={
        <>
          <PlanThisJourneyCta journeySlug={journey.slug} />
          <HeroTextCta href="#itinerary">See the itinerary</HeroTextCta>
        </>
      }
    />
  );
}

/**
 * Overview: who it's for first, as the highlight, then the summary (owner decision, 26 October
 * 2026). The title no longer repeats the days and bases shown in the About card.
 */
export function JourneyOverview({ journey }: Props) {
  return (
    <DetailBlock id="overview" title={journeyHeadings.overview(journey)}>
      {/* Full width, like the section (owner decision, 26 October 2026): no reading-width cap. */}
      <div className="flex flex-col gap-3">
        {journey.summary.map((paragraph) => (
          <p key={paragraph} className={sectionText.body}>
            {paragraph}
          </p>
        ))}
      </div>
      {/* Who it's for follows the description (owner decision, 26 October 2026). */}
      {journey.whoItsFor && (
        <div className="rounded-[0.875rem] bg-mist px-5 py-4 md:px-6">
          <p className="text-[0.875rem] font-medium text-terracotta-deep">Who it’s for</p>
          <p className="mt-1.5 text-[1.25rem] leading-[1.4] font-light text-ink">
            {journey.whoItsFor}
          </p>
        </div>
      )}
    </DetailBlock>
  );
}

/** Highlights: what makes the journey, right after the facts. */
export function JourneyHighlights({ journey }: Props) {
  if (journey.highlights.length === 0) return null;
  return (
    <DetailBlock id="highlights" title={journeyHeadings.highlights}>
      <ul className="grid gap-x-10 gap-y-4 md:grid-cols-2">
        {journey.highlights.map((h) => (
          <li key={h} className={`flex gap-4 border-t border-cloud pt-4 ${sectionText.body}`}>
            <span
              aria-hidden="true"
              className="mt-2.5 size-2 shrink-0 rounded-full bg-terracotta"
            />
            {h}
          </li>
        ))}
      </ul>
    </DetailBlock>
  );
}

/** What's included and what's not, side by side. */
export function JourneyInclusions({ journey }: Props) {
  const { whatsIncluded, whatsExcluded } = journey;
  if (whatsIncluded.length === 0 && whatsExcluded.length === 0) return null;
  return (
    <DetailBlock id="included" title={journeyHeadings.included(journey)}>
      <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
        {whatsIncluded.length > 0 && (
          <InclusionList title="Included" items={whatsIncluded} included />
        )}
        {whatsExcluded.length > 0 && (
          <InclusionList title="Not included" items={whatsExcluded} included={false} />
        )}
      </div>
    </DetailBlock>
  );
}

function InclusionList({
  title,
  items,
  included,
}: {
  title: string;
  items: string[];
  included: boolean;
}) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-small font-medium tracking-[0.16em] text-dusk uppercase">{title}</h3>
      <ul className="flex flex-col">
        {items.map((item) => (
          <li key={item} className={`flex gap-3 border-t border-cloud py-3 ${sectionText.body}`}>
            {included ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="mt-1 size-4 shrink-0 text-green"
              >
                <path
                  d="M3 8.5l3 3 7-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-red">
                <path
                  d="M4.5 4.5l7 7M11.5 4.5l-7 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            )}
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Itinerary: the day by day as one list, with a summary of days, nights and bases (owner
 * decisions, 26 October 2026: no route strip and no grouping by base).
 */
export function JourneyItinerary({ journey }: Props) {
  const { route, itinerary } = journey;
  if (route.length === 0 && itinerary.length === 0) return null;
  const nights = route.reduce((sum, stop) => sum + stop.nights, 0);
  const summary = [
    plural(journey.duration, "day"),
    nights > 0 && plural(nights, "night"),
    route.length > 0 && plural(route.length, "base"),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <DetailBlock id="itinerary" title={journeyHeadings.itinerary(journey)} intro={summary}>
      {itinerary.length > 0 && (
        <div className="flex flex-col gap-4">
          <ExpandAll targetId="itinerary-days" />
          {/* Each day opens on its own; several can be open at once. Day 1 starts open. */}
          <div id="itinerary-days">
            <DayList days={itinerary} openFirst headingLevel="h3" />
          </div>
        </div>
      )}
    </DetailBlock>
  );
}

function DayList({
  days,
  openFirst,
  headingLevel: Title,
}: {
  days: JourneyDetail["itinerary"];
  openFirst: boolean;
  headingLevel: "h3" | "h4";
}) {
  return (
    <ol className="flex flex-col border-b border-cloud">
      {days.map((d, i) => (
        <li key={d.day}>
          <details open={openFirst && i === 0} className="group border-t border-cloud">
            <summary className="flex cursor-pointer list-none items-start gap-6 py-5 [&::-webkit-details-marker]:hidden">
              <div className="grid flex-1 gap-1 md:grid-cols-[8rem_1fr] md:gap-8">
                <div className="flex gap-3 md:flex-col md:gap-1">
                  <span className="text-small font-medium text-terracotta-deep">
                    Day {journeyNo(d.day)}
                  </span>
                  <Text size="meta" as="span">
                    {d.location}
                  </Text>
                </div>
                <Title className={`${sectionText.body} font-medium`}>{d.title}</Title>
              </div>
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-terracotta text-small text-terracotta transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p
              className={`-mt-1 pb-6 text-dusk md:ml-40 ${sectionText.body} ${sectionText.measure}`}
            >
              {d.description}
            </p>
          </details>
        </li>
      ))}
    </ol>
  );
}

/** Experiences */
export function JourneyExperiences({ journey }: Props) {
  if (journey.experiences.length === 0) return null;
  return (
    <DetailBlock id="experiences" title={journeyHeadings.experiences}>
      {/* Full width after the itinerary: three across on large screens. */}
      <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {journey.experiences.map((e) => (
          <li key={e.title} className="flex flex-col gap-4">
            <AspectFrame ratio="classic">
              {e.image && (
                <Image
                  src={e.image.src}
                  alt={e.image.alt}
                  fill
                  sizes="(min-width: 1024px) 28vw, (min-width: 640px) 50vw, 100vw"
                  unoptimized={e.image.src.endsWith(".svg")}
                  className="card-photo object-cover"
                />
              )}
              <CardPhotoShade />
            </AspectFrame>
            <h3 className={`${sectionText.subtitle} font-light`}>{e.title}</h3>
            <Text muted>{e.description}</Text>
          </li>
        ))}
      </ul>
    </DetailBlock>
  );
}

/** Stays */
export function JourneyStays({ journey }: Props) {
  if (journey.stays.length === 0) return null;
  return (
    <DetailBlock id="stays" title={journeyHeadings.stays}>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {journey.stays.map((s) => (
          <li
            key={`${s.location}-${s.name}`}
            className="flex flex-col gap-3 rounded-card border border-cloud bg-white p-6"
          >
            <Text size="meta" as="span">
              {s.location} · {plural(s.nights, "night")}
            </Text>
            <h3 className={`${sectionText.subtitle} font-light`}>{s.name}</h3>
            <Text muted>{s.description}</Text>
          </li>
        ))}
      </ul>
    </DetailBlock>
  );
}

/** Visa rules for Indian passport holders, from the primary destination. */
export function JourneyVisa({ journey }: Props) {
  return <VisaBlock id="visa" title={journeyHeadings.visa(journey)} travel={journey.travel} />;
}

/**
 * Must know before you go (replacing Good to know, owner decision, 26 October 2026): this
 * journey's notes, the destination's points by topic, then the price note and review date.
 */
export function JourneyMustKnow({ journey }: Props) {
  const { indicativePrice, goodToKnow, lastReviewedAt } = journey;
  const footer =
    indicativePrice?.note || lastReviewedAt ? (
      <div className="flex flex-col gap-1">
        {indicativePrice?.note && <Text muted>{indicativePrice.note}</Text>}
        {lastReviewedAt && (
          <Text size="meta">
            Last reviewed <time dateTime={lastReviewedAt}>{formatDate(lastReviewedAt)}</time>
          </Text>
        )}
      </div>
    ) : undefined;
  return (
    <MustKnowBlock
      id="must-know"
      title={journeyHeadings.mustKnow(journey)}
      travel={journey.travel}
      notes={goodToKnow}
      footer={footer}
    />
  );
}

/** NoRush pacing: why this journey is paced the way it is (dark card, before the questions). */
export function JourneyPacing({ journey }: Props) {
  const { whyThisJourney } = journey;
  if (!whyThisJourney.body && whyThisJourney.pacingPoints.length === 0) return null;
  return (
    <section
      id="pacing"
      aria-labelledby="pacing-title"
      className="mt-6 flex scroll-mt-[calc(var(--nav-bottom)+var(--subnav-h)+1.5rem)] flex-col gap-4 rounded-[1.25rem] bg-ink px-6 py-7 text-white md:px-9 md:py-8"
    >
      <Eyebrow tone="inverse" className="text-[0.875rem]">
        NoRush Pacing
      </Eyebrow>
      <h2 id="pacing-title" className={`-mt-2 ${sectionText.title}`}>
        {journeyHeadings.pacing}
      </h2>
      {whyThisJourney.body && (
        <p className={`text-cloud ${sectionText.body} ${sectionText.measure}`}>
          {whyThisJourney.body}
        </p>
      )}
      {whyThisJourney.pacingPoints.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {whyThisJourney.pacingPoints.map((p) => (
            <li
              key={p}
              className="flex items-center gap-2.5 rounded-full border border-white/20 px-4 py-2 text-body"
            >
              <PauseIcon className="h-2.5 w-2 text-terracotta" />
              {p}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Questions */
export function JourneyQuestions({ journey }: Props) {
  if (journey.faqs.length === 0) return null;
  return (
    <DetailBlock id="questions" title={journeyHeadings.questions(journey)}>
      <QuestionList items={journey.faqs} name="faq" />
    </DetailBlock>
  );
}

/** About this journey: the key facts at a glance, in a card at the top of the content. */
export function JourneyAbout({ journey }: Props) {
  const nights = journey.route.reduce((sum, stop) => sum + stop.nights, 0);
  const first = journey.route[0]?.place;
  const last = journey.route.at(-1)?.place;
  const facts: Fact[] = [
    { icon: "calendar", label: "Duration", value: plural(journey.duration, "day") },
    { icon: "pace", label: "Pace", value: journey.paceLabel },
    { icon: "sun", label: "Best time", value: journey.bestSeason },
    {
      icon: "pin",
      label: "Route",
      value: first && last && first !== last ? `${first} → ${last}` : first,
    },
    {
      icon: "bed",
      label: "Bases",
      value:
        journey.route.length > 0
          ? `${plural(journey.route.length, "base")} · ${plural(nights, "night")}`
          : undefined,
    },
    {
      icon: "sparkles",
      label: "Experiences",
      value:
        journey.experiences.length > 0 ? `${journey.experiences.length} chosen for you` : undefined,
    },
  ];
  return <FactCard id="about-journey" title={journeyHeadings.glance(journey)} facts={facts} />;
}

/** Sidebar: price and actions, then the shared reassurances. */
export async function JourneySidebar({ journey }: Props) {
  const { indicativePrice } = journey;
  const business = await getBusiness();
  const question = whatsAppLink(
    `Hi NoRush, I have a question about ${journey.title}: ${absoluteUrl(`/journeys/${journey.slug}`)}`,
    business.whatsapp,
  );
  return (
    <div className="flex flex-col gap-5">
      <div className="surface-card flex flex-col gap-6 p-5">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-small text-dusk">Duration</span>
            <span className="text-body-lg font-medium">{plural(journey.duration, "day")}</span>
          </div>
          {indicativePrice ? (
            <div className="flex flex-col items-end gap-1 text-right">
              <span className="text-small text-dusk">Starting from</span>
              <span className="text-h3 font-medium text-terracotta-deep">
                {formatMoney(indicativePrice.from)}
                {/* Points to the note at the foot of the card. */}
                <span aria-hidden="true" className="ml-0.5 align-super text-[0.6em]">
                  *
                </span>
                <span className="sr-only"> (indicative price, see the note below)</span>
              </span>
            </div>
          ) : (
            <span className="text-small text-dusk">Priced around your trip</span>
          )}
        </div>
        {indicativePrice?.basis && (
          <span className="-mt-4 self-end text-small text-dusk">{indicativePrice.basis}</span>
        )}
        {/* Owner decisions, 26 October 2026. Row 1: the main action (pause pill) with what
            happens next beside it. Row 2, the same shape: Chat on WhatsApp (a
            matching pill with a green logo badge) with a helper line beside it. */}
        {/* One grid for both rows, so the two pills share a width and the helper lines align. */}
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3">
          <PlanThisJourneyCta journeySlug={journey.slug} className="justify-self-stretch">
            Get a Quote
          </PlanThisJourneyCta>
          <p className="text-small leading-snug text-dusk">
            We’ll tailor it to you and reply within 1 working day.
          </p>
          {question && (
            <>
              <a
                href={question}
                // The floating WhatsApp button steps aside while this one is on screen.
                data-whatsapp-inline
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 justify-self-stretch rounded-full border-[1.5px] border-ink bg-white py-1.5 pr-4 pl-1.5 text-body font-medium text-ink transition-colors hover:bg-mist"
              >
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-whatsapp text-white"
                >
                  <WhatsAppIcon className="size-[1.125rem]" />
                </span>
                Chat on WhatsApp
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <p className="text-small leading-snug text-dusk">
                Have a question? Talk to a specialist.
              </p>
            </>
          )}
        </div>
        {indicativePrice && (
          <p className="border-t border-cloud pt-4 text-small text-dusk">
            <span aria-hidden="true" className="text-terracotta-deep">
              *{" "}
            </span>
            This is an indicative price. The actual price depends on your travel dates and
            inclusions.
          </p>
        )}
      </div>
    </div>
  );
}

/** Closing call to action: get a price for your dates */
export function JourneyPlanCta({ journey }: Props) {
  return (
    <ClosingCta
      eyebrow={`Journey ${journeyNo(journey.journeyNumber)} · ${journey.title}`}
      title="Take your time."
      text="Start with this journey, then shape it around how you like to travel."
      action={<PlanThisJourneyCta journeySlug={journey.slug} />}
    />
  );
}
