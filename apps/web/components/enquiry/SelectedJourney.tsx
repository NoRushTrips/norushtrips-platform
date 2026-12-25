import Image from "next/image";
import Link from "next/link";
import { cn } from "@norush/ui";
import { StayList } from "../journey/JourneyPostcard";
import type { JourneyCardData } from "../journey/types";
import { PLAN_YOUR_TRIP_HREF } from "../site/navigation";

const linkClass =
  "inline-flex min-h-11 items-center text-small underline underline-offset-4 hover:decoration-yellow hover:decoration-2";

/**
 * The journey an enquiry starts from, beside the form (docs/05 §7). The postcard look of the journey
 * card, but not a link, so nobody leaves the form by accident. On phones it is one short row, so the
 * form starts on the first screen; from 640px it also lists where you stay.
 */
export function SelectedJourney({
  journey: j,
  small = false,
}: {
  journey: JourneyCardData;
  /** The short row on every screen, without the links: from step 2, above the answers so far. */
  small?: boolean;
}) {
  return (
    <div className="w-full sm:max-w-[22rem]">
      <article
        aria-label="Your starting point"
        className={cn(
          "flex items-center gap-4 rounded-[3px] bg-white p-3 shadow-[0_10px_28px_rgb(14_30_30/0.12)]",
          !small && "sm:block",
        )}
      >
        <div
          className={cn(
            "relative size-20 shrink-0 overflow-hidden bg-mist",
            !small && "sm:aspect-video sm:size-auto",
          )}
        >
          <Image
            src={j.heroImage.src}
            alt={j.heroImage.alt}
            fill
            priority
            sizes={small ? "5rem" : "(min-width: 640px) 22rem, 5rem"}
            unoptimized={j.heroImage.src.endsWith(".svg")}
            className="object-cover"
          />
          {!small && (
            <span className="absolute top-3 left-3 hidden rounded-full bg-white/92 px-3 py-1 text-[0.8125rem] font-semibold text-pine sm:block">
              {j.duration} days
            </span>
          )}
        </div>
        <div className={cn("min-w-0", !small && "sm:px-1.5 sm:pt-3 sm:pb-1.5")}>
          <h2 className="font-hand text-[1.75rem] leading-[1.02] font-normal text-balance sm:text-[2rem]">
            {j.title}
          </h2>
          <p className="mt-1 text-[0.8125rem] text-dusk">
            {j.geography.destination}
            <span className={small ? undefined : "sm:hidden"}> · {j.duration} days</span>
            {!small && j.bestSeason && (
              <span className="hidden sm:inline"> · Best in {j.bestSeason}</span>
            )}
          </p>
          {!small && (
            <div className="hidden sm:block">
              <StayList pacingSummary={j.pacingSummary} />
            </div>
          )}
        </div>
      </article>
      {!small && (
        <div className="mt-2 flex flex-wrap gap-x-5">
          <Link href="/journeys" className={linkClass}>
            Choose another journey
          </Link>
          <Link href={PLAN_YOUR_TRIP_HREF} className={linkClass}>
            Start without one
          </Link>
        </div>
      )}
    </div>
  );
}
