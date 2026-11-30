// Journey page, V1 redesign (docs/05_NORUSH_WEBSITE_V1_GUIDELINES.md §6–7). The hero (breadcrumb,
// title, facts, gallery) runs full width; then the section menu and the Overview and Itinerary
// beside the trip card, which stops at the end of the itinerary; then full-width sections and the
// closing section. Every block renders from typed JourneyDetail data; nothing here is
// journey-specific. Sections without content are left out.
import Image from "next/image";
import Link from "next/link";
import { Container } from "@norush/ui";
import { formatDate, formatMoney, plural } from "@/lib/format";
import { getBusiness } from "@/lib/business";
import { whatsAppLink } from "@/lib/contact";
import { absoluteUrl } from "@/lib/seo";
import { ClosingCta } from "../../site/ClosingCta";
import { PlanThisJourneyCta } from "../../site/Cta";
import { QuestionList } from "../../site/QuestionList";
import { DetailBlock, sectionText } from "../../detail/DetailBlock";
import { MustKnowBlock, VisaBlock, hasMustKnow, hasVisa } from "../../detail/TravelInfo";
import type { JourneyDetail, JourneyImage } from "../types";
import { ExpandAll } from "./ExpandAll";
import { PriceHelp } from "./PriceHelp";

type Props = { journey: JourneyDetail };

const journeyNo = (n: number) => String(n).padStart(2, "0");

// Small spaced capitals (docs/05 §4): itinerary details and list labels.
const capsClass = "text-[0.75rem] font-bold tracking-[0.16em] text-caps uppercase";

/**
 * Section headings: plain, naming the destination and length where people search for them
 * ("10-day Japan itinerary"), but not in every heading. Menu labels stay short.
 */
const where = (journey: JourneyDetail) => journey.geography.destination.trim();
export const journeyHeadings = {
  overview: (j: JourneyDetail) =>
    where(j) ? `What makes this ${where(j)} journey special` : "What makes this journey special",
  highlights: "Moments you’ll remember",
  itinerary: (j: JourneyDetail) =>
    `Your ${j.duration}-day ${where(j) ? `${where(j)} ` : ""}itinerary, day by day`,
  included: (j: JourneyDetail) =>
    j.whatsExcluded.length > 0 ? "What’s included, and what’s not" : "What’s included",
  experiences: "Experiences we’ve chosen for you",
  visa: (j: JourneyDetail) =>
    where(j)
      ? `Do Indian passport holders need a visa for ${where(j)}?`
      : "Visa for Indian passport holders",
  mustKnow: (j: JourneyDetail) =>
    where(j) ? `Good to know before you go to ${where(j)}` : "Good to know before you go",
  pacing: "Why we’ve paced it this way",
  questions: (j: JourneyDetail) =>
    where(j)
      ? `Your questions about travelling in ${where(j)}`
      : "Your questions about this journey",
  booking: "How booking works",
};

/** Nights across the route, and stays and moves between them. */
function routeFacts(journey: JourneyDetail) {
  const nights = journey.route.reduce((sum, stop) => sum + stop.nights, 0);
  const stays = journey.route.length;
  return {
    length: nights > 0 ? `${plural(journey.duration, "day")}, ${plural(nights, "night")}` : plural(journey.duration, "day"),
    stays: stays > 0 ? `${plural(stays, "stay")}, ${plural(Math.max(stays - 1, 0), "move")}` : undefined,
  };
}

/**
 * The sections in the menu, in page order; only those with content are shown. The Overview and
 * Itinerary sit beside the trip card; the rest run full width.
 */
