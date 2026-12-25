// Journey page, V1 redesign (docs/05_NORUSH_WEBSITE_V1_GUIDELINES.md §6–7), in the same look as the
// destination page (owner decision, 17 December 2026). The full-screen photo hero and the
// breadcrumb; then the section menu and the Overview and Itinerary beside the trip card, which
// stops at the end of the itinerary; then full-width sections and the closing section. Every block
// renders from typed JourneyDetail data; nothing here is journey-specific. Sections without content
// are left out.
import Image from "next/image";
import Link from "next/link";
import { Container, buttonClasses, cn } from "@norush/ui";
import { formatDate, formatMoney, plural } from "@/lib/format";
import { getBusiness } from "@/lib/business";
import { whatsAppLink } from "@/lib/contact";
import { absoluteUrl } from "@/lib/seo";
import { ClosingCta } from "../../site/ClosingCta";
import { PlanThisJourneyCta } from "../../site/Cta";
import { customiseHref } from "../../site/navigation";
import { QuestionSection } from "../../site/QuestionSection";
import { WhatsAppIcon } from "../../site/WhatsAppIcon";
import { DetailBlock, sectionText } from "../../detail/DetailBlock";
import { NumberedList } from "../../detail/NumberedList";
import { PhotoCard } from "../../detail/PhotoCard";
import { PhotoHero, type HeroFact } from "../../detail/PhotoHero";
import { SplitSection, SubHeading, TwoToneTitle } from "../../detail/SplitSection";
import { VisaPart, goodToKnowItems, hasVisa } from "../../detail/TravelInfo";
import type { JourneyDetail, JourneyImage } from "../types";
import { ExpandAll } from "./ExpandAll";
import { MomentsRow } from "./MomentsRow";
import { PhotoGallery, type GalleryPhoto } from "./PhotoGallery";
import { PriceHelp } from "./PriceHelp";
import { RevealBar } from "./RevealBar";

type Props = { journey: JourneyDetail };

const journeyNo = (n: number) => String(n).padStart(2, "0");

// Small spaced capitals (docs/05 §4): itinerary details and list labels.
const capsClass = "text-[0.75rem] font-bold tracking-[0.16em] text-caps uppercase";

/** The destination's name, for headings. */
const where = (journey: JourneyDetail) => journey.geography.destination.trim();

/** Nights across the route, and stays and moves between them. */
function routeFacts(journey: JourneyDetail) {
  const nights = journey.route.reduce((sum, stop) => sum + stop.nights, 0);
  const stays = journey.route.length;
  return {
    length:
      nights > 0
        ? `${plural(journey.duration, "day")}, ${plural(nights, "night")}`
        : plural(journey.duration, "day"),
    stays:
      stays > 0 ? `${plural(stays, "stay")}, ${plural(Math.max(stays - 1, 0), "move")}` : undefined,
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
    { id: "photos", label: "Photos", show: galleryPhotos(journey).length >= MIN_GALLERY },
    {
      id: "must-know",
      label: "Good to know",
      show:
        hasVisa(journey.travel) || goodToKnowItems(journey.travel, journey.goodToKnow).length > 0,
    },
    { id: "questions", label: "FAQ", show: journey.faqs.length > 0 },
    { id: "booking", label: "Booking", show: true },
  ]
    .filter((s) => s.show)
    .map(({ id, label }) => ({ id, label }));
}

/** Hero: the photograph, with the title, the short description and the fact row over it. */
export function JourneyHero({ journey }: Props) {
  const { length, stays } = routeFacts(journey);
  const facts = [
    { label: "Length", value: length },
    { label: "Stays", value: stays },
    { label: "Best time", value: journey.bestSeason },
    { label: "Pace", value: journey.paceLabel },
  ].filter((f): f is HeroFact => Boolean(f.value));

  return (
    <PhotoHero
      titleId="journey-title"
      title={journey.title}
      image={journey.heroImage}
      facts={facts}
      crumbs={[{ label: "Journeys", href: "/journeys" }, { label: journey.title }]}
    >
      {journey.shortDescription && (
        <p className="mt-4 max-w-[40em] text-body-lg">{journey.shortDescription}</p>
      )}
    </PhotoHero>
  );
}

