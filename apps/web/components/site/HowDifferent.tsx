import Link from "next/link";
import { Container } from "@norush/ui";
import type { JourneyDetail } from "../journey/types";
import { getFeaturedJourneyCards, getJourney, getJourneyCards } from "@/lib/journeys";
import { plural } from "@/lib/format";
import { SectionEyebrow } from "./SectionEyebrow";

/** The first journey with a page and a route of two or more stays: featured ones first. */
export async function exampleJourney(): Promise<JourneyDetail | undefined> {
  const [featured, all] = await Promise.all([getFeaturedJourneyCards(), getJourneyCards()]);
  const seen = new Set<string>();
  for (const card of [...featured, ...all]) {
    if (!card.hasPage || seen.has(card.slug)) continue;
    seen.add(card.slug);
    const journey = await getJourney(card.slug);
    if (journey && journey.route.filter((s) => s.nights > 0).length > 1) return journey;
  }
  return undefined;
}

/** The same number of nights as a typical tour spends them: one or two in each hotel. */
function typicalTour(nights: number): number[] {
  const pattern = [1, 1, 2];
  const out: number[] = [];
  let left = nights;
  for (let i = 0; left > 0; i++) {
    const n = Math.min(pattern[i % pattern.length] ?? 1, left);
    out.push(n);
    left -= n;
  }
  return out;
}

/**
 * How we're different (About #different; owner decision, 30 November 2026: one About page, not a
 * page of its own). "Fewer stops. Longer stays.": the words on the left, pinned; on the right a
 * typical tour against a NoRush trip, drawn from a real journey's route, each block a place you
 * sleep.
 */
export function HowDifferentSection({ id, journey }: { id: string; journey?: JourneyDetail }) {
  const stops = journey?.route.filter((s) => s.nights > 0) ?? [];
  const nights = stops.reduce((sum, s) => sum + s.nights, 0);
  const tour = typicalTour(nights);
  const compare = journey && stops.length > 1;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-[calc(var(--nav-bottom)+var(--subnav-h))] border-t border-cloud bg-white pt-14 lg:pt-20"
    >
      {/* The bottom space is a margin on the right column, inside the grid, so the pinned left side stays until the next section starts (padding would not count). */}
      <Container className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div
          className={`flex flex-col gap-3.5 lg:sticky lg:top-[calc(var(--nav-bottom)+var(--subnav-h)+2rem)] lg:self-start ${compare ? "" : "mb-14 lg:mb-20"}`}
        >
          <SectionEyebrow>How we’re different</SectionEyebrow>
          <h2 id={`${id}-title`} className="text-h2 font-title text-balance">
            <span className="whitespace-nowrap">Fewer stops.</span>{" "}
            <span className="whitespace-nowrap">Longer stays.</span>
          </h2>
          <p className="max-w-[30em] text-body-lg text-ink">
            Long enough in one place to have a usual table, and to go back to the things you liked.
          </p>
          <p className="max-w-[30em] text-body text-ink">
            Fewer check-ins and fewer packed bags. The time goes on the places instead: a food walk,
            a neighbourhood on foot, an afternoon with no plan.
          </p>
        </div>

        {compare && (
          <div className="mb-14 flex min-w-0 flex-col gap-8 lg:mb-20">
            <div>
              <h3 className="text-h3 font-title">A typical tour vs a NoRush trip</h3>
              <p className="mt-2 max-w-[44ch] text-body text-ink">
                {plural(nights, "night")}, using our{" "}
                <Link
                  href={`/journeys/${journey.slug}`}
                  className="font-semibold underline decoration-yellow decoration-2 underline-offset-4 hover:text-pine"
                >
                  {journey.title}
                </Link>{" "}
                journey as the example. Each block is a place you sleep.
              </p>
            </div>

            <div
              role="img"
              aria-label={`${plural(nights, "night")}. A typical tour: ${plural(tour.length, "hotel")} and ${plural(tour.length - 1, "move")}. A NoRush trip: ${stops.map((s) => `${plural(s.nights, "night")} in ${s.place}`).join(", ")}.`}
              className="flex flex-col gap-7"
            >
              <div aria-hidden="true" className="flex flex-col gap-3">
                <p className="flex items-baseline justify-between gap-4">
                  <b className="text-[1.125rem] font-bold tracking-[-0.02em]">A typical tour</b>
                  <span className="text-[0.875rem] text-dusk">
                    {plural(tour.length, "hotel")}, {plural(tour.length - 1, "move")}
                  </span>
                </p>
                <div className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${nights}, minmax(0, 1fr))` }}>
                  {tour.map((n, i) => (
                    <span
                      key={i}
                      style={{ gridColumn: `span ${n}` }}
                      className="flex h-12 items-start rounded-lg bg-cloud p-1.5 sm:h-16 sm:p-2"
                    >
                      <span className="flex size-5 items-center justify-center rounded-full bg-white text-[0.6875rem] font-semibold text-dusk sm:size-6 sm:text-[0.75rem]">
                        {i + 1}
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              <div aria-hidden="true" className="flex flex-col gap-3">
                <p className="flex items-baseline justify-between gap-4">
                  <b className="text-[1.125rem] font-bold tracking-[-0.02em]">A NoRush trip</b>
                  <span className="text-[0.875rem] text-dusk">
                    {plural(stops.length, "stay")}, {plural(stops.length - 1, "move")}
                  </span>
                </p>
                <div className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${nights}, minmax(0, 1fr))` }}>
                  {stops.map((s, i) => (
                    <span
                      key={`${s.place}-${i}`}
                      style={{ gridColumn: `span ${s.nights}` }}
                      className="flex h-36 min-w-0 flex-col justify-end rounded-lg bg-pine p-2.5 text-white sm:h-48 sm:p-4"
                    >
                      <strong className="text-[0.8125rem] leading-tight font-bold tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-[1.125rem]">
                        {s.place}
                      </strong>
                      <span className="mt-0.5 text-[0.75rem] text-yellow sm:text-[0.875rem]">
                        {plural(s.nights, "night")}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