export function journeySections(journey: JourneyDetail): { id: string; label: string }[] {
  return [
    { id: "overview", label: "Overview", show: true },
    {
      id: "itinerary",
      label: "Itinerary",
      show: journey.route.length > 0 || journey.itinerary.length > 0,
    },
    {
      id: "included",
      label: "Included",
      show: journey.whatsIncluded.length > 0 || journey.whatsExcluded.length > 0,
    },
    { id: "experiences", label: "Experiences", show: journey.experiences.length > 0 },
    { id: "visa", label: "Visa", show: hasVisa(journey.travel) },
    {
      id: "must-know",
      label: "Good to know",
      show: hasMustKnow(journey.travel, journey.goodToKnow) || Boolean(journey.lastReviewedAt),
    },
    { id: "questions", label: "FAQ", show: journey.faqs.length > 0 },
    { id: "booking", label: "Booking", show: true },
  ]
    .filter((s) => s.show)
    .map(({ id, label }) => ({ id, label }));
}

/** Hero: breadcrumb, title, the fact row and the gallery (the first focus). */
export function JourneyHero({ journey }: Props) {
  const { length, stays } = routeFacts(journey);
  const facts = [
    { label: "Length", value: length },
    { label: "Stays", value: stays },
    { label: "Best time", value: journey.bestSeason },
    { label: "Pace", value: journey.paceLabel },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));
  // The gallery: the hero photograph large, and up to two experience photographs beside it.
  const side = journey.experiences
    .map((e) => e.image)
    .filter((img): img is JourneyImage => Boolean(img))
    .slice(0, 2);

  return (
    <section aria-labelledby="journey-title" className="bg-white">
      <Container className="pt-5 lg:pt-7">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.875rem] text-dusk">
            <li>
              <Link href="/" className="inline-flex min-h-11 items-center transition-colors hover:text-ink">
                Home
              </Link>
            </li>
            <Chevron />
            <li>
              <Link href="/journeys" className="inline-flex min-h-11 items-center transition-colors hover:text-ink">
                Journeys
              </Link>
            </li>
            <Chevron />
            <li aria-current="page">{journey.title}</li>
          </ol>
        </nav>
        <h1 id="journey-title" className="mt-1 text-h1 font-headline">
          {journey.title}
        </h1>
        {facts.length > 0 && (
          <dl className="mt-5 grid grid-cols-2 border-y border-cloud md:grid-cols-4">
            {facts.map((f, i) => (
              <div
                key={f.label}
                className={`grid content-start gap-0.5 py-3 pr-4 ${i % 2 === 1 ? "border-l border-cloud pl-4" : ""} ${i > 1 ? "border-t border-cloud md:border-t-0" : ""} md:border-l md:pl-4 md:first:border-l-0 md:first:pl-0`}
              >
                <dt className="text-small text-dusk">{f.label}</dt>
                <dd className="text-body font-bold tracking-[-0.02em]">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div
          className={`mt-4 grid gap-3 md:h-[clamp(320px,calc(100svh-360px),600px)] ${side.length > 0 ? "md:grid-cols-[2fr_1fr] md:grid-rows-2" : ""}`}
        >
          <GalleryPhoto image={journey.heroImage} priority className={side.length > 0 ? "md:row-span-2" : ""} sizes="(min-width: 768px) 66vw, 100vw" />
          {side.map((image) => (
            <GalleryPhoto key={image.src} image={image} sizes="(min-width: 768px) 33vw, 100vw" className="hidden md:block" />
          ))}
        </div>
      </Container>
    </section>
  );
}

function Chevron() {
  return (
    <li aria-hidden="true">
      <svg viewBox="0 0 6 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-1.5 opacity-60">
        <path d="M1 1l4 4-4 4" />
      </svg>
    </li>
  );
}

function GalleryPhoto({
  image,
  sizes,
  priority,
  className = "",
}: {
  image: JourneyImage;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <figure className={`relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-mist md:aspect-auto ${className}`}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        priority={priority}
        sizes={sizes}
        unoptimized={image.src.endsWith(".svg")}
        className="object-cover"
      />
    </figure>
  );
}

/** Overview: the summary in full, then who it's for. */
export function JourneyOverview({ journey }: Props) {
  return (
    <DetailBlock id="overview" title={journeyHeadings.overview(journey)}>
      <div className="flex flex-col gap-3">
        {journey.summary.map((paragraph) => (
          <p key={paragraph} className={sectionText.body}>
            {paragraph}
          </p>
        ))}
      </div>
      {journey.whoItsFor && (
        <div className="flex flex-col gap-1.5">
          <p className={capsClass}>Who it’s for</p>
          <p className={sectionText.body}>{journey.whoItsFor}</p>
        </div>
      )}
    </DetailBlock>
  );
}

/** Highlights: what makes the journey, inside the Overview's part of the page. */
export function JourneyHighlights({ journey }: Props) {
  if (journey.highlights.length === 0) return null;
  return (
    <DetailBlock id="highlights" title={journeyHeadings.highlights}>
      <ul className="grid gap-x-10 md:grid-cols-2">
        {journey.highlights.map((h) => (
          <li key={h} className={`flex gap-3.5 border-t border-cloud py-3.5 ${sectionText.body}`}>
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-yellow" />
            {h}
          </li>
        ))}
      </ul>
    </DetailBlock>
  );
}

/** What's included and what's not: two open lists (docs/05 §6). */
export function JourneyInclusions({ journey }: Props) {
  const { whatsIncluded, whatsExcluded } = journey;
  if (whatsIncluded.length === 0 && whatsExcluded.length === 0) return null;
  return (
    <DetailBlock id="included" title={journeyHeadings.included(journey)}>
      <div className="grid gap-x-16 gap-y-9 md:grid-cols-2">
        {whatsIncluded.length > 0 && <InclusionList title="Included" items={whatsIncluded} included />}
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
    <div>
      <h3 className={`border-b border-cloud pb-3 ${capsClass}`}>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item} className={`grid grid-cols-[1rem_minmax(0,1fr)] gap-3.5 border-b border-cloud py-3.5 ${sectionText.body}`}>
            <svg aria-hidden="true" viewBox="0 0 16 16" className={`mt-1 size-4 ${included ? "text-green" : "text-red"}`}>
              <path
                d={included ? "M2.5 8.5l3.5 3.5L13.5 4" : "M3.5 8h9"}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>
              <span className="sr-only">{included ? "Included: " : "Not included: "}</span>
              {item}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Itinerary: the numbered day list (docs/05 §6), with an "Open all days" control. */
export function JourneyItinerary({ journey }: Props) {
  const { route, itinerary } = journey;
  if (route.length === 0 && itinerary.length === 0) return null;
  const nights = route.reduce((sum, stop) => sum + stop.nights, 0);
  const summary = [
    plural(journey.duration, "day"),
    nights > 0 && plural(nights, "night"),
    route.length > 0 && plural(route.length, "stay"),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <DetailBlock id="itinerary" title={journeyHeadings.itinerary(journey)} intro={summary}>
      {itinerary.length > 0 && (
        <div className="flex flex-col gap-4">
          <ExpandAll targetId="itinerary-days" />
          <ol id="itinerary-days" className="border-t border-cloud">
            {itinerary.map((d, i) => (
              <li key={d.day}>
                <details open={i === 0} className="group border-b border-cloud">
                  <summary className="grid cursor-pointer list-none grid-cols-[2.75rem_minmax(0,1fr)_1rem] items-start gap-x-3.5 gap-y-1.5 py-5 pr-1 transition-colors md:grid-cols-[3.875rem_minmax(0,1fr)_auto_1rem] md:items-center md:gap-x-[1.375rem] md:py-6 md:pr-3.5 [@media(hover:hover)]:hover:bg-mist [&::-webkit-details-marker]:hidden">
                    <span
                      aria-hidden="true"
                      className="text-[1.5rem] leading-none font-bold tracking-[-0.05em] text-[#e3e8e6] tabular-nums transition-colors group-open:text-yellow md:pl-1 md:text-[2rem]"
                    >
                      {journeyNo(d.day)}
                    </span>
                    <h3 className="text-[0.96875rem] leading-snug font-bold tracking-[0.01em] text-[#2d3b3b] uppercase transition-colors group-open:text-ink md:text-[1.0625rem]">
                      <span className="sr-only">Day {d.day}: </span>
                      {d.title}
                    </h3>
                    <span className="col-start-2 row-start-2 text-[0.6875rem] font-bold tracking-[0.14em] text-caps uppercase md:col-start-3 md:row-start-1 md:text-[0.75rem] md:tracking-[0.16em] md:whitespace-nowrap">
                      {d.location}
                    </span>
                    <svg
                      viewBox="0 0 14 14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="col-start-3 row-start-1 mt-1 size-3.5 text-[#a9c0bd] transition-[rotate,color] duration-300 group-open:rotate-180 group-open:text-yellow md:col-start-4 md:mt-0"
                    >
                      <path d="M2.5 5l4.5 4.5L11.5 5" />
                    </svg>
                  </summary>
                  <p className={`mb-6 ml-[3.625rem] border-l-2 border-yellow/45 pl-4 md:mb-6 md:ml-[5.25rem] md:pr-14 md:pl-[1.375rem] ${sectionText.body} ${sectionText.measure}`}>
                    {d.description}
                  </p>
                </details>
              </li>
            ))}
          </ol>
        </div>
      )}
    </DetailBlock>
  );
}

/** Experiences */
export function JourneyExperiences({ journey }: Props) {
  if (journey.experiences.length === 0) return null;
  return (
    <DetailBlock id="experiences" title={journeyHeadings.experiences}>
      <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {journey.experiences.map((e) => (
          <li key={e.title} className="flex flex-col gap-3.5">
            {e.image && (
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-mist">
                <Image
                  src={e.image.src}
                  alt={e.image.alt}
                  fill
                  sizes="(min-width: 1024px) 28vw, (min-width: 640px) 50vw, 100vw"
                  unoptimized={e.image.src.endsWith(".svg")}
                  className="object-cover"
                />
              </div>
            )}
            <h3 className="text-[1.1875rem] font-bold tracking-[-0.02em]">{e.title}</h3>
            <p className={sectionText.body}>{e.description}</p>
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

/** Good to know: this journey's notes, the destination's points by topic, then the review date. */
export function JourneyMustKnow({ journey }: Props) {
  const { goodToKnow, lastReviewedAt } = journey;
  const footer = lastReviewedAt ? (
    <p className="text-small text-dusk">
      Last reviewed <time dateTime={lastReviewedAt}>{formatDate(lastReviewedAt)}</time>
    </p>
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

/** Why this journey is paced the way it is: the reasoning, then the pacing points. */
export function JourneyPacing({ journey }: Props) {
  const { whyThisJourney } = journey;
  if (!whyThisJourney.body && whyThisJourney.pacingPoints.length === 0) return null;
  return (
    <DetailBlock id="pacing" title={journeyHeadings.pacing}>
      {whyThisJourney.body && (
        <p className={`${sectionText.body} ${sectionText.measure}`}>{whyThisJourney.body}</p>
      )}
      {whyThisJourney.pacingPoints.length > 0 && (
        <ul className="grid gap-x-10 md:grid-cols-2">
          {whyThisJourney.pacingPoints.map((p) => (
            <li key={p} className={`flex gap-3.5 border-t border-cloud py-3.5 ${sectionText.body}`}>
              <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-yellow" />
              {p}
            </li>
          ))}
        </ul>
      )}
    </DetailBlock>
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

const bookingSteps = [
  { title: "Tell us about your trip", text: "Your dates, who’s coming and anything you’d change." },
  { title: "Get a draft plan", text: "With the stays, the days and the price." },
  { title: "Change it until it’s right", text: "As many rounds as you need." },
  { title: "Confirm with a deposit", text: "We book everything and send you the details." },
];

/** How booking works: the same four steps for every journey. */
export function JourneyBookingSteps() {
  return (
    <DetailBlock id="booking" title={journeyHeadings.booking}>
      <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
        {bookingSteps.map((step, i) => (
          <li key={step.title} className="flex flex-col gap-1.5 border-t border-cloud py-4">
            <span className={capsClass}>Step {journeyNo(i + 1)}</span>
            <span className="text-[1.0625rem] font-bold tracking-[-0.02em]">{step.title}</span>
            <span className="text-body">{step.text}</span>
          </li>
        ))}
      </ol>
    </DetailBlock>
  );
}

/**
 * The trip card (docs/05 §6): the price with its helper, the facts as a two-by-two grid, Plan this
 * trip and Talk to us. It sits beside the Overview and Itinerary and stops at the itinerary's end.
 */
export async function JourneySidebar({ journey }: Props) {
  const { indicativePrice } = journey;
  const { length, stays } = routeFacts(journey);
  const business = await getBusiness();
  const talk = whatsAppLink(
    `Hi NoRush, I have a question about ${journey.title}: ${absoluteUrl(`/journeys/${journey.slug}`)}`,
    business.whatsapp,
  );
  const facts = [
    { label: "Length", value: length },
    { label: "Stays", value: stays },
    { label: "Best months", value: journey.bestSeason },
    { label: "Pace", value: journey.paceLabel },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));
  const priceLines = [
    "This is an indicative price. The actual price depends on your travel dates and inclusions.",
    ...(indicativePrice?.note ? [indicativePrice.note] : []),
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-[1.5rem] bg-white p-7 shadow-[0_18px_44px_-18px_rgb(14_30_30/0.28),0_0_0_1px_var(--color-cloud)]">
        {indicativePrice ? (
          <>
            <p className="text-[0.875rem] text-dusk">From</p>
            <div className="flex items-center gap-2.5">
              <p className="text-[2.125rem] leading-tight font-bold tracking-[-0.04em]">
                {formatMoney(indicativePrice.from)}
                <span aria-hidden="true" className="ml-0.5 align-[0.32em] text-[0.8em] leading-none text-mustard">
                  *
                </span>
                <span className="sr-only"> (indicative price)</span>
              </p>
              <PriceHelp title="What changes the price" lines={priceLines} />
            </div>
            {indicativePrice.basis && <p className="text-[0.875rem] text-dusk">{indicativePrice.basis}</p>}
          </>
        ) : (
          <p className="text-body-lg font-semibold">Priced around your trip</p>
        )}
        {facts.length > 0 && (
          <dl className="my-5 grid grid-cols-2 gap-x-4 gap-y-3.5 border-y border-cloud py-4">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-[0.78125rem] text-dusk">{f.label}</dt>
                <dd className="text-[0.90625rem] leading-snug font-bold tracking-[-0.015em]">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="grid gap-2.5">
          <PlanThisJourneyCta journeySlug={journey.slug} className="w-full" />
          {talk && (
            <a
              href={talk}
              // The floating WhatsApp button steps aside while this one is on screen.
              data-whatsapp-inline
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-white px-6 font-semibold text-pine shadow-[inset_0_0_0_1.5px_var(--color-pine)] transition-colors hover:bg-pine hover:text-white"
            >
              Talk to us
              <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
            </a>
          )}
        </div>
        <p className="mt-3.5 text-center text-small text-dusk">
          We’ll tailor it to you and reply within 1 working day.
        </p>
      </div>
      <p aria-hidden="true" className="-rotate-2 text-center font-hand text-[1.75rem] leading-none text-pine">
        Your dates. Your pace.
      </p>
    </div>
  );
}

/** Closing section: plan this trip, or talk to us. */
export function JourneyPlanCta({ journey }: Props) {
  return (
    <ClosingCta
      eyebrow="Ready when you are"
      title="Take the slow road."
      text="Tell us your dates and who’s coming. We’ll plan this trip around your pace."
      action={<PlanThisJourneyCta journeySlug={journey.slug} />}
    />
  );
}
