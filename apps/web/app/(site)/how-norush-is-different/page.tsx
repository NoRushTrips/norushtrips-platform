// How NoRush trips are different (docs/05 §7). The explanation the home page leaves out: fewer
// places, more nights in each. The comparison is drawn from a real featured journey's route.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@norush/ui";
import type { JourneyDetail } from "@/components/journey/types";
import { ClosingCta } from "@/components/site/ClosingCta";
import { PrimaryCta } from "@/components/site/Cta";
import { statementImage } from "@/components/home/home-content";
import { getFeaturedJourneyCards, getJourney, getJourneyCards } from "@/lib/journeys";
import { plural } from "@/lib/format";

export const metadata: Metadata = {
  alternates: { canonical: "/how-norush-is-different" },
  title: "How NoRush trips are different",
  description:
    "Fewer places, more nights in each, and no group to keep up with. Here is what that looks like.",
};

/** The first journey with a page and a route: featured ones first. */
async function exampleJourney(): Promise<JourneyDetail | undefined> {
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

export default async function HowDifferentPage() {
  const journey = await exampleJourney();
  const stops = journey?.route.filter((s) => s.nights > 0) ?? [];
  const nights = stops.reduce((sum, s) => sum + s.nights, 0);
  const tour = typicalTour(nights);
  // A calm photograph, on purpose: the journey's own hero can be a busy city street.
  const photo = statementImage;

  return (
    <>
      <section aria-labelledby="page-title" className="bg-white">
        <Container className="pt-5 pb-12 lg:pt-7 lg:pb-16">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.875rem] text-dusk">
              <li>
                <Link href="/" className="inline-flex min-h-11 items-center transition-colors hover:text-ink">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <svg viewBox="0 0 6 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-1.5 opacity-60">
                  <path d="M1 1l4 4-4 4" />
                </svg>
              </li>
              <li aria-current="page">How we’re different</li>
            </ol>
          </nav>
          <h1 id="page-title" className="mt-3 max-w-[16ch] text-h1 font-headline text-balance">
            How NoRush trips are different.
          </h1>
          <p className="mt-5 max-w-[34em] text-body-lg text-ink">
            Fewer places, more nights in each, and no group to keep up with. Here is what that
            looks like.
          </p>
        </Container>
      </section>

      <section aria-labelledby="stays-title" className="border-t border-cloud bg-white py-16 lg:py-24">
        <Container className="flex flex-col gap-12">
          <h2 id="stays-title" className="text-feature font-headline">
            <span className="whitespace-nowrap">Fewer stops.</span>{" "}
            <span className="whitespace-nowrap">Longer stays.</span>
          </h2>

          <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div className="flex flex-col gap-5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[0.875rem] lg:aspect-[4/5] bg-mist">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 1024px) 34vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="text-h3 font-title">A street that becomes yours.</h3>
                <p className="mt-2 max-w-[36ch] text-body text-ink">
                  Long enough in one place to have a usual table, and to go back to the things you
                  liked.
                </p>
              </div>
            </div>

            {journey && stops.length > 1 && (
              <div className="flex min-w-0 flex-col gap-8">
                <div>
                  <h3 className="text-h3 font-title">A typical tour vs a NoRush trip</h3>
                  <p className="mt-2 max-w-[44ch] text-body text-ink">
                    {plural(nights, "night")}, using our{" "}
                    <Link href={`/journeys/${journey.slug}`} className="font-semibold underline decoration-yellow decoration-2 underline-offset-4 hover:text-pine">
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

                <p className="max-w-[44ch] text-body text-ink">
                  Fewer check-ins and fewer packed bags. The time goes on the places instead: a
                  food walk, a neighbourhood on foot, an afternoon with no plan.
                </p>
              </div>
            )}
          </div>
        </Container>
      </section>

      <ClosingCta
        eyebrow="Ready when you are"
        title="Take the slow road."
        text="Choose where, when and who’s coming. We’ll plan the stays around your pace."
        action={<PrimaryCta />}
      />
    </>
  );
}
