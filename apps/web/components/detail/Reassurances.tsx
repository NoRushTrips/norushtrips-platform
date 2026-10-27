import { FactIcon } from "./FactIcon";

/**
 * Why book with NoRush (owner request, 26 October 2026). DRAFT copy: each point must be a promise
 * NoRush keeps; the reply time matches ADR-017.
 */
const REASONS = [
  "Fewer bases, longer stays: no one-night stops",
  "Tailored to your dates, pace and interests",
  "Planned by specialists who know the place",
  "A reply within 1 working day",
  "Free to enquire, no obligation",
];

/** The sidebar's second card: why book with NoRush, with Terracotta checks. */
export function Reassurances() {
  return (
    // The sidebar renders twice (small and large screens), so no fixed id here.
    <section className="surface-card flex flex-col gap-4 p-5">
      <h2 className="text-body-lg font-medium">Why book with NoRush</h2>
      <ul className="flex flex-col gap-3">
        {REASONS.map((reason) => (
          <li key={reason} className="flex items-start gap-3 text-body">
            <FactIcon name="check" className="mt-0.5 size-5 shrink-0 text-green" />
            {reason}
          </li>
        ))}
      </ul>
    </section>
  );
}
