import type { ReactNode } from "react";

/**
 * Numbered items between hairlines, with large yellow numbers (owner decision, 17 December 2026).
 * Used on destination and journey pages.
 */
export function NumberedList({ items }: { items: { title: string; content?: ReactNode }[] }) {
  return (
    <ol>
      {items.map((item, i) => (
        <li
          key={item.title}
          className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3 border-t border-cloud py-5 last:pb-0"
        >
          <span
            aria-hidden="true"
            className="text-[1.625rem] leading-[0.9] font-bold tracking-[-0.05em] text-yellow tabular-nums"
          >
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="flex flex-col gap-1">
            <h4 className="text-[1.0625rem] leading-snug font-bold tracking-[-0.015em]">
              {item.title}
            </h4>
            {item.content}
          </div>
        </li>
      ))}
    </ol>
  );
}
