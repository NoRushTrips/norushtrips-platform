// Destination page, V1 redesign (docs/05_NORUSH_WEBSITE_V1_GUIDELINES.md §5–6). Built like the
// journey page: breadcrumb, title, lead, fact row and photograph; then the section menu, with the
// plan card beside Overview and When to go; then the full-width sections and the closing section.
// Every block renders from typed DestinationDetail data; nothing here is destination-specific.
import Image from "next/image";
import { getBusiness } from "@/lib/business";
import { whatsAppLink } from "@/lib/contact";
import { plural } from "@/lib/format";
import { absoluteUrl } from "@/lib/seo";
import { MustKnowBlock, VisaBlock, hasMustKnow, hasVisa } from "../../detail/TravelInfo";
import { DetailBlock, sectionText } from "../../detail/DetailBlock";
import { JourneyGrid } from "../../journey/JourneyGrid";
import type { JourneyCardData } from "../../journey/types";
import { Breadcrumb } from "../../site/Breadcrumb";
import { ClosingCta } from "../../site/ClosingCta";
import { EmptyState } from "../../site/EmptyState";
import { PrimaryCta } from "../../site/Cta";
import { HeroVideo } from "../../site/HeroVideo";
import { QuestionList } from "../../site/QuestionList";
import type { DestinationDetail } from "../types";

type Props = { destination: DestinationDetail };
type WithJourneys = Props & { journeys: JourneyCardData[] };

const capsClass = "text-[0.75rem] font-bold tracking-[0.16em] text-caps uppercase";

const bestSeasons = (d: DestinationDetail) =>
  d.whenToGo.seasons.filter((s) => s.recommended).map((s) => s.name);

/** The sections that get a tab, in page order; only those with content are shown. */
export function destinationSections(
  destination: DestinationDetail,
): { id: string; label: string }[] {
  return [
    { id: "overview", label: "Overview", show: true },
    {
      id: "when-to-go",
      label: "When to go",
      show: Boolean(destination.whenToGo.summary) || destination.whenToGo.seasons.length > 0,
    },
    { id: "journeys", label: "Journeys", show: true },
    { id: "places", label: "Places", show: destination.placesWorthTime.length > 0 },
    { id: "visa", label: "Visa", show: hasVisa(destination.travel) },
    { id: "must-know", label: "Good to know", show: hasMustKnow(destination.travel) },
    { id: "questions", label: "FAQ", show: destination.faqs.length > 0 },
  ]
    .filter((s) => s.show)
    .map(({ id, label }) => ({ id, label }));
}

