import { Postcard } from "../site/Postcard";
import { PLAN_YOUR_TRIP_HREF } from "../site/navigation";
import type { JourneyCardData } from "./types";

/**
 * A journey as a postcard (docs/05 §6): the destination in handwriting, the journey's name and
 * length. A journey without its own page leads to Plan your trip with the journey preselected.
 */
export function JourneyPostcard({
  journey: j,
  headingAs,
  sizes,
  className,
}: {
  journey: JourneyCardData;
  headingAs?: "h2" | "h3";
  sizes?: string;
  className?: string;
}) {
  return (
    <Postcard
      href={j.hasPage ? `/journeys/${j.slug}` : { pathname: PLAN_YOUR_TRIP_HREF, query: { journey: j.slug } }}
      image={j.heroImage}
      name={j.geography.destination}
      line={`${j.title} · ${j.duration} days`}
      headingAs={headingAs}
      sizes={sizes}
      className={className}
    />
  );
}
