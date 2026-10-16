import Link from "next/link";
import type { UsedBy as UsedByTours } from "@norush/database";

/** Tours that use a shared experience or place to stay. */
export function UsedBy({ tours, thing }: { tours: UsedByTours; thing: string }) {
  if (tours.length === 0) {
    return <p className="text-small text-dusk">No tour uses this {thing} yet.</p>;
  }
  return (
    <div className="flex flex-col gap-2">
      <p className="text-small text-dusk">
        Used by {tours.length === 1 ? "1 tour" : `${tours.length} tours`}. Changes here appear on
        each of them.
      </p>
      <ul className="flex flex-col gap-1">
        {tours.map((t) => (
          <li key={t.id}>
            <Link href={`/tours/${t.id}`} className="underline-offset-4 hover:underline">
              {t.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