/** Hero: breadcrumb, title, lead, the fact row and the photograph. */
export function DestinationHero({ destination, journeys }: WithJourneys) {
  const best = bestSeasons(destination);
  const facts = [
    { label: "Best time", value: best.length > 0 ? best.join(" · ") : undefined },
    { label: "Journeys", value: journeys.length > 0 ? plural(journeys.length, "journey") : undefined },
    {
      label: "Places worth time",
      value:
        destination.placesWorthTime.length > 0
          ? plural(destination.placesWorthTime.length, "place")
          : undefined,
    },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <section aria-labelledby="destination-title" className="bg-white">
      <div className="mx-auto w-full max-w-page px-5 pt-5 md:px-8 lg:px-16 lg:pt-7">
        <Breadcrumb items={[{ label: "Destinations", href: "/destinations" }, { label: destination.name }]} />
        <h1 id="destination-title" className="mt-1 text-h1 font-headline">
          {destination.name}
        </h1>
        {destination.intro && (
          <p className="mt-4 max-w-[40em] text-body-lg text-ink">{destination.intro}</p>
        )}
        {facts.length > 0 && (
          <dl className="mt-6 grid grid-cols-2 border-y border-cloud md:grid-cols-3">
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
        <figure className="relative mt-4 aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-mist md:aspect-auto md:h-[clamp(320px,calc(100svh-380px),560px)]">
          <Image
            src={destination.heroImage.src}
            alt={destination.heroImage.alt}
            fill
            priority
            sizes="100vw"
            unoptimized={destination.heroImage.src.endsWith(".svg")}
            className="object-cover"
          />
          {destination.heroVideo && <HeroVideo video={destination.heroVideo} controls="card" />}
        </figure>
      </div>
    </section>
  );
}

/** Overview: the summary as a lead, the paragraphs, the NoRush view and what makes it special. */
export function DestinationOverview({ destination }: Props) {
  const { pointOfView } = destination;
  return (
    <DetailBlock id="overview" title={`${destination.name}, the NoRush way`}>
      {destination.summary && (
        <p className="text-[1.1875rem] leading-[1.5] font-semibold tracking-[-0.015em]">
          {destination.summary}
        </p>
      )}
      {destination.overview.length > 0 && (
        <div className="flex flex-col gap-3">
          {destination.overview.map((paragraph) => (
            <p key={paragraph} className={sectionText.body}>
              {paragraph}
            </p>
          ))}
        </div>
      )}

      {(pointOfView.body || pointOfView.principles.length > 0) && (
        <div className="mt-3 flex flex-col gap-3">
          <p className={capsClass}>The NoRush view</p>
          <h3 className="text-[1.1875rem] leading-snug font-bold tracking-[-0.02em]">
            How we think {destination.name} is worth experiencing
          </h3>
          {pointOfView.body && <p className={sectionText.body}>{pointOfView.body}</p>}
          {pointOfView.principles.length > 0 && (
            <ul className="mt-1 grid gap-x-10 md:grid-cols-2">
              {pointOfView.principles.map((p) => (
                <li key={p} className={`flex gap-3.5 border-t border-cloud py-3.5 ${sectionText.body}`}>
                  <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-yellow" />
                  {p}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {destination.keyQualities.length > 0 && (
        <div className="mt-3 flex flex-col gap-3">
          <p className={capsClass}>What makes it special</p>
          <ol className="grid gap-x-10 md:grid-cols-2">
            {destination.keyQualities.map((q, i) => (
              <li key={q.title} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3 border-t border-cloud py-5">
                <span aria-hidden="true" className="text-[1.5rem] leading-none font-bold tracking-[-0.05em] text-[#e3e8e6] tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex flex-col gap-1.5">
                  <h4 className="text-[1.0625rem] leading-snug font-bold tracking-[-0.015em]">{q.title}</h4>
                  <p className={sectionText.body}>{q.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </DetailBlock>
  );
}

/** When to go: one row per season, between hairlines. Our pick is marked in words. */
export function DestinationWhenToGo({ destination }: Props) {
  const { whenToGo } = destination;
  if (!whenToGo.summary && whenToGo.seasons.length === 0) return null;
  return (
    <DetailBlock id="when-to-go" title={`When to go to ${destination.name}`} intro={whenToGo.summary || undefined}>
      {whenToGo.seasons.length > 0 && (
        <ul className="border-t border-cloud">
          {whenToGo.seasons.map((s) => (
            <li
              key={s.name}
              className="grid gap-x-6 gap-y-1.5 border-b border-cloud py-5 md:grid-cols-[11rem_minmax(0,1fr)]"
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-[1.0625rem] leading-snug font-bold tracking-[-0.015em]">{s.name}</h3>
                <span className={capsClass}>{s.months}</span>
                {s.recommended && (
                  <span className="mt-1 flex items-center gap-1.5 text-[0.8125rem] font-semibold text-terracotta-deep">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-yellow" />
                    Our pick
                  </span>
                )}
              </div>
              <p className={sectionText.body}>{s.note}</p>
            </li>
          ))}
        </ul>
      )}
    </DetailBlock>
  );
}

/** Recommended journeys, as postcards across the full width. */
export function DestinationJourneys({ destination, journeys }: WithJourneys) {
  return (
    <DetailBlock
      id="journeys"
      title={`Our ${destination.name} journeys`}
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

/** Places worth time: two open lists, between hairlines. */
export function DestinationPlaces({ destination }: Props) {
  if (destination.placesWorthTime.length === 0) return null;
  return (
    <DetailBlock
      id="places"
      title="Places worth time"
      intro="Not everywhere: the places we would give a few nights each."
    >
      <ul className="grid gap-x-16 md:grid-cols-2">
        {destination.placesWorthTime.map((p) => (
          <li key={p.name} className="flex flex-col gap-1.5 border-t border-cloud py-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-[1.0625rem] leading-snug font-bold tracking-[-0.015em]">{p.name}</h3>
              <span className={capsClass}>{p.suggestedStay}</span>
            </div>
            <p className={sectionText.body}>{p.description}</p>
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

/** Good to know before you go, by topic. */
export function DestinationMustKnow({ destination }: Props) {
  return (
    <MustKnowBlock
      id="must-know"
      title={`Good to know before you go to ${destination.name}`}
      travel={destination.travel}
    />
  );
}

/** FAQ */
export function DestinationQuestions({ destination }: Props) {
  if (destination.faqs.length === 0) return null;
  return (
    <DetailBlock id="questions" title={`${destination.name}: questions`}>
      <QuestionList items={destination.faqs} name="faq" />
    </DetailBlock>
  );
}

/** The plan card beside Overview and When to go: the trip card's look (docs/05 §6). */
export async function DestinationSidebar({ destination, journeys }: WithJourneys) {
  const best = bestSeasons(destination);
  const business = await getBusiness();
  const talk = whatsAppLink(
    `Hi NoRush, I have a question about ${destination.name}: ${absoluteUrl(`/destinations/${destination.slug}`)}`,
    business.whatsapp,
  );
  const facts = [
    { label: "Best time", value: best.length > 0 ? best.join(" · ") : undefined },
    { label: "Journeys", value: journeys.length > 0 ? String(journeys.length) : undefined },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-[1.5rem] bg-white p-7 shadow-[0_18px_44px_-18px_rgb(14_30_30/0.28),0_0_0_1px_var(--color-cloud)]">
        <p className="text-[0.875rem] text-dusk">Plan a trip to</p>
        <p className="text-[2.125rem] leading-tight font-bold tracking-[-0.04em]">{destination.name}</p>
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
        <div className={`grid gap-2.5 ${facts.length === 0 ? "mt-5" : ""}`}>
          <PrimaryCta className="w-full justify-center" />
          {talk && (
            <a
              href={talk}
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
          We’ll shape it around you and reply within 1 working day.
        </p>
      </div>
      <p aria-hidden="true" className="-rotate-2 text-center font-hand text-[1.75rem] leading-none text-pine">
        Your dates. Your pace.
      </p>
    </div>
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
