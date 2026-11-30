import Image from "next/image";
import Link from "next/link";
import { cn } from "@norush/ui";
import { PLAN_YOUR_TRIP_HREF } from "../site/navigation";
import type { JourneyCardData } from "./types";

/**
 * A journey as a postcard (docs/05 §6): the photograph inset in a white card, the destination in
 * handwriting, the journey's name and length, and a yellow "+". The card lifts on hover and the "+"
 * turns. A journey without its own page leads to Plan your trip with the journey preselected.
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
  return (
    <Link
      href={
        j.hasPage
          ? `/journeys/${j.slug}`
          : { pathname: PLAN_YOUR_TRIP_HREF, query: { journey: j.slug } }
      }
      className={cn(
        "group relative block aspect-[3/4.3] rounded-[3px] bg-white text-ink shadow-[0_10px_28px_rgb(14_30_30/0.12)] transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgb(255_197_51/0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      <span className="absolute inset-x-3 top-3 bottom-[5.5rem] overflow-hidden bg-mist">
        <Image
          src={j.heroImage.src}
          alt={j.heroImage.alt}
          fill
          sizes={sizes}
          unoptimized={j.heroImage.src.endsWith(".svg")}
          className="object-cover"
        />
      </span>
      <span className="absolute right-[4.25rem] bottom-3.5 left-[1.125rem] grid gap-0.5">
        <span className="font-hand text-[2rem] leading-none">{j.geography.destination}</span>
        <Heading className="truncate text-[0.84375rem] font-normal text-dusk">
          {j.title} · {j.duration} days
        </Heading>
      </span>
      <span
        aria-hidden="true"
        className="absolute right-4 bottom-[1.125rem] flex size-10 items-center justify-center rounded-full bg-yellow text-pine transition-[rotate,background-color,color] duration-300 group-hover:rotate-90 group-hover:bg-pine group-hover:text-white motion-reduce:transition-none"
      >
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="size-[1.125rem]">
          <path d="M9 2v14M2 9h14" />
        </svg>
      </span>
    </Link>
  );
}
