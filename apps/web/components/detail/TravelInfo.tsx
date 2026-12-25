// Visa rules and Must know (owner decisions, 26 October 2026), written once per destination and
// shown on the destination and its journeys.
import type { TravelInfoRecord } from "@norush/database";
import { MUST_KNOW_TOPICS, VISA_REQUIREMENTS, type MustKnowTopic } from "@norush/domain";
import { formatDate } from "@/lib/format";
import { sectionText } from "./DetailBlock";
import { SubHeading } from "./SplitSection";

export type TravelInfo = TravelInfoRecord;

/** A point that belongs to one journey rather than the destination, e.g. "Walking: easy". */
export type JourneyNote = { label: string; text: string };

export const hasVisa = (travel?: TravelInfo) => Boolean(travel?.visa.requirement);

/** The visa part of Before you go, on destination and journey pages. Nothing without visa rules. */
export function VisaPart({ travel, place }: { travel?: TravelInfo; place: string }) {
  if (!hasVisa(travel)) return null;
  return (
    <div
      id="visa"
      className="flex scroll-mt-[calc(var(--nav-bottom)+var(--subnav-h)+1.5rem)] flex-col gap-4"
    >
      <SubHeading>
        {place
          ? `Do Indian passport holders need a visa for ${place}?`
          : "Visa for Indian passport holders"}
      </SubHeading>
      <VisaRules travel={travel} />
    </div>
  );
}

/** Visa rules for Indian passport holders, with the official link and when they were checked. */
function VisaRules({ travel }: { travel?: TravelInfo }) {
  const visa = travel?.visa;
  if (!visa?.requirement) return null;
  const facts = [
    { label: "Processing time", value: visa.processingTime },
    { label: "Approximate cost", value: visa.cost },
  ].filter((f) => f.value);

  return (
    <div className="flex flex-col gap-5">
      <p className="self-start rounded-full bg-mist px-4 py-1.5 text-body font-medium text-ink">
        {VISA_REQUIREMENTS[visa.requirement]}
      </p>
      {visa.howToApply && <p className={sectionText.body}>{visa.howToApply}</p>}
      {facts.length > 0 && (
        <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col gap-1 border-t border-cloud pt-3">
              <dt className="text-small text-dusk">{f.label}</dt>
              <dd className={sectionText.body}>{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {visa.officialUrl && (
        <a
          href={visa.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="self-start border-b-2 border-terracotta pb-0.5 text-body font-medium text-ink transition-colors hover:border-ink"
        >
          Official visa information
          <span aria-hidden="true"> ↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      <p className="text-small text-dusk">
        {visa.checkedAt && (
          <>
            Last checked <time dateTime={visa.checkedAt}>{formatDate(visa.checkedAt)}</time>.{" "}
          </>
        )}
        Visa rules change, so please confirm them on the official site before you book. Travelling
        on another passport? Check the rules for your nationality.
      </p>
    </div>
  );
}

/** Points as one paragraph. A point without a full stop gets one, so sentences never run together. */
const paragraph = (points: string[]) =>
  points
    .map((p) => p.trim())
    .map((p) => (/[.!?]$/.test(p) ? p : `${p}.`))
    .join(" ");

/**
 * Good to know as numbered items, each one paragraph without bullets (owner decision, 17 December
 * 2026): the journey's own notes, then the destination's topics. A note with a topic's name joins
 * that topic. A "Visas" note is left out when the full visa rules are shown.
 */
export function goodToKnowItems(
  travel?: TravelInfo,
  notes: JourneyNote[] = [],
): { title: string; text: string }[] {
  const items = new Map<string, { title: string; points: string[] }>();
  const add = (title: string, points: string[]) => {
    if (points.length === 0) return;
    const key = title.trim().toLowerCase();
    const item = items.get(key) ?? { title, points: [] };
    item.points.push(...points);
    items.set(key, item);
  };
  for (const note of notes) {
    if (hasVisa(travel) && /^visas?$/i.test(note.label.trim())) continue;
    add(note.label, [note.text]);
  }
  for (const topic of Object.keys(MUST_KNOW_TOPICS) as MustKnowTopic[]) {
    const points = (travel?.mustKnow ?? []).filter((p) => p.topic === topic).map((p) => p.body);
    add(MUST_KNOW_TOPICS[topic], points);
  }
  return [...items.values()].map(({ title, points }) => ({ title, text: paragraph(points) }));
}
