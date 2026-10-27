// Destination template (blueprint §09; playbook Phase 7). Layout (owner decision, 24 October 2026):
// the same as journey pages — hero and trail, then DetailBody (About card, introduction, section
// tabs, sections, sticky sidebar), then the closing call to action. Every block renders from
// typed DestinationDetail data; nothing here is destination-specific.
import Link from "next/link";
import { Eyebrow, PauseIcon, Text, buttonClasses } from "@norush/ui";
import { MustKnowBlock, VisaBlock, hasMustKnow, hasVisa } from "../../detail/TravelInfo";
import { DetailBlock, sectionText } from "../../detail/DetailBlock";
import { FactCard, type Fact } from "../../detail/FactCard";
import { JourneyGrid } from "../../journey/JourneyGrid";
import type { JourneyCardData } from "../../journey/types";
import { ClosingCta } from "../../site/ClosingCta";
import { EmptyState } from "../../site/EmptyState";
import { HeroTextCta, PrimaryCta } from "../../site/Cta";
import { PageHero } from "../../site/PageHero";
import { QuestionList } from "../../site/QuestionList";
import type { DestinationDetail } from "../types";

type Props = { destination: DestinationDetail };
type WithJourneys = Props & { journeys: JourneyCardData[] };

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The sections that get a tab, in page order; only those with content are shown. */
export function destinationSections(
  destination: DestinationDetail,
): { id: string; label: string }[] {
  return [
    { id: "overview", label: "Overview", show: true },
    {
      id: "when-to-go",
      label: "When to Go",
      show: Boolean(destination.whenToGo.summary) || destination.whenToGo.seasons.length > 0,
    },
    { id: "journeys", label: "Journeys", show: true },
    { id: "places", label: "Places", show: destination.placesWorthTime.length > 0 },
    { id: "visa", label: "Visa", show: hasVisa(destination.travel) },
    { id: "must-know", label: "Must Know", show: hasMustKnow(destination.travel) },
    { id: "questions", label: "Questions", show: destination.faqs.length > 0 },
  ]
    .filter((s) => s.show)
    .map(({ id, label }) => ({ id, label }));
}

/** Hero: nothing above the headline, as on journey pages. */
export function DestinationHero({ destination }: Props) {
  return (
    <PageHero
      title={destination.name}
      intro={destination.intro}
      image={destination.heroImage}
      video={destination.heroVideo}
      actions={
        <>
          <PrimaryCta />
          <HeroTextCta href="#journeys">See journeys</HeroTextCta>
        </>
      }
    />
  );
}

/** About this destination: the key facts at a glance. */
export function DestinationAbout({ destination, journeys }: WithJourneys) {
  const best = destination.whenToGo.seasons.filter((s) => s.recommended).map((s) => s.name);
  const facts: Fact[] = [
    { icon: "sun", label: "Best time", value: best.length > 0 ? best.join(" · ") : undefined },
    {
      icon: "compass",
      label: "Journeys",
      value: journeys.length > 0 ? count(journeys.length, "journey") : undefined,
    },
    {
      icon: "pin",
      label: "Places worth time",
      value:
        destination.placesWorthTime.length > 0
          ? count(destination.placesWorthTime.length, "place")
          : undefined,
    },
    { icon: "pace", label: "Our approach", value: destination.pointOfView.principles[0] },
  ];
  return <FactCard id="about-destination" title={`About ${destination.name}`} facts={facts} />;
}

/** The introduction above the section tabs. DRAFT copy. */
export function DestinationIntro({ destination }: Props) {
  return (
    <>
      Everything you need to know about{" "}
      <span className="font-medium text-terracotta-deep">{destination.name}</span>: how we think it
      is best experienced, when to go, the journeys we recommend and the places worth time.
    </>
  );
}

