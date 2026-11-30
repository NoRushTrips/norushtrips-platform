import Image from "next/image";
import Link from "next/link";
import { cn } from "@norush/ui";
import { PLAN_YOUR_TRIP_HREF } from "../site/navigation";
import type { JourneyCardData } from "./types";

/**
 * A journey card (owner decisions, 30 November 2026): the trip leads, not the country. The photo
 * is the focus, tall in a white postcard frame; under it the journey's name in handwriting, one
 * line of facts (length, country, best time) and "Explore this trip". The whole card is one link
 * (the heading's link stretches over it); it lifts on hover and the button fills. A journey
 * without its own page leads to Plan your trip with the journey preselected.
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
  // One quiet line under the name: length, country, best time.
  const meta = [`${j.duration} days`, j.geography.destination, j.bestSeason && `Best in ${j.bestSeason}`]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-[3px] bg-white p-3 text-ink shadow-[0_10px_28px_rgb(14_30_30/0.12)] transition-[translate,box-shadow] duration-300 focus-within:-translate-y-1 hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgb(255_197_51/0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      {/* The photo leads: a tall frame, most of the card. */}
      <div className="relative aspect-[4/4.4] overflow-hidden bg-mist">
        <Image
          src={j.heroImage.src}
          alt={j.heroImage.alt}
          fill
          sizes={sizes}
          unoptimized={j.heroImage.src.endsWith(".svg")}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
      <div className="flex flex-1 flex-col px-1.5 pt-3 pb-0.5">
        <Heading className="font-hand text-[2rem] leading-[1.02] font-normal text-balance">
          <Link
            href={href}
            className="after:absolute after:inset-0 after:rounded-[3px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-pine"
          >
            {j.title}
          </Link>
        </Heading>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2.5">
          <p className="min-w-0 text-[0.8125rem] leading-snug text-dusk">{meta}</p>
          {/* Part of the card's link (above), so not a second control. */}
          <span
            aria-hidden="true"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[0.875rem] font-semibold whitespace-nowrap text-pine shadow-[inset_0_0_0_1.5px_var(--color-pine)] transition-colors duration-300 group-hover:bg-pine group-hover:text-white"
          >
            {j.hasPage ? "Explore this trip" : "Plan this trip"}
            <svg viewBox="0 0 8 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-1.5 transition-transform duration-300 group-hover:translate-x-0.5">
              <path d="M1.5 1.5l5 5-5 5" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  );
}
