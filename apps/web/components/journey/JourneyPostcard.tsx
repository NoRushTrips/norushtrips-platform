import Image from "next/image";
import Link from "next/link";
import { cn } from "@norush/ui";
import { PLAN_YOUR_TRIP_HREF } from "../site/navigation";
import type { JourneyCardData } from "./types";

/**
 * A journey card (owner decision, 30 November 2026): the trip leads, not the country. The photo
 * inset in a white postcard frame, the journey's name as the heading, three facts (length, country,
 * best time) and "Explore this trip". The whole card is one link (the heading's link stretches over
 * it); it lifts on hover and the button fills. A journey without its own page leads to Plan your
 * trip with the journey preselected.
 */
export function JourneyPostcard({
  journey: j,
  headingAs: Heading = "h3",
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 90vw",
  className,
}: {
  journey: JourneyCardData;
  headingAs?: "h2" | "h3";
  sizes?: string;
  className?: string;
}) {
  const href = j.hasPage
    ? `/journeys/${j.slug}`
    : { pathname: PLAN_YOUR_TRIP_HREF, query: { journey: j.slug } };
  const facts = [
    { label: "Length", value: `${j.duration} days` },
    { label: "Country", value: j.geography.destination },
    { label: "Best time", value: j.bestSeason },
  ].filter((f) => f.value);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-[3px] bg-white p-3 text-ink shadow-[0_10px_28px_rgb(14_30_30/0.12)] transition-[translate,box-shadow] duration-300 focus-within:-translate-y-1 hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgb(255_197_51/0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-mist">
        <Image
          src={j.heroImage.src}
          alt={j.heroImage.alt}
          fill
          sizes={sizes}
          unoptimized={j.heroImage.src.endsWith(".svg")}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <Heading className="text-[1.25rem] leading-tight font-bold tracking-[-0.025em] text-balance">
          <Link
            href={href}
            className="after:absolute after:inset-0 after:rounded-[3px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-pine"
          >
            {j.title}
          </Link>
        </Heading>
        {facts.length > 0 && (
          <dl className="mt-3.5 grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.25fr)] border-y border-cloud py-3">
            {facts.map((f, i) => (
              <div key={f.label} className={cn("min-w-0 px-3 first:pl-0 last:pr-0", i > 0 && "border-l border-cloud")}>
                <dt className="text-[0.75rem] text-dusk">{f.label}</dt>
                <dd className="text-[0.875rem] leading-snug font-semibold tracking-[-0.01em]">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {/* Part of the card's link (above), so not a second control. */}
        <span aria-hidden="true" className="mt-auto self-start pt-4">
          <span className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 font-semibold text-pine shadow-[inset_0_0_0_1.5px_var(--color-pine)] transition-colors duration-300 group-hover:bg-pine group-hover:text-white">
            {j.hasPage ? "Explore this trip" : "Plan this trip"}
            <svg viewBox="0 0 8 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-2 transition-transform duration-300 group-hover:translate-x-0.5">
              <path d="M1.5 1.5l5 5-5 5" />
            </svg>
          </span>
        </span>
      </div>
    </article>
  );
}
