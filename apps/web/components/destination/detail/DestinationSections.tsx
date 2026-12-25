// Destination page, V1 redesign (docs/05_NORUSH_WEBSITE_V1_GUIDELINES.md §5–6): the full-screen
// photo hero and the breadcrumb; then the section menu and every section at full width (no
// sidebar, owner decision, 30 November 2026); then the closing section.
// Every block renders from typed DestinationDetail data; nothing here is destination-specific.
import { plural } from "@/lib/format";
import { VisaPart, goodToKnowItems, hasVisa } from "../../detail/TravelInfo";
import { DetailBlock, sectionText } from "../../detail/DetailBlock";
import { NumberedList } from "../../detail/NumberedList";
import { PhotoCard } from "../../detail/PhotoCard";
import { PhotoHero, type HeroFact } from "../../detail/PhotoHero";
import { SplitSection, SubHeading, TwoToneTitle } from "../../detail/SplitSection";
import { JourneyGrid } from "../../journey/JourneyGrid";
import type { JourneyCardData, JourneyImage } from "../../journey/types";
import { ClosingCta } from "../../site/ClosingCta";
import { EmptyState } from "../../site/EmptyState";
import { HeroTextCta, PrimaryCta } from "../../site/Cta";
import { QuestionSection } from "../../site/QuestionSection";
import type { DestinationDetail } from "../types";
import { SeasonTree, seasonOf } from "./SeasonTree";

type Props = { destination: DestinationDetail };
type WithJourneys = Props & { journeys: JourneyCardData[] };

const bestSeasons = (d: DestinationDetail) =>
  d.whenToGo.seasons.filter((s) => s.recommended).map((s) => s.name);

const hasWhenToGo = (d: DestinationDetail) =>
  Boolean(d.whenToGo.summary) || d.whenToGo.seasons.length > 0;

/** The sections that get a tab, in page order; only those with content are shown. */
export function destinationSections(
  destination: DestinationDetail,
): { id: string; label: string }[] {
  return [
    { id: "overview", label: "Overview", show: true },
    { id: "journeys", label: "Journeys", show: true },
    { id: "places", label: "Places", show: destination.placesWorthTime.length > 0 },
    {
      id: "must-know",
      label: "Good to know",
      show:
        hasWhenToGo(destination) ||
        hasVisa(destination.travel) ||
        goodToKnowItems(destination.travel).length > 0,
    },
    { id: "questions", label: "FAQ", show: destination.faqs.length > 0 },
  ]
    .filter((s) => s.show)
    .map(({ id, label }) => ({ id, label }));
}

/** Hero: the photograph or video, with the title, lead, actions and fact row over it. */
export function DestinationHero({ destination, journeys }: WithJourneys) {
  const best = bestSeasons(destination);
  const facts = [
    { label: "Best time", value: best.length > 0 ? best.join(" · ") : undefined },
    {
      label: "Journeys",
      value: journeys.length > 0 ? plural(journeys.length, "journey") : undefined,
    },
    {
      label: "Places worth time",
      value:
        destination.placesWorthTime.length > 0
          ? plural(destination.placesWorthTime.length, "place")
          : undefined,
    },
  ].filter((f): f is HeroFact => Boolean(f.value));

  return (
    <PhotoHero
      titleId="destination-title"
      title={destination.name}
      image={destination.heroImage}
      video={destination.heroVideo}
      facts={facts}
      crumbs={[{ label: "Destinations", href: "/destinations" }, { label: destination.name }]}
    >
      {destination.intro && <p className="mt-4 max-w-[40em] text-body-lg">{destination.intro}</p>}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <PrimaryCta />
        {journeys.length > 0 && <HeroTextCta href="#journeys">See the journeys</HeroTextCta>}
      </div>
    </PhotoHero>
  );
}

type WithPhoto = Props & { image: JourneyImage };

/** Overview: about the destination, then what makes it special as numbered points. */
export function DestinationOverview({ destination, image }: WithPhoto) {
  return (
    <SplitSection
      id="overview"
      title={destination.name}
      titleEnd="the NoRush way."
      lead={destination.summary}
      image={image}
      caption={destination.name}
    >
      {destination.overview.length > 0 && (
        <div className="flex flex-col gap-3">
          <SubHeading>About {destination.name}</SubHeading>
          {destination.overview.map((paragraph) => (
            <p key={paragraph} className={sectionText.body}>
              {paragraph}
            </p>
          ))}
        </div>
      )}
      {destination.keyQualities.length > 0 && (
        <div className="flex flex-col gap-4">
          <SubHeading>What makes {destination.name} special</SubHeading>
          <NumberedList
            items={destination.keyQualities.map((q) => ({
              title: q.title,
              content: <p className={sectionText.body}>{q.text}</p>,
            }))}
          />
        </div>
      )}
    </SplitSection>
  );
}

/** Recommended journeys, as postcards across the full width. */
export function DestinationJourneys({ destination, journeys }: WithJourneys) {
  return (
    <DetailBlock
      id="journeys"
      title={<TwoToneTitle end={`in ${destination.name}.`}>Our journeys</TwoToneTitle>}
      intro="Start with a recommended journey, then shape it around how you like to travel."
    >
      {journeys.length > 0 ? (
        <div className="pt-2">
          <JourneyGrid journeys={journeys} />
        </div>
      ) : (
        <EmptyState
          title="We are still shaping journeys here."
          text="Tell us how you would like to travel and we will plan it with you."
        />
      )}
    </DetailBlock>
  );
}

/** Night dots stop at a week, as on the journey cards. */
const MAX_DOTS = 7;

