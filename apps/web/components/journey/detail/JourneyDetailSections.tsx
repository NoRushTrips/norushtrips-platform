// Journey Detail template sections (blueprint §10; playbook Phase 6), in canonical order.
// Every section renders from typed JourneyDetail data; nothing here is journey-specific.
import Image from "next/image";
import {
  AspectFrame,
  Container,
  Eyebrow,
  Heading,
  PauseIcon,
  Section,
  SectionHeading,
  Text,
} from "@norush/ui";
import { formatDate, formatMoney, plural } from "@/lib/format";
import { ClosingCta } from "../../site/ClosingCta";
import { HeroTextCta, PlanThisJourneyCta } from "../../site/Cta";
import { CardPhotoShade } from "../../site/CardPhotoShade";
import { PageHero } from "../../site/PageHero";
import type { JourneyDetail } from "../types";

type Props = { journey: JourneyDetail };

const journeyNo = (n: number) => String(n).padStart(2, "0");

/** 1 · Hero */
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

/** 2 · At a glance */
export function JourneyAtAGlance({ journey }: Props) {
  const { indicativePrice } = journey;
  const facts: { label: string; value: string; detail?: string }[] = [
    { label: "Duration", value: plural(journey.duration, "day") },
    { label: "Pace", value: journey.paceLabel },
    { label: "Best season", value: journey.bestSeason },
    { label: "Route", value: journey.pacingSummary },
  ];
  if (indicativePrice) {
    facts.push({
      label: "From",
      value: formatMoney(indicativePrice.from),
      detail: indicativePrice.basis,
    });
  }
  return (
    <section aria-labelledby="at-a-glance" className="pb-4">
      <Container>
        <div className="rounded-card border border-cloud bg-white p-6 md:p-8">
          <Eyebrow as="h2" id="at-a-glance" tone="muted" className="mb-6">
            At a Glance
          </Eyebrow>
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
            {facts.map((f) => (
              <div
                key={f.label}
                className="flex flex-col gap-1 lg:border-l lg:border-cloud lg:pl-6 lg:first:border-l-0 lg:first:pl-0"
              >
                <dt className="text-small font-medium tracking-[0.16em] text-dusk uppercase">
                  {f.label}
                </dt>
                <dd className="text-body-lg">{f.value}</dd>
                {f.detail && <dd className="text-small text-dusk">{f.detail}</dd>}
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}

/** 3 · Overview */
export function JourneyOverview({ journey }: Props) {
  return (
    <Section>
      <Container className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="flex flex-col gap-4">
          <Eyebrow>Overview</Eyebrow>
          <Heading size="h2">
            {plural(journey.duration, "day")}
            {journey.route.length > 0 && `, ${plural(journey.route.length, "base")}`}
          </Heading>
        </div>
        <div className="flex flex-col gap-5">
          {journey.summary.map((paragraph) => (
            <Text key={paragraph} size="body-lg">
              {paragraph}
            </Text>
          ))}
          {(journey.whoItsFor || journey.whatsIncluded.length > 0) && (
            <dl className="mt-4 grid gap-6 border-t border-cloud pt-6 sm:grid-cols-2">
              {journey.whoItsFor && (
                <div className="flex flex-col gap-2">
                  <dt className="text-small font-medium tracking-[0.16em] text-dusk uppercase">
                    Who it’s for
                  </dt>
                  <dd className="text-body">{journey.whoItsFor}</dd>
                </div>
              )}
              {journey.whatsIncluded.length > 0 && (
                <div className="flex flex-col gap-2">
                  <dt className="text-small font-medium tracking-[0.16em] text-dusk uppercase">
                    What’s included
                  </dt>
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
        </div>
      </Container>
    </Section>
  );
}

/** 4 · Highlights */
export function JourneyHighlights({ journey }: Props) {
  if (journey.highlights.length === 0) return null;
  return (
    <Section tone="white">
      <Container className="flex flex-col gap-10">
        <SectionHeading title="Highlights" />
        <ul className="grid gap-x-12 gap-y-5 md:grid-cols-2">
          {journey.highlights.map((h) => (
            <li key={h} className="flex gap-4 border-t border-cloud pt-5 text-body-lg">
              <span
                aria-hidden="true"
                className="mt-3 size-2 shrink-0 rounded-full bg-terracotta"
              />
              {h}
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

/** 5 · Why this journey / NoRush pacing */
export function JourneyWhy({ journey }: Props) {
  if (!journey.whyThisJourney.body && journey.whyThisJourney.pacingPoints.length === 0) {
    return null;
  }
  return (
    <Section tone="ink">
      <Container className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="flex flex-col gap-4">
          <Eyebrow tone="inverse">NoRush Pacing</Eyebrow>
          <Heading size="h2">Why this journey</Heading>
        </div>
        <div className="flex flex-col gap-8">
          <Text size="body-lg" className="text-cloud">
            {journey.whyThisJourney.body}
          </Text>
          <ul className="flex flex-wrap gap-3">
            {journey.whyThisJourney.pacingPoints.map((p) => (
              <li
                key={p}
                className="flex items-center gap-2.5 rounded-full border border-white/20 px-4 py-2 text-body"
              >
                <PauseIcon className="h-2.5 w-2 text-terracotta" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}

/** 6 · Route */
export function JourneyRoute({ journey }: Props) {
  if (journey.route.length === 0) return null;
  const totalNights = journey.route.reduce((sum, stop) => sum + stop.nights, 0);
  return (
    <Section>
      <Container className="flex flex-col gap-10">
        <SectionHeading
          title="Route"
          intro={`${plural(totalNights, "night")} across ${plural(journey.route.length, "base")}.`}
        />
        <ol className="flex flex-col gap-8 md:flex-row md:gap-6">
          {journey.route.map((stop, i) => (
            <li
              key={stop.place}
              className="relative flex flex-1 flex-col gap-2 border-t-2 border-ink pt-6"
            >
              <span
                aria-hidden="true"
                className="absolute -top-[7px] left-0 size-3 rounded-full border-2 border-ink bg-mist"
              />
              <span className="text-small font-medium tracking-[0.16em] text-terracotta-deep uppercase">
                Stop {i + 1} · {plural(stop.nights, "night")}
              </span>
              <Heading size="h3" as="h3" className="font-light">
                {stop.place}
              </Heading>
              {stop.note && <Text muted>{stop.note}</Text>}
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}

/** 7 · Day-by-day itinerary */
export function JourneyItinerary({ journey }: Props) {
  return (
    <Section tone="white" id="itinerary" className="scroll-mt-4">
      <Container className="flex flex-col gap-10">
        <SectionHeading title="Day by day" />
        <ol className="flex flex-col">
          {journey.itinerary.map((d) => (
            <li
              key={d.day}
              className="grid gap-2 border-t border-cloud py-6 md:grid-cols-[10rem_1fr] md:gap-10"
            >
              <div className="flex gap-3 md:flex-col md:gap-1">
                <span className="text-small font-medium tracking-[0.16em] text-terracotta-deep uppercase">
                  Day {journeyNo(d.day)}
                </span>
                <Text size="meta" as="span">
                  {d.location}
                </Text>
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-body-lg font-medium">{d.title}</h3>
                <Text muted>{d.description}</Text>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}

/** 8 · Experiences */
export function JourneyExperiences({ journey }: Props) {
  if (journey.experiences.length === 0) return null;
  return (
    <Section>
      <Container className="flex flex-col gap-10">
        <SectionHeading title="Experiences" />
        <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {journey.experiences.map((e) => (
            <li key={e.title} className="flex flex-col gap-4">
              <AspectFrame ratio="classic">
                {e.image && (
                  <Image
                    src={e.image.src}
                    alt={e.image.alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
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
      </Container>
    </Section>
  );
}

/** 9 · Stays */
export function JourneyStays({ journey }: Props) {
  if (journey.stays.length === 0) return null;
  return (
    <Section tone="white">
      <Container className="flex flex-col gap-10">
        <SectionHeading title="Stays" />
        <ul className="grid gap-7 md:grid-cols-3">
          {journey.stays.map((s) => (
            <li
              key={`${s.location}-${s.name}`}
              className="flex flex-col gap-3 rounded-card border border-cloud bg-mist p-6"
            >
              <Text size="meta" as="span">
                {s.location} · {plural(s.nights, "night")}
              </Text>
              <h3 className="text-h3 font-light">{s.name}</h3>
              <Text muted>{s.description}</Text>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

/** 10 · Ways to make it yours */
export function JourneyWaysToTailor({ journey }: Props) {
  if (journey.waysToTailor.length === 0) return null;
  return (
    <Section>
      <Container className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="flex flex-col gap-4">
          <Eyebrow>Flexible Where It Matters</Eyebrow>
          <Heading size="h2">Ways to make it yours</Heading>
          <Text muted>
            Start with our recommended journey, then shape it around your interests, family, pace or
            priorities.
          </Text>
        </div>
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
      </Container>
    </Section>
  );
}

/** 11 · Indicative price and 12 · Good to know */
export function JourneyPriceAndGoodToKnow({ journey }: Props) {
  const { indicativePrice, goodToKnow, lastReviewedAt } = journey;
  if (!indicativePrice && goodToKnow.length === 0 && !lastReviewedAt) return null;
  return (
    <Section tone="white">
      <Container className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        {indicativePrice && (
          <section
            aria-labelledby="indicative-price"
            className="flex flex-col gap-4 self-start rounded-card bg-ink p-8 text-white"
          >
            <Eyebrow as="h2" id="indicative-price" tone="inverse">
              Indicative Price
            </Eyebrow>
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-body text-cloud">From</span>
              <span className="text-h1 font-light">{formatMoney(indicativePrice.from)}</span>
            </p>
            <Text className="text-cloud">{indicativePrice.basis}</Text>
            {indicativePrice.note && (
              <Text size="small" className="border-t border-white/15 pt-4 text-cloud">
                {indicativePrice.note}
              </Text>
            )}
          </section>
        )}
        <section
          aria-labelledby={goodToKnow.length > 0 ? "good-to-know" : undefined}
          className="flex flex-col gap-6"
        >
          {goodToKnow.length > 0 && (
            <>
              <Heading size="h2" id="good-to-know">
                Good to know
              </Heading>
              <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
                {goodToKnow.map((g) => (
                  <div key={g.label} className="flex flex-col gap-1 border-t border-cloud pt-4">
                    <dt className="text-small font-medium tracking-[0.16em] text-dusk uppercase">
                      {g.label}
                    </dt>
                    <dd className="text-body">{g.text}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          {lastReviewedAt && (
            <Text size="meta">
              Last reviewed <time dateTime={lastReviewedAt}>{formatDate(lastReviewedAt)}</time>
            </Text>
          )}
        </section>
      </Container>
    </Section>
  );
}

/** 13 · Plan This Journey CTA */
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
