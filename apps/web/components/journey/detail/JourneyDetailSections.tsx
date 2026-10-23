// Journey Detail template (blueprint §10; playbook Phase 6). Layout (owner decision, 23 October
// 2026): hero and trail full width; then a content column with section tabs (JourneySubnav) beside
// a sticky sidebar (JourneySidebar); then the closing call to action. Every block renders from
// typed JourneyDetail data; nothing here is journey-specific.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AspectFrame, Eyebrow, Heading, PauseIcon, Text, buttonClasses } from "@norush/ui";
import { formatDate, formatMoney, plural } from "@/lib/format";
import { ClosingCta } from "../../site/ClosingCta";
import { HeroTextCta, PlanThisJourneyCta } from "../../site/Cta";
import { CardPhotoShade } from "../../site/CardPhotoShade";
import { PageHero } from "../../site/PageHero";
import { QuestionList } from "../../site/QuestionList";
import type { JourneyDetail } from "../types";
import { ExpandAll } from "./ExpandAll";
import { FactIcon, type FactIconName } from "./FactIcon";

type Props = { journey: JourneyDetail };

const journeyNo = (n: number) => String(n).padStart(2, "0");

/** The sections that get a tab, in page order; only those with content are shown. */
export function journeySections(journey: JourneyDetail): { id: string; label: string }[] {
  return [
    { id: "overview", label: "Overview", show: true },
    { id: "route", label: "Route", show: journey.route.length > 0 },
    { id: "itinerary", label: "Itinerary", show: journey.itinerary.length > 0 },
    { id: "experiences", label: "Experiences", show: journey.experiences.length > 0 },
    { id: "stays", label: "Stays", show: journey.stays.length > 0 },
    { id: "make-it-yours", label: "Make It Yours", show: journey.waysToTailor.length > 0 },
    {
      id: "good-to-know",
      label: "Good to Know",
      show: journey.goodToKnow.length > 0 || Boolean(journey.lastReviewedAt),
    },
    { id: "questions", label: "Questions", show: journey.faqs.length > 0 },
  ]
    .filter((s) => s.show)
    .map(({ id, label }) => ({ id, label }));
}

