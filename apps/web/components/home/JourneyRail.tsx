"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A row of cards that scrolls sideways, with previous and next buttons (docs/05 §6–7). The
 * buttons are disabled at either end (both when everything fits); swipe and trackpad scrolling
 * work as usual.
 */
export function JourneyRail({
  children,
  label,
  itemName = "journeys",
}: {
  children: ReactNode;
  label: string;
  /** For the buttons' names, e.g. "Previous destinations". */
  itemName?: string;
}) {
  const rail = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const sync = () => {
      setAtStart(el.scrollLeft < 8);
      setAtEnd(el.scrollLeft > el.scrollWidth - el.clientWidth - 8);
    };
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = rail.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 20), behavior: reduce ? "auto" : "smooth" });
  };

  const button =
    "flex size-11 items-center justify-center rounded-full bg-white text-pine shadow-[0_0_0_1px_var(--color-cloud)] transition-colors hover:bg-pine hover:text-white disabled:pointer-events-none disabled:opacity-40";

  return (
    <div>
      <ul
        ref={rail}
        aria-label={label}
        className="flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pt-4 pb-6 [scrollbar-width:none] md:scroll-px-8 md:px-8 lg:scroll-px-[max(4rem,calc((100vw-82rem)/2+4rem))] lg:px-[max(4rem,calc((100vw-82rem)/2+4rem))] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
      {/* Hidden when every card fits: there is nothing to scroll. */}
      <div
        className={`mx-auto flex w-full max-w-page justify-end gap-3 px-5 md:px-8 lg:px-16 ${atStart && atEnd ? "hidden" : ""}`}
      >
        <button type="button" onClick={() => step(-1)} disabled={atStart} aria-label={`Previous ${itemName}`} className={button}>
          <svg viewBox="0 0 8 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-3 w-2">
            <path d="M6.5 1.5l-5 5 5 5" />
          </svg>
        </button>
        <button type="button" onClick={() => step(1)} disabled={atEnd} aria-label={`Next ${itemName}`} className={button}>
          <svg viewBox="0 0 8 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-3 w-2">
            <path d="M1.5 1.5l5 5-5 5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
