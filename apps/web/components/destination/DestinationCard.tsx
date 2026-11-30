import { Postcard } from "../site/Postcard";
import { PLAN_YOUR_TRIP_HREF } from "../site/navigation";
import type { DestinationCardData } from "./types";

export type DestinationCardProps = {
  destination: DestinationCardData;
  imageSizes?: string;
  /** Heading level for the line: h2 when the cards sit directly under the page's h1. */
  headingAs?: "h2" | "h3";
  className?: string;
};

/**
 * A destination as a postcard (docs/05 §6): the name in handwriting and how many journeys we
 * recommend there (else our one-line view of it). Without its own page, it leads to Plan your trip.
 */
export function DestinationCard({ destination: d, imageSizes, headingAs, className }: DestinationCardProps) {
  const line = d.journeyCount
    ? `${d.journeyCount} ${d.journeyCount === 1 ? "journey" : "journeys"}`
    : d.summary;
  return (
    <Postcard
      href={d.hasPage ? `/destinations/${d.slug}` : PLAN_YOUR_TRIP_HREF}
      image={d.image}
      name={d.name}
      line={line}
      label={d.hasPage ? undefined : ": plan a trip here"}
      headingAs={headingAs}
      sizes={imageSizes}
      className={className}
    />
  );
}
