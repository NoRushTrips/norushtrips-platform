import { DestinationCard } from "./DestinationCard";
import type { DestinationCardData } from "./types";

/** Responsive grid of destination postcards: 1 / 2 / 4 columns. */
export function DestinationGrid({
  destinations,
  headingAs,
}: {
  destinations: DestinationCardData[];
  headingAs?: "h2" | "h3";
}) {
  return (
    <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
      {destinations.map((d) => (
        <li key={d.slug}>
          <DestinationCard
            destination={d}
            headingAs={headingAs}
            imageSizes="(min-width: 1024px) 23vw, (min-width: 640px) 50vw, 90vw"
          />
        </li>
      ))}
    </ul>
  );
}