/** The nights in a suggested stay: "3–4 nights" is 3 to 4. Undefined when it has no number. */
function stayNights(stay: string): { from: number; to: number } | undefined {
  const m = stay.match(/(\d+)(?:\s*(?:–|-|to)\s*(\d+))?\s*nights?/i);
  if (!m) return undefined;
  const from = Math.min(Number(m[1]), MAX_DOTS);
  return { from, to: Math.min(Math.max(from, Number(m[2] ?? m[1])), MAX_DOTS) };
}

/**
 * Places worth time, in the home page's postcard frame (owner decision, 17 December 2026): the
 * suggested stay on a white pill over the photo, the place in handwriting, why it is worth it, and
 * one yellow dot per night (outlined when the night is optional). The photo is chosen per place in
 * the admin; the photo area stays blank without one. Not links, so no hover effect.
 */
export function DestinationPlaces({ destination }: Props) {
  if (destination.placesWorthTime.length === 0) return null;
  return (
    <DetailBlock
      id="places"
      title={<TwoToneTitle end={`in ${destination.name}.`}>Places worth time</TwoToneTitle>}
      intro="Not everywhere: the places we would give a few nights each."
    >
      <ul className="mt-2 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {destination.placesWorthTime.map((p) => {
          const nights = stayNights(p.suggestedStay);
          return (
            <PhotoCard
              key={p.name}
              image={p.image ?? "blank"}
              pill={p.suggestedStay || undefined}
              title={p.name}
              text={p.description}
            >
              {nights && (
                <span aria-hidden="true" className="mt-auto flex gap-1 pt-4">
                  {Array.from({ length: nights.to }, (_, i) => (
                    <span
                      key={i}
                      className={`size-2 rounded-full border-[1.5px] border-yellow ${i < nights.from ? "bg-yellow" : ""}`}
                    />
                  ))}
                </span>
              )}
            </PhotoCard>
          );
        })}
      </ul>
    </DetailBlock>
  );
}

/** "Our pick", as a yellow pill. */
const pickPill = (
  <span className="inline-flex rounded-full bg-yellow px-2.5 py-1 text-[0.75rem] leading-none font-bold text-pine">
    Our pick
  </span>
);

/**
 * When to go: the seasons side by side, each under the same tree at that time of year. A season we
 * recommend has a pale yellow picture with an "Our pick" pill on it.
 */
function WhenToGo({ destination }: Props) {
  const { whenToGo } = destination;
  return (
    <div
      id="when-to-go"
      className="flex scroll-mt-[calc(var(--nav-bottom)+var(--subnav-h)+1.5rem)] flex-col gap-3"
    >
      <SubHeading>When to go</SubHeading>
      {whenToGo.summary && (
        <p className={`${sectionText.body} ${sectionText.measure}`}>{whenToGo.summary}</p>
      )}
      {whenToGo.seasons.length > 0 && (
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
          {whenToGo.seasons.map((s) => {
            const season = seasonOf(s.name);
            return (
              <li key={s.name} className="flex flex-col">
                {season && (
                  <div
                    className={`relative mb-3.5 rounded-card px-3 pt-10 pb-3 ${s.recommended ? "bg-yellow-tint" : "bg-mist"}`}
                  >
                    {s.recommended && (
                      <span className="absolute top-2.5 left-2.5 flex">{pickPill}</span>
                    )}
                    <SeasonTree season={season} className="mx-auto w-full max-w-36" />
                  </div>
                )}
                <h4 className="text-[1.0625rem] leading-snug font-bold tracking-[-0.015em]">
                  {s.name}
                </h4>
                <p className="mt-0.5 text-[0.8125rem] leading-snug font-semibold text-caps">
                  {s.months}
                </p>
                {!season && s.recommended && <span className="mt-2 flex">{pickPill}</span>}
                <p className="mt-2 text-[0.9375rem] leading-[1.5]">{s.note}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Before you go: the practical points by topic, numbered, when to go, then the visa rules. */
export function DestinationBeforeYouGo({ destination, image }: WithPhoto) {
  const topics = goodToKnowItems(destination.travel);
  const when = hasWhenToGo(destination);
  const visa = hasVisa(destination.travel);
  if (topics.length === 0 && !when && !visa) return null;
  return (
    <SplitSection
      id="must-know"
      title="Before you go"
      titleEnd={`to ${destination.name}.`}
      lead={
        visa
          ? "The practical things worth knowing, the best months to travel and the visa rules."
          : "The practical things worth knowing, and the best months to travel."
      }
      image={image}
      caption={destination.name}
    >
      {topics.length > 0 && (
        <div className="flex flex-col gap-4">
          <SubHeading>Good to know</SubHeading>
          <NumberedList
            items={topics.map((t) => ({
              title: t.title,
              content: <p className={sectionText.body}>{t.text}</p>,
            }))}
          />
        </div>
      )}
      {when && <WhenToGo destination={destination} />}
      <VisaPart travel={destination.travel} place={destination.name} />
    </SplitSection>
  );
}

/** FAQ, split like The NoRush Way on the home and About pages; the first answer starts open. */
export function DestinationQuestions({ destination }: Props) {
  if (destination.faqs.length === 0) return null;
  return (
    <QuestionSection
      id="questions"
      name="faq"
      title={<TwoToneTitle end={`about ${destination.name}.`}>Your questions</TwoToneTitle>}
      items={destination.faqs}
      belowSectionMenu
      inPage
    />
  );
}

/** Closing section */
export function DestinationPlanCta({ destination }: Props) {
  return (
    <ClosingCta
      eyebrow="Ready when you are"
      title="Take the slow road."
      text={`Tell us how you would like to experience ${destination.name}, and we will shape a journey around it.`}
      action={<PrimaryCta />}
    />
  );
}
