"use client";

// The moments as a row of cards that scrolls sideways, with a "Next moment" button that moves it
// one card along (back to the start after the last). Swiping works the same on phones.
import { useRef, type ReactNode } from "react";

export function MomentsRow({
  children,
  count,
  perRow = 3,
}: {
  children: ReactNode;
  count: number;
  /** Cards in view at once on wide screens; "Next moment" appears when there are more. */
  perRow?: number;
}) {
  const row = useRef<HTMLUListElement>(null);

  function next() {
    const el = row.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step, behavior: smooth ? "smooth" : "auto" });
  }

  return (
    <div className="flex flex-col gap-6">
      <ul
        ref={row}
        className="-mx-1 flex snap-x snap-mandatory gap-6 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
      {count > perRow && (
        <button
          type="button"
          onClick={next}
          className="inline-flex min-h-11 items-center gap-2 self-end rounded-full border border-pine px-5 text-[0.9375rem] font-semibold hover:bg-mist"
        >
          Next moment
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
            className="size-4"
          >
            <path d="M4 10h12m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
