import { DestinationCard } from "./DestinationCard";
import type { DestinationCardData } from "./types";

/** Responsive grid of Destination cards: 1 (or 2 on phones) / 2 / 4 columns. */
export function DestinationGrid({
  destinations,
  headingAs,
  twoOnPhones,
}: {
  destinations: DestinationCardData[];
  headingAs?: "h2" | "h3";
  /** Two columns from the smallest screens, to keep a long page short (homepage). */
  twoOnPhones?: boolean;
}) {
  return (
    <ul
      className={
        twoOnPhones
          ? "grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-8 lg:grid-cols-4"
          : "grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
      }
    >
      {destinations.map((d) => (
        <li key={d.slug}>
          <DestinationCard
            destination={d}
            headingAs={headingAs}
            // Wider than the card: a landscape photo is cropped to fill the tall frame.
            imageSizes={twoOnPhones ? "(min-width: 1024px) 45vw, 90vw" : undefined}
          />
        </li>
      ))}
    </ul>
  );
}
