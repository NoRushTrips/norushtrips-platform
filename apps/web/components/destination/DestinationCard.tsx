import Image from "next/image";
import Link from "next/link";
import { cn } from "@norush/ui";
import { PLAN_YOUR_TRIP_HREF } from "../site/navigation";
import type { DestinationCardData } from "./types";

export type DestinationCardProps = {
  destination: DestinationCardData;
  imageSizes?: string;
  /** Heading level for the name: h2 when the cards sit directly under the page's h1. */
  headingAs?: "h2" | "h3";
  className?: string;
};

/**
 * A destination card (owner decision, 30 November 2026: option B, a sibling of the journey card).
 * The same white postcard frame: the photo with how many journeys we recommend there; the name in
 * handwriting; our one line on the place (two lines at most); and "Explore Japan" underlined in
 * yellow. The whole card is one link; on hover it lifts, the photo eases in, the underline turns
 * green and the arrow steps forward. Without its own page, it leads to Plan your trip.
 */
export function DestinationCard({
  destination: d,
  imageSizes = "(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw",
  headingAs: Heading = "h3",
  className,
}: DestinationCardProps) {
  const count = d.journeyCount ? `${d.journeyCount} ${d.journeyCount === 1 ? "journey" : "journeys"}` : undefined;
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-[3px] bg-white p-3 text-ink shadow-[0_10px_28px_rgb(14_30_30/0.12)] transition-[translate,box-shadow] duration-300 focus-within:-translate-y-1 hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgb(255_197_51/0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      <div className="relative aspect-[4/4.4] overflow-hidden bg-mist">
        <Image
          src={d.image.src}
          alt={d.image.alt}
          fill
          sizes={imageSizes}
          unoptimized={d.image.src.endsWith(".svg")}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        {count && (
          <span className="absolute top-3 left-3 rounded-full bg-white/92 px-3 py-1 text-[0.8125rem] font-semibold text-pine backdrop-blur-sm">
            {count}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-1.5 pt-3">
        <Heading className="font-hand text-[2.125rem] leading-none font-normal text-balance">
          <Link
            href={d.hasPage ? `/destinations/${d.slug}` : PLAN_YOUR_TRIP_HREF}
            className="after:absolute after:inset-0 after:z-10 after:rounded-[3px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-pine"
          >
            {d.name}
            {!d.hasPage && <span className="sr-only">: plan a trip here</span>}
          </Link>
        </Heading>
        {d.summary && <p className="mt-1.5 line-clamp-2 text-[0.875rem] leading-snug text-dusk">{d.summary}</p>}

        {/* Part of the card's link (above), so not a second control. */}
        <div className="mt-auto flex min-h-11 items-end pt-3">
          <span aria-hidden="true" className="relative inline-flex items-center gap-2 pb-1 text-[0.9375rem] font-semibold text-pine">
            {d.hasPage ? `Explore ${d.name}` : "Plan a trip here"}
            <svg viewBox="0 0 8 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-1.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
              <path d="M1.5 1.5l5 5-5 5" />
            </svg>
            <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-yellow transition-colors duration-300 group-hover:bg-pine motion-reduce:transition-none" />
          </span>
        </div>
      </div>
    </article>
  );
}
