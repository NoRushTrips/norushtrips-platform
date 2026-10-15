import { DestinationCard } from "./DestinationCard";
import type { DestinationCardData } from "./types";

/** Responsive grid of Destination cards: 1 / 2 / 4 columns. */
export function DestinationGrid({ destinations }: { destinations: DestinationCardData[] }) {
  return (
    <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
      {destinations.map((d) => (
        <li key={d.slug}>
          <DestinationCard destination={d} />
        </li>
      ))}
    </ul>
  );
}