/** The promises in the talk strip, ticked. DRAFT copy. */
const talkPoints = ["Customisable pace", "Private trips", "Direct designer support"];

/**
 * "Prefer to talk?" right after the hero (owner decisions, 18 December 2026: option B, with yellow
 * ticks). Pale yellow: the offer and three promises on the left; on the right the message people
 * will send, drawn as a WhatsApp bubble, and Start this chat on the brand yellow. Without a WhatsApp number in Business
 * identity it offers email instead, without the bubble; with neither it is left out.
 */
export async function JourneyTalkStrip({ journey }: Props) {
  const business = await getBusiness();
  const whatsapp = whatsAppLink(
    `Hi NoRush, I have a question about ${journey.title}: ${absoluteUrl(`/journeys/${journey.slug}`)}`,
    business.whatsapp,
  );
  const href = whatsapp ?? (business.email ? `mailto:${business.email}` : undefined);
  if (!href) return null;

  return (
    <section
      aria-labelledby="talk-title"
      className="mt-4 flex flex-col gap-6 rounded-[1.25rem] bg-yellow-tint px-6 py-6 md:flex-row md:items-center md:justify-between md:gap-10 md:px-9 lg:mb-3"
    >
      <div className="flex flex-col gap-1">
        <h2 id="talk-title" className="text-[1.25rem] leading-snug font-bold tracking-[-0.02em]">
          Prefer to talk? Speak to our trip designers.
        </h2>
        <p className="text-[0.9375rem] leading-[1.5] text-ink">
          Ask about the stays, the dates or changing the plan. We’ll help you shape it.
        </p>
        <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.9375rem] font-semibold">
          {talkPoints.map((point) => (
            <li key={point} className="flex items-center gap-2">
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="size-3.5 shrink-0 text-yellow"
              >
                <path d="M3 8.5l3.2 3.2L13 4.5" />
              </svg>
              {point}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex shrink-0 flex-col items-start gap-2.5 md:w-[20.5rem] md:items-end">
        {whatsapp && (
          // A picture of the message, so it is clear what happens next; the link below sends it.
          <p
            aria-hidden="true"
            className="rounded-[0.875rem] rounded-br-[0.25rem] bg-[#DCF8C6] px-3.5 pt-2.5 pb-2 text-[0.90625rem] leading-[1.4] shadow-[0_1px_2px_rgb(0_0_0/0.12)]"
          >
            Hi NoRush, I have a question about <b>{journey.title}</b>
            <span className="mt-0.5 block text-right text-[0.6875rem] text-[#5d7a6b]">✓✓</span>
          </p>
        )}
        <a
          href={href}
          {...(whatsapp
            ? { target: "_blank", rel: "noopener noreferrer", "data-whatsapp-inline": true }
            : {})}
          className={buttonClasses("primary")}
        >
          {whatsapp && <WhatsAppIcon className="size-5" />}
          {whatsapp ? "Start this chat" : "Email us"}
          {whatsapp && <span className="sr-only"> on WhatsApp (opens in a new tab)</span>}
        </a>
        <small className="text-[0.8125rem] text-dusk">We reply within 1 working day.</small>
      </div>
    </section>
  );
}

/**
 * Overview, beside the trip card (so one column, no postcard; owner decision, 17 December 2026):
 * about the journey, why it is paced this way, then the moments to remember as photo cards.
 */
export function JourneyOverview({ journey }: Props) {
  const { summary, whoItsFor, whyThisJourney: why, highlights } = journey;
  return (
    <DetailBlock
      id="overview"
      title={<TwoToneTitle end="the NoRush way.">{journey.title}</TwoToneTitle>}
    >
      <div className="flex flex-col gap-10">
        {(summary.length > 0 || whoItsFor) && (
          <div className="flex flex-col gap-3">
            <SubHeading>About this journey</SubHeading>
            {summary.map((paragraph) => (
              <p key={paragraph} className={sectionText.body}>
                {paragraph}
              </p>
            ))}
            {whoItsFor && (
              <p className={sectionText.body}>
                <span className="font-bold">Who it’s for: </span>
                {whoItsFor}
              </p>
            )}
          </div>
        )}
        {(why.body || why.pacingPoints.length > 0) && (
          <div className="flex flex-col gap-3">
            <SubHeading>Why we’ve paced it this way</SubHeading>
            {why.body && <p className={sectionText.body}>{why.body}</p>}
            {why.pacingPoints.length > 0 && (
              <ul className="mt-1 flex flex-wrap gap-2">
                {why.pacingPoints.map((p) => (
                  <li
                    key={p}
                    className="rounded-full bg-mist px-3.5 py-1.5 text-[0.875rem] font-semibold text-pine"
                  >
                    {p}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {highlights.length > 0 && (
          <div className="flex flex-col gap-4">
            <SubHeading>Moments you’ll remember</SubHeading>
            <MomentCards journey={journey} />
          </div>
        )}
      </div>
    </DetailBlock>
  );
}

/** The journey's photos for the moment cards: experiences first, then the destination and hero. */
function momentPhotos(journey: JourneyDetail): JourneyImage[] {
  const all = [
    ...journey.experiences.flatMap((e) => (e.image ? [e.image] : [])),
    ...(journey.destinationImage ? [journey.destinationImage] : []),
    journey.heroImage,
  ];
  return all.filter((p, i) => all.findIndex((q) => q.src === p.src) === i);
}

/**
 * Moments you'll remember as cards (owner decision, 23 December 2026): a photo above each moment's
 * title, two in view beside the trip card, moved along by "Next moment" or a swipe. Moments have
 * no photo of their own in the admin yet, so the journey's photos stand in, repeating when there
 * are fewer photos than moments.
 */
function MomentCards({ journey }: Props) {
  const { highlights } = journey;
  const photos = momentPhotos(journey);
  return (
    <MomentsRow count={highlights.length} perRow={2}>
      {highlights.map((title, i) => {
        // The hero photo is always there, so photos is never empty.
        const photo = photos[i % photos.length]!;
        return (
          <li
            key={title}
            className="flex w-[82%] shrink-0 snap-start flex-col gap-4 rounded-[1rem] bg-mist p-4 sm:w-[calc((100%-1.5rem)/2)]"
          >
            <div className="relative aspect-[3/2] overflow-hidden rounded-[0.875rem] bg-cloud">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 80vw"
                unoptimized={photo.src.endsWith(".svg")}
                className="object-cover"
              />
            </div>
            <h3 className="px-1 pb-1 text-[1.0625rem] leading-snug font-semibold tracking-[-0.015em]">
              {title}
            </h3>
          </li>
        );
      })}
    </MomentsRow>
  );
}

/** What's included and what's not: two open lists (docs/05 §6). */
export function JourneyInclusions({ journey }: Props) {
  const { whatsIncluded, whatsExcluded } = journey;
  if (whatsIncluded.length === 0 && whatsExcluded.length === 0) return null;
  return (
    <DetailBlock
      id="included"
      title={
        <TwoToneTitle end={whatsExcluded.length > 0 ? "and what’s not." : "in your trip."}>
          What’s included
        </TwoToneTitle>
      }
    >
      <div className="grid gap-x-16 gap-y-9 md:grid-cols-2">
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
    <div>
      <h3 className={`border-b border-cloud pb-3 ${capsClass}`}>{title}</h3>
      <ul>
        {items.map((item) => (
          <li
            key={item}
            className={`grid grid-cols-[1rem_minmax(0,1fr)] gap-3.5 border-b border-cloud py-3.5 ${sectionText.body}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className={`mt-1 size-4 ${included ? "text-green" : "text-red"}`}
            >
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

const MEAL_NAMES: Record<string, string> = { B: "Breakfast", L: "Lunch", D: "Dinner" };
const altitudeFormat = new Intl.NumberFormat("en-GB");

/** "3,500 m (11,483 ft)": metres as entered, and feet for those who think in feet. */
const altitudeText = (metres: number) =>
  `${altitudeFormat.format(metres)} m (${altitudeFormat.format(Math.round(metres * 3.28084))} ft)`;

/**
 * An open itinerary day (owner request, 23 December 2026): the subtitle, the description, then the
 * day's facts (distance, travel time, altitude, stay, meals), with its photo beside them on wide
 * screens and below on phones. Anything not filled in is left out.
 */
function DayDetails({ day }: { day: JourneyDetail["itinerary"][number] }) {
  const facts = [
    { label: "Distance", value: day.distance },
    { label: "Travel time", value: day.travelTime },
    { label: "Altitude", value: day.altitudeM ? altitudeText(day.altitudeM) : undefined },
    { label: "Stay", value: day.stay },
    {
      label: "Meals",
      value: day.meals.length > 0 ? day.meals.map((m) => MEAL_NAMES[m] ?? m).join(", ") : undefined,
    },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <div
      className={cn(
        "mb-6 ml-[3.625rem] grid gap-5 border-l-2 border-yellow/45 pl-4 md:ml-[5.25rem] md:pr-14 md:pl-[1.375rem]",
        day.image && "lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-8",
      )}
    >
      <div className={`flex flex-col gap-3 ${sectionText.measure}`}>
        {day.subtitle && (
          <p className="text-[1.0625rem] leading-snug font-semibold tracking-[-0.01em]">
            {day.subtitle}
          </p>
        )}
        <p className={sectionText.body}>{day.description}</p>
        {facts.length > 0 && (
          <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-cloud pt-4 sm:grid-cols-3">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-[0.78125rem] text-dusk">{f.label}</dt>
                <dd className="text-[0.90625rem] leading-snug font-bold tracking-[-0.015em]">
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {day.image && (
        <div className="relative aspect-[3/2] self-start overflow-hidden rounded-[0.875rem] bg-mist">
          <Image
            src={day.image.src}
            alt={day.image.alt}
            fill
            sizes="(min-width: 1024px) 18rem, 80vw"
            unoptimized={day.image.src.endsWith(".svg")}
            className="object-cover"
          />
        </div>
      )}
    </div>
  );
}

/** Itinerary: the numbered day list (docs/05 §6), with an "Open all days" control. */
export function JourneyItinerary({ journey }: Props) {
  const { route, itinerary } = journey;
  if (route.length === 0 && itinerary.length === 0) return null;
  const nights = route.reduce((sum, stop) => sum + stop.nights, 0);
  // The days are in the title.
  const summary = [
    nights > 0 && plural(nights, "night"),
    route.length > 0 && plural(route.length, "stay"),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <DetailBlock
      id="itinerary"
      title={
        <TwoToneTitle end={where(journey) ? `in ${where(journey)}.` : "day by day."}>
          Your {plural(journey.duration, "day")}
        </TwoToneTitle>
      }
      intro={summary}
    >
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
                  <DayDetails day={d} />
                </details>
              </li>
            ))}
          </ol>
        </div>
      )}
    </DetailBlock>
  );
}

/** Experiences, as cards in the home page's postcard frame. */
export function JourneyExperiences({ journey }: Props) {
  if (journey.experiences.length === 0) return null;
  return (
    <DetailBlock
      id="experiences"
      title={<TwoToneTitle end="chosen for you.">Experiences</TwoToneTitle>}
    >
      <ul className="mt-2 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {journey.experiences.map((e) => (
          <PhotoCard
            key={e.title}
            image={e.image}
            title={e.title}
            text={e.description}
            sizes="(min-width: 1024px) 28vw, (min-width: 640px) 50vw, 100vw"
          />
        ))}
      </ul>
    </DetailBlock>
  );
}

/** The gallery shows only when the journey has at least this many photos. */
const MIN_GALLERY = 3;

/**
 * Every distinct photo the journey has, for the gallery: the hero, the experiences (captioned with
 * their names), then the destination. There is no gallery field in the admin (owner decision,
 * 23 December 2026: existing photos only).
 */
function galleryPhotos(journey: JourneyDetail): GalleryPhoto[] {
  const all: GalleryPhoto[] = [
    { ...journey.heroImage, caption: journey.title },
    ...journey.experiences.flatMap((e) => (e.image ? [{ ...e.image, caption: e.title }] : [])),
    ...(journey.destinationImage
      ? [{ ...journey.destinationImage, caption: where(journey) || undefined }]
      : []),
  ];
  return all.filter((p, i) => all.findIndex((q) => q.src === p.src) === i);
}

/** Photos: one large photo with thumbnails (owner decision, 23 December 2026: design D). */
export function JourneyGallery({ journey }: Props) {
  const photos = galleryPhotos(journey);
  if (photos.length < MIN_GALLERY) return null;
  return (
    <DetailBlock id="photos" title={<TwoToneTitle end="from the journey.">Photos</TwoToneTitle>}>
      <PhotoGallery photos={photos} />
    </DetailBlock>
  );
}

/**
 * The destination's photo, unless it is already on this page. Then the hero again, which is far
 * above, rather than one of the experience cards just above.
 */
function beforeYouGoImage({ heroImage, destinationImage, experiences }: JourneyDetail) {
  const shown = experiences.some((e) => e.image?.src === destinationImage?.src);
  return destinationImage && !shown ? destinationImage : heroImage;
}

/** Before you go: this journey's notes and the destination's points, numbered; then the visa rules. */
export function JourneyBeforeYouGo({ journey }: Props) {
  const { travel, goodToKnow, lastReviewedAt } = journey;
  const items = goodToKnowItems(travel, goodToKnow);
  const visa = hasVisa(travel);
  if (items.length === 0 && !visa) return null;
  const place = where(journey);
  return (
    <SplitSection
      id="must-know"
      title="Before you go"
      titleEnd={place ? `to ${place}.` : "on this journey."}
      lead={`The practical things worth knowing${visa ? ", and the visa rules" : ""}.`}
      image={beforeYouGoImage(journey)}
      caption={place || journey.title}
    >
      {items.length > 0 && (
        <div className="flex flex-col gap-4">
          <SubHeading>Good to know</SubHeading>
          <NumberedList
            items={items.map((i) => ({
              title: i.title,
              content: <p className={sectionText.body}>{i.text}</p>,
            }))}
          />
        </div>
      )}
      <VisaPart travel={travel} place={place} />
      {lastReviewedAt && (
        <p className="text-small text-dusk">
          Last reviewed <time dateTime={lastReviewedAt}>{formatDate(lastReviewedAt)}</time>
        </p>
      )}
    </SplitSection>
  );
}

/** FAQ, split like The NoRush Way on the home and About pages; the first answer starts open. */
export function JourneyQuestions({ journey }: Props) {
  if (journey.faqs.length === 0) return null;
  return (
    <QuestionSection
      id="questions"
      name="faq"
      title={<TwoToneTitle end="about this journey.">Your questions</TwoToneTitle>}
      items={journey.faqs}
      belowSectionMenu
      inPage
    />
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
    <DetailBlock
      id="booking"
      title={<TwoToneTitle end="in four steps.">How booking works</TwoToneTitle>}
    >
      <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
        {bookingSteps.map((step, i) => (
          <li key={step.title} className="flex flex-col gap-1.5 border-t border-cloud py-4">
            <span
              aria-hidden="true"
              className="mb-1.5 text-[1.625rem] leading-none font-bold tracking-[-0.05em] text-yellow tabular-nums"
            >
              {journeyNo(i + 1)}
            </span>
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
 * trip and Talk to us. It sits beside the Overview and stops where the Itinerary starts, where the
 * bar at the foot of the screen (JourneyBottomBar) takes over.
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
  ].filter((f): f is HeroFact => Boolean(f.value));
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
                <span
                  aria-hidden="true"
                  className="ml-0.5 align-[0.32em] text-[0.8em] leading-none text-mustard"
                >
                  *
                </span>
                <span className="sr-only"> (indicative price)</span>
              </p>
              <PriceHelp title="What changes the price" lines={priceLines} />
            </div>
            {indicativePrice.basis && (
              <p className="text-[0.875rem] text-dusk">{indicativePrice.basis}</p>
            )}
          </>
        ) : (
          <p className="text-body-lg font-semibold">Priced around your trip</p>
        )}
        {facts.length > 0 && (
          <dl className="my-5 grid grid-cols-2 gap-x-4 gap-y-3.5 border-y border-cloud py-4">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-[0.78125rem] text-dusk">{f.label}</dt>
                <dd className="text-[0.90625rem] leading-snug font-bold tracking-[-0.015em]">
                  {f.value}
                </dd>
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
        {/* Any journey, group or private, can be changed for the traveller's own group
            (owner decision, 25 December 2026). */}
        <p className="mt-2 text-center">
          <Link
            href={customiseHref(journey.slug)}
            className="inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-pine underline decoration-yellow decoration-2 underline-offset-4 hover:decoration-pine"
          >
            Customise for your group
          </Link>
        </p>
      </div>
      <p
        aria-hidden="true"
        className="-rotate-2 text-center font-hand text-[1.75rem] leading-none text-pine"
      >
        Your dates. Your pace.
      </p>
    </div>
  );
}

/**
 * The trip card as a bar at the foot of the screen (owner decision, 23 December 2026): it takes
 * over from the trip card once the Itinerary starts, and steps aside at the closing section. The
 * journey, length and pace, the price, Talk to us and Plan this trip; phones keep the price and
 * the button. `startId` is where it slides in; without it, once the hero has gone (layout test).
 */
export async function JourneyBottomBar({ journey, startId }: Props & { startId?: string }) {
  const { indicativePrice } = journey;
  const business = await getBusiness();
  const talk = whatsAppLink(
    `Hi NoRush, I have a question about ${journey.title}: ${absoluteUrl(`/journeys/${journey.slug}`)}`,
    business.whatsapp,
  );
  const facts = [plural(journey.duration, "day"), journey.paceLabel].filter(Boolean).join(" · ");

  return (
    <RevealBar startId={startId}>
      <Container className="flex items-center justify-between gap-4 py-3 md:gap-8 md:py-3.5">
        <div className="hidden min-w-0 md:block">
          <p className="truncate pr-1.5 pb-0.5 font-hand text-[1.625rem] leading-[1.1]">
            {journey.title}
          </p>
          <p className="mt-1 text-[0.8125rem] text-dusk">{facts}</p>
        </div>
        <div className="flex min-w-0 items-center gap-4 md:ml-auto md:gap-6">
          {indicativePrice ? (
            <p className="leading-tight">
              <span className="block text-[0.75rem] text-dusk">From</span>
              <span className="text-[1.375rem] font-bold tracking-[-0.03em] md:text-[1.5rem]">
                {formatMoney(indicativePrice.from)}
              </span>
              {indicativePrice.basis && (
                <span className="block text-[0.75rem] text-dusk">{indicativePrice.basis}</span>
              )}
            </p>
          ) : (
            <p className="font-semibold">Priced around your trip</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          {talk && (
            <a
              href={talk}
              data-whatsapp-inline
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-12 items-center justify-center rounded-full bg-white px-6 font-semibold text-pine shadow-[inset_0_0_0_1.5px_var(--color-pine)] transition-colors hover:bg-pine hover:text-white sm:inline-flex"
            >
              Talk to us
              <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
            </a>
          )}
          <PlanThisJourneyCta journeySlug={journey.slug} />
        </div>
      </Container>
    </RevealBar>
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