/** Overview: summary, the NoRush view and what makes it special. */
export function DestinationOverview({ destination }: Props) {
  const { pointOfView } = destination;
  return (
    <DetailBlock id="overview" title="Overview">
      {/* The one-line summary is the highlight, as "Who it's for" is on journey pages. */}
      <div className="rounded-[0.875rem] bg-mist px-5 py-4 md:px-6">
        <p className="text-[0.875rem] font-medium text-terracotta-deep">In short</p>
        <p className="mt-1.5 text-[1.25rem] leading-[1.4] font-light text-ink">
          {destination.summary}
        </p>
      </div>
      {destination.overview.length > 0 && (
        <div className={`flex flex-col gap-3 ${sectionText.measure}`}>
          {destination.overview.map((paragraph) => (
            <p key={paragraph} className={sectionText.body}>
              {paragraph}
            </p>
          ))}
        </div>
      )}

      {(pointOfView.body || pointOfView.principles.length > 0) && (
        <div className="flex flex-col gap-4 rounded-[1.25rem] bg-ink px-6 py-7 text-white md:px-9 md:py-8">
          <Eyebrow tone="inverse">The NoRush View</Eyebrow>
          <h3 className={`-mt-2 ${sectionText.subtitle}`}>
            How we think {destination.name} is worth experiencing
          </h3>
          {pointOfView.body && (
            <p className={`text-cloud ${sectionText.body} ${sectionText.measure}`}>
              {pointOfView.body}
            </p>
          )}
          {pointOfView.principles.length > 0 && (
            <ul className="flex flex-wrap gap-3">
              {pointOfView.principles.map((p) => (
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

      {destination.keyQualities.length > 0 && (
        <div className="flex flex-col gap-5">
          <h3 className={sectionText.subtitle}>What makes it special</h3>
          <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {destination.keyQualities.map((q, i) => (
              <li key={q.title} className="flex flex-col gap-2 border-t border-ink pt-4">
                <span className="text-small font-medium text-terracotta-deep">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h4 className={`${sectionText.body} font-medium`}>{q.title}</h4>
                <Text muted>{q.text}</Text>
              </li>
            ))}
          </ol>
        </div>
      )}
    </DetailBlock>
  );
}

/** When to go */
export function DestinationWhenToGo({ destination }: Props) {
  const { whenToGo } = destination;
  if (!whenToGo.summary && whenToGo.seasons.length === 0) return null;
  return (
    <DetailBlock id="when-to-go" title="When to go" intro={whenToGo.summary || undefined}>
      {whenToGo.seasons.length > 0 && (
        <ul className="grid gap-5 sm:grid-cols-2">
          {whenToGo.seasons.map((s) => (
            <li
              key={s.name}
              className={
                s.recommended
                  ? "flex flex-col gap-2 rounded-card border-[1.5px] border-ink bg-white p-6"
                  : "flex flex-col gap-2 rounded-card border border-cloud bg-white p-6"
              }
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className={`${sectionText.subtitle} font-light`}>{s.name}</h3>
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
      )}
    </DetailBlock>
  );
}

/** Recommended journeys — the canonical JourneyCard, two to a row beside the sidebar. */
export function DestinationJourneys({ destination, journeys }: WithJourneys) {
  return (
    <DetailBlock
      id="journeys"
      eyebrow="Recommended Journeys"
      title={`Our ${destination.name} journeys`}
      intro="Start with a recommended journey, then shape it around how you like to travel."
    >
      {journeys.length > 0 ? (
        <JourneyGrid journeys={journeys} columns={2} />
      ) : (
        <EmptyState
          title="We are still shaping journeys here."
          text="Tell us how you would like to travel and we will plan it with you."
        />
      )}
    </DetailBlock>
  );
}

/** Places worth time */
export function DestinationPlaces({ destination }: Props) {
  if (destination.placesWorthTime.length === 0) return null;
  return (
    <DetailBlock
      id="places"
      title="Places worth time"
      intro="Not everywhere: the places we would give a few nights each."
    >
      <ul className="grid gap-x-10 gap-y-2 md:grid-cols-2">
        {destination.placesWorthTime.map((p) => (
          <li key={p.name} className="flex flex-col gap-1.5 border-t border-cloud py-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className={`${sectionText.subtitle} font-light`}>{p.name}</h3>
              <span className="text-small font-medium text-terracotta-deep">{p.suggestedStay}</span>
            </div>
            <Text muted>{p.description}</Text>
          </li>
        ))}
      </ul>
    </DetailBlock>
  );
}

/** Visa rules for Indian passport holders (owner decisions, 26 October 2026). */
export function DestinationVisa({ destination }: Props) {
  return (
    <VisaBlock
      id="visa"
      title={`Do Indian passport holders need a visa for ${destination.name}?`}
      travel={destination.travel}
    />
  );
}

/** Must know before you go, by topic. */
export function DestinationMustKnow({ destination }: Props) {
  return (
    <MustKnowBlock
      id="must-know"
      title={`Must know before you go to ${destination.name}`}
      travel={destination.travel}
    />
  );
}

/** Questions */
export function DestinationQuestions({ destination }: Props) {
  if (destination.faqs.length === 0) return null;
  return (
    <DetailBlock id="questions" title={`${destination.name}: questions`}>
      <QuestionList items={destination.faqs} name="faq" />
    </DetailBlock>
  );
}

/** Sidebar: the main action for this destination, then the shared reassurances. */
export function DestinationSidebar({ destination, journeys }: WithJourneys) {
  const best = destination.whenToGo.seasons.filter((s) => s.recommended).map((s) => s.name);
  return (
    <div className="flex flex-col gap-5">
      <div className="surface-card flex flex-col gap-6 p-6">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-small text-dusk">Destination</span>
            <span className="text-body-lg font-medium">{destination.name}</span>
          </div>
          {journeys.length > 0 && (
            <div className="flex flex-col items-end gap-1 text-right">
              <span className="text-small text-dusk">Journeys</span>
              <span className="text-h3 font-medium text-terracotta-deep">{journeys.length}</span>
            </div>
          )}
        </div>
        {best.length > 0 && (
          <span className="-mt-3 text-small text-dusk">Best time: {best.join(" · ")}</span>
        )}
        <div className="flex flex-col gap-3">
          <PrimaryCta className="justify-center self-stretch" />
          <Link href="#journeys" className={buttonClasses("secondary", "w-full py-3")}>
            See the journeys
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Closing Plan Your Trip call to action */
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
