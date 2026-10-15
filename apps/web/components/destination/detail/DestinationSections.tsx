// Destination template sections (blueprint §09; playbook Phase 7), in canonical order.
// Every section renders from typed DestinationDetail data; nothing here is destination-specific.
import { Container, Eyebrow, Heading, PauseIcon, Section, SectionHeading, Text } from "@norush/ui";
import { JourneyCard } from "../../journey/JourneyCard";
import type { JourneyCardData } from "../../journey/types";
import { ClosingCta } from "../../site/ClosingCta";
import { PrimaryCta, SecondaryCta } from "../../site/Cta";
import { PageHero } from "../../site/PageHero";
import type { DestinationDetail } from "../types";

type Props = { destination: DestinationDetail };

/** 1 · Hero */
export function DestinationHero({ destination }: Props) {
  return (
    <PageHero
      breadcrumbs={[{ label: "Destinations", href: "/destinations" }, { label: destination.name }]}
      eyebrow="Destination"
      title={destination.name}
      intro={destination.intro}
      image={destination.heroImage}
      actions={
        <>
          <PrimaryCta />
          <SecondaryCta href="#journeys">See journeys</SecondaryCta>
        </>
      }
    />
  );
}

/** 2 · Destination overview */
export function DestinationOverview({ destination }: Props) {
  return (
    <Section tone="white">
      <Container className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="flex flex-col gap-4">
          <Eyebrow rule>Overview</Eyebrow>
          <Heading size="h2">{destination.summary}</Heading>
        </div>
        <div className="flex flex-col gap-5">
          {destination.overview.map((paragraph) => (
            <Text key={paragraph} size="body-lg">
              {paragraph}
            </Text>
          ))}
        </div>
      </Container>
    </Section>
  );
}

/** 3 · NoRush point of view */
export function DestinationPointOfView({ destination }: Props) {
  return (
    <Section tone="ink">
      <Container className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="flex flex-col gap-4">
          <Eyebrow rule className="text-cloud">
            The NoRush view
          </Eyebrow>
          <Heading size="h2">How we think {destination.name} is worth experiencing</Heading>
        </div>
        <div className="flex flex-col gap-8">
          <Text size="body-lg" className="text-cloud">
            {destination.pointOfView.body}
          </Text>
          <ul className="flex flex-wrap gap-3">
            {destination.pointOfView.principles.map((p) => (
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

/** 4 · Key qualities */
export function DestinationKeyQualities({ destination }: Props) {
  return (
    <Section>
      <Container className="flex flex-col gap-10">
        <SectionHeading title="What makes it special" />
        <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {destination.keyQualities.map((q, i) => (
            <li key={q.title} className="flex flex-col gap-3 border-t border-ink pt-5">
              <span className="text-small font-medium text-terracotta-deep">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-h3">{q.title}</h3>
              <Text muted>{q.text}</Text>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}

/** 5 · When to go */
export function DestinationWhenToGo({ destination }: Props) {
  const { whenToGo } = destination;
  return (
    <Section tone="white">
      <Container className="flex flex-col gap-10">
        <SectionHeading title="When to go" intro={whenToGo.summary} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {whenToGo.seasons.map((s) => (
            <li
              key={s.name}
              className={
                s.recommended
                  ? "flex flex-col gap-2 rounded-card border-[1.5px] border-ink bg-white p-6"
                  : "flex flex-col gap-2 rounded-card border border-cloud bg-mist p-6"
              }
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-h3 font-light">{s.name}</h3>
                {s.recommended && (
                  <span className="flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 text-small font-medium text-white">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-terracotta" />
                    Our pick
                  </span>
                )}
              </div>
              <Text size="meta" as="span">
                {s.months}
              </Text>
              <Text muted>{s.note}</Text>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

/** 6 · Recommended Journeys — reuses the canonical JourneyCard. */
export function DestinationJourneys({
  destination,
  journeys,
}: Props & { journeys: JourneyCardData[] }) {
  return (
    <Section id="journeys" className="scroll-mt-4">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Recommended journeys"
          title={`Our ${destination.name} journeys`}
          intro="Start with a recommended journey, then shape it around how you like to travel."
        />
        {journeys.length > 0 ? (
          <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {journeys.map((journey) => (
              <li key={journey.slug} className="flex">
                <JourneyCard journey={journey} className="w-full" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-card border border-cloud bg-white p-8">
            <Text size="body-lg">We are still shaping journeys here.</Text>
            <Text muted>Tell us how you would like to travel and we will plan it with you.</Text>
            <PrimaryCta />
          </div>
        )}
      </Container>
    </Section>
  );
}

/** 7 · Regions / places worth time */
export function DestinationPlaces({ destination }: Props) {
  return (
    <Section tone="white">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          title="Places worth time"
          intro="Not everywhere: the places we would give a few nights each."
        />
        <ul className="grid gap-x-12 gap-y-2 md:grid-cols-2">
          {destination.placesWorthTime.map((p) => (
            <li key={p.name} className="flex flex-col gap-1.5 border-t border-cloud py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-h3 font-light">{p.name}</h3>
                <span className="text-small font-medium tracking-[0.16em] text-terracotta-deep uppercase">
                  {p.suggestedStay}
                </span>
              </div>
              <Text muted>{p.description}</Text>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

/** 8 · Plan Your Trip CTA */
export function DestinationPlanCta({ destination }: Props) {
  return (
    <ClosingCta
      eyebrow={destination.name}
      title="Take your time."
      text={`Tell us how you would like to experience ${destination.name}, and we will shape a journey around it.`}
      action={<PrimaryCta />}
    />
  );
}
