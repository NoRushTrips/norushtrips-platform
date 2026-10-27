// Visa rules and Must know (owner decisions, 26 October 2026), written once per destination and
// shown on the destination and its journeys.
import type { ReactNode } from "react";
import type { TravelInfoRecord } from "@norush/database";
import { MUST_KNOW_TOPICS, VISA_REQUIREMENTS, type MustKnowTopic } from "@norush/domain";
import { formatDate } from "@/lib/format";
import { DetailBlock, sectionText } from "./DetailBlock";

export type TravelInfo = TravelInfoRecord;

/** A point that belongs to one journey rather than the destination, e.g. "Walking: easy". */
export type JourneyNote = { label: string; text: string };

export const hasVisa = (travel?: TravelInfo) => Boolean(travel?.visa.requirement);

export const hasMustKnow = (travel?: TravelInfo, notes: JourneyNote[] = []) =>
  notes.length > 0 || (travel?.mustKnow.length ?? 0) > 0;

/** Visa rules for Indian passport holders, with the official link and when they were checked. */
export function VisaBlock({
  id,
  title,
  travel,
}: {
  id: string;
  title: string;
  travel?: TravelInfo;
}) {
  const visa = travel?.visa;
  if (!visa?.requirement) return null;
  const facts = [
    { label: "Processing time", value: visa.processingTime },
    { label: "Approximate cost", value: visa.cost },
  ].filter((f) => f.value);

  return (
    <DetailBlock id={id} title={title}>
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
    </DetailBlock>
  );
}

/**
 * Must know before you go: the journey's own notes first, then the destination's points grouped
 * by topic. `footer` holds extras such as the price note and the review date.
 */
export function MustKnowBlock({
  id,
  title,
  travel,
  notes = [],
  footer,
}: {
  id: string;
  title: string;
  travel?: TravelInfo;
  notes?: JourneyNote[];
  footer?: ReactNode;
}) {
  const topics = (Object.keys(MUST_KNOW_TOPICS) as MustKnowTopic[])
    .map((topic) => ({
      label: MUST_KNOW_TOPICS[topic],
      points: (travel?.mustKnow ?? []).filter((p) => p.topic === topic).map((p) => p.body),
    }))
    .filter((t) => t.points.length > 0);
  const groups = [
    ...(notes.length > 0
      ? [{ label: "On this journey", points: notes.map((n) => `${n.label}: ${n.text}`) }]
      : []),
    ...topics,
  ];
  if (groups.length === 0 && !footer) return null;

  return (
    <DetailBlock id={id} title={title}>
      {groups.length > 0 && (
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <div key={group.label} className="flex flex-col gap-3">
              <h3 className="text-small font-medium tracking-[0.16em] text-dusk uppercase">
                {group.label}
              </h3>
              <ul className="flex flex-col gap-2.5">
                {group.points.map((point) => (
                  <li key={point} className={`flex gap-3 ${sectionText.body}`}>
                    <span
                      aria-hidden="true"
                      className="mt-2.5 size-1.5 shrink-0 rounded-full bg-terracotta"
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {footer}
    </DetailBlock>
  );
}
