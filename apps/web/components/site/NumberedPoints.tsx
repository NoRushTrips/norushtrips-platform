export type NumberedPoint = { title: string; text: string };

/**
 * Numbered points in a row (1 / 2 / 4 columns): a hairline above each, a pale number as on the
 * itinerary, a bold title and ink text (docs/05 §6). No boxes, no circles.
 */
export function NumberedPoints({ points }: { points: NumberedPoint[] }) {
  return (
    <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {points.map((p, i) => (
        <li key={p.title} className="flex flex-col gap-2.5 border-t border-cloud pt-5">
          <span aria-hidden="true" className="text-[2rem] leading-none font-bold tracking-[-0.05em] text-[#e3e8e6] tabular-nums">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-2 text-[1.1875rem] leading-snug font-bold tracking-[-0.02em]">{p.title}</h3>
          <p className="text-body leading-[1.6] text-ink">{p.text}</p>
        </li>
      ))}
    </ol>
  );
}