/** One block of the content column. Anchored for its tab, clear of the pinned tab bar. */
function Block({
  id,
  title,
  eyebrow,
  intro,
  children,
}: {
  id: string;
  title: ReactNode;
  eyebrow?: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex scroll-mt-[calc(var(--nav-bottom)+var(--subnav-h)+1.5rem)] flex-col gap-8 border-t border-cloud py-12 first:border-t-0 first:pt-10 [nav+&]:border-t-0 [nav+&]:pt-10"
    >
      <div className="flex flex-col gap-3">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <Heading size="h2" id={`${id}-title`}>
          {title}
        </Heading>
        {intro && (
          <Text size="body-lg" muted className="max-w-2xl">
            {intro}
          </Text>
        )}
      </div>
      {children}
    </section>
  );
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

/** Overview: at a glance, summary, who it's for, what's included, highlights and pacing. */
export function JourneyOverview({ journey }: Props) {
  const { whyThisJourney } = journey;
  return (
    <Block
      id="overview"
      eyebrow="Overview"
      title={
        <>
          {plural(journey.duration, "day")}
          {journey.route.length > 0 && `, ${plural(journey.route.length, "base")}`}
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {journey.summary.map((paragraph) => (
          <Text key={paragraph} size="body-lg">
            {paragraph}
          </Text>
        ))}
      </div>

      {(journey.whoItsFor || journey.whatsIncluded.length > 0) && (
        <dl className="grid gap-6 border-t border-cloud pt-6 sm:grid-cols-2">
          {journey.whoItsFor && (
            <div className="flex flex-col gap-2">
              <dt className="text-small font-medium text-dusk">Who it’s for</dt>
              <dd className="text-body">{journey.whoItsFor}</dd>
            </div>
          )}
          {journey.whatsIncluded.length > 0 && (
            <div className="flex flex-col gap-2">
              <dt className="text-small font-medium text-dusk">What’s included</dt>
              <dd>
                <ul className="flex flex-col gap-1.5 text-body">
                  {journey.whatsIncluded.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 size-1.5 shrink-0 rounded-full bg-terracotta"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
        </dl>
      )}

      {journey.highlights.length > 0 && (
        <div className="flex flex-col gap-4">
          <h3 className="text-h3">Highlights</h3>
          <ul className="grid gap-x-10 gap-y-4 md:grid-cols-2">
            {journey.highlights.map((h) => (
              <li key={h} className="flex gap-4 border-t border-cloud pt-4 text-body">
                <span
                  aria-hidden="true"
                  className="mt-2.5 size-2 shrink-0 rounded-full bg-terracotta"
                />
                {h}
              </li>
            ))}
          </ul>
        </div>
      )}

      {(whyThisJourney.body || whyThisJourney.pacingPoints.length > 0) && (
        <div className="flex flex-col gap-5 rounded-card bg-ink p-8 text-white">
          <Eyebrow tone="inverse">NoRush Pacing</Eyebrow>
          <h3 className="text-h3">Why this journey</h3>
          {whyThisJourney.body && (
            <Text size="body-lg" className="text-cloud">
              {whyThisJourney.body}
            </Text>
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
        </div>
      )}
    </Block>
  );
}

/** Route */
export function JourneyRoute({ journey }: Props) {
  if (journey.route.length === 0) return null;
  const totalNights = journey.route.reduce((sum, stop) => sum + stop.nights, 0);
  return (
    <Block
      id="route"
      title="Route"
      intro={`${plural(totalNights, "night")} across ${plural(journey.route.length, "base")}.`}
    >
      <ol className="flex flex-col gap-8 md:flex-row md:gap-6">
        {journey.route.map((stop, i) => (
          <li
            key={stop.place}
            className="relative flex flex-1 flex-col gap-2 border-t-2 border-ink pt-6"
          >
            <span
              aria-hidden="true"
              className="absolute -top-[7px] left-0 size-3 rounded-full border-2 border-ink bg-white"
            />
            <span className="text-small font-medium text-terracotta-deep">
              Stop {i + 1} · {plural(stop.nights, "night")}
            </span>
            <Heading size="h3" as="h3" className="font-light">
              {stop.place}
            </Heading>
            {stop.note && <Text muted>{stop.note}</Text>}
          </li>
        ))}
      </ol>
    </Block>
  );
}

/** Day-by-day itinerary */
export function JourneyItinerary({ journey }: Props) {
  if (journey.itinerary.length === 0) return null;
  return (
    <Block id="itinerary" title="Day by day">
      <div className="flex flex-col gap-4">
        <ExpandAll targetId="itinerary-days" />
        {/* Each day opens on its own; several can be open at once. Day 1 starts open. */}
        <ol id="itinerary-days" className="flex flex-col border-b border-cloud">
          {journey.itinerary.map((d, i) => (
            <li key={d.day}>
              <details open={i === 0} className="group border-t border-cloud">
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
                    <h3 className="text-body-lg font-medium">{d.title}</h3>
                  </div>
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-terracotta text-small text-terracotta transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <Text muted className="-mt-1 max-w-2xl pb-6 md:ml-40">
                  {d.description}
                </Text>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </Block>
  );
}

/** Experiences */
export function JourneyExperiences({ journey }: Props) {
  if (journey.experiences.length === 0) return null;
  return (
    <Block id="experiences" title="Experiences">
      <ul className="grid gap-7 sm:grid-cols-2">
        {journey.experiences.map((e) => (
          <li key={e.title} className="flex flex-col gap-4">
            <AspectFrame ratio="classic">
              {e.image && (
                <Image
                  src={e.image.src}
                  alt={e.image.alt}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                  unoptimized={e.image.src.endsWith(".svg")}
                  className="card-photo object-cover"
                />
              )}
              <CardPhotoShade />
            </AspectFrame>
            <h3 className="text-h3 font-light">{e.title}</h3>
            <Text muted>{e.description}</Text>
          </li>
        ))}
      </ul>
    </Block>
  );
}

/** Stays */
export function JourneyStays({ journey }: Props) {
  if (journey.stays.length === 0) return null;
  return (
    <Block id="stays" title="Stays">
      <ul className="grid gap-5 sm:grid-cols-2">
        {journey.stays.map((s) => (
          <li
            key={`${s.location}-${s.name}`}
            className="flex flex-col gap-3 rounded-card border border-cloud bg-white p-6"
          >
            <Text size="meta" as="span">
              {s.location} · {plural(s.nights, "night")}
            </Text>
            <h3 className="text-h3 font-light">{s.name}</h3>
            <Text muted>{s.description}</Text>
          </li>
        ))}
      </ul>
    </Block>
  );
}

/** Ways to make it yours */
export function JourneyWaysToTailor({ journey }: Props) {
  if (journey.waysToTailor.length === 0) return null;
  return (
    <Block
      id="make-it-yours"
      eyebrow="Flexible Where It Matters"
      title="Ways to make it yours"
      intro="Start with our recommended journey, then shape it around your interests, family, pace or priorities."
    >
      <ul className="flex flex-col gap-3">
        {journey.waysToTailor.map((w) => (
          <li
            key={w}
            className="flex items-center gap-4 rounded-input border border-cloud bg-white px-5 py-4 text-body"
          >
            <span aria-hidden="true" className="h-[1.5px] w-4 shrink-0 bg-terracotta" />
            {w}
          </li>
        ))}
      </ul>
    </Block>
  );
}

/** Good to know (the price lives in the sidebar) */
export function JourneyGoodToKnow({ journey }: Props) {
  const { indicativePrice, goodToKnow, lastReviewedAt } = journey;
  if (goodToKnow.length === 0 && !lastReviewedAt) return null;
  return (
    <Block id="good-to-know" title="Good to know">
      {goodToKnow.length > 0 && (
        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {goodToKnow.map((g) => (
            <div key={g.label} className="flex flex-col gap-1 border-t border-cloud pt-4">
              <dt className="text-small font-medium text-dusk">{g.label}</dt>
              <dd className="text-body">{g.text}</dd>
            </div>
          ))}
        </dl>
      )}
      {indicativePrice?.note && <Text muted>{indicativePrice.note}</Text>}
      {lastReviewedAt && (
        <Text size="meta">
          Last reviewed <time dateTime={lastReviewedAt}>{formatDate(lastReviewedAt)}</time>
        </Text>
      )}
    </Block>
  );
}

/** Questions */
export function JourneyQuestions({ journey }: Props) {
  if (journey.faqs.length === 0) return null;
  return (
    <Block id="questions" title="Questions">
      <QuestionList items={journey.faqs} name="faq" />
    </Block>
  );
}

/** About this journey: the key facts at a glance, in a card at the top of the content. */
export function JourneyAbout({ journey }: Props) {
  const nights = journey.route.reduce((sum, stop) => sum + stop.nights, 0);
  const first = journey.route[0]?.place;
  const last = journey.route.at(-1)?.place;
  const facts: { icon: FactIconName; label: string; value: string | undefined }[] = [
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
  return (
    <section
      aria-labelledby="about-journey"
      // Proportions after the owner's reference (24 October 2026): a soft lift off the white page,
      // generous inner space, four columns, larger labels and clearly weightier values.
      className="flex flex-col gap-9 rounded-[1.25rem] border border-cloud bg-white px-6 py-8 shadow-[0_2px_12px_-4px_rgb(29_36_48/0.12)] md:px-10 md:py-10"
    >
      <h2 id="about-journey" className="text-h3 font-medium">
        About This Journey
      </h2>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3 2xl:grid-cols-4">
        {facts
          .filter((f) => f.value)
          .map((f) => (
            <div key={f.label} className="flex flex-col gap-2.5">
              <dt className="flex items-center gap-2.5 text-body text-dusk">
                <FactIcon name={f.icon} className="size-5 shrink-0 text-dusk" />
                {f.label}
              </dt>
              <dd className="text-[1.25rem] leading-snug font-medium text-ink">{f.value}</dd>
            </div>
          ))}
      </dl>
    </section>
  );
}

/** Journey details: the heading and short introduction above the section tabs. DRAFT copy. */
export function JourneyDetailsIntro({ journey }: Props) {
  return (
    <div className="flex flex-col gap-4 pt-14 pb-8">
      <Heading size="h2">Journey Details</Heading>
      <Text size="body-lg" className="max-w-3xl">
        Everything you need to know about{" "}
        <span className="font-medium text-terracotta-deep">{journey.title}</span>: the route, each
        day in turn, where you stay and what to know before you go. Take your time with it.
      </Text>
    </div>
  );
}

/** Sidebar: price and actions, then a few reassurances. DRAFT copy for the reassurances. */
export function JourneySidebar({ journey }: Props) {
  const { indicativePrice } = journey;
  const reassurances = [
    "Free to enquire, no obligation",
    "Shaped around your dates and pace",
    "Planned by people who know the place",
  ];
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-6 rounded-card border border-cloud bg-white p-6">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-small text-dusk">Duration</span>
            <span className="text-body-lg font-medium">{plural(journey.duration, "day")}</span>
          </div>
          {indicativePrice ? (
            <div className="flex flex-col items-end gap-1 text-right">
              <span className="text-small text-dusk">From</span>
              <span className="text-h3 font-medium text-terracotta-deep">
                {formatMoney(indicativePrice.from)}
              </span>
            </div>
          ) : (
            <span className="text-small text-dusk">Priced around your trip</span>
          )}
        </div>
        {indicativePrice?.basis && (
          <span className="-mt-4 self-end text-small text-dusk">{indicativePrice.basis}</span>
        )}
        <div className="flex flex-col gap-3">
          <PlanThisJourneyCta journeySlug={journey.slug} className="justify-center self-stretch" />
          <Link href="/plan-your-trip" className={buttonClasses("secondary", "w-full py-3")}>
            Not sure yet? Plan your trip
          </Link>
        </div>
      </div>
      <ul className="flex flex-col gap-4 rounded-card border border-cloud bg-white p-6">
        {reassurances.map((r) => (
          <li key={r} className="flex items-center gap-3 text-body">
            <FactIcon name="check" className="size-5 shrink-0 text-terracotta-deep" />
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Closing Plan This Journey call to action */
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
