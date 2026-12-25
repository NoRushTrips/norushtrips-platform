"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { cn } from "@norush/ui";

/**
 * Section tabs for a journey or destination page (owner decisions, 23–24 October 2026). The bar scrolls up with the
 * page and pins directly below the navigation bar, which stays in place. While pinned it sets
 * data-subnav-stuck on <html> (for its shadow). While pinned on large screens it also widens across
 * the sidebar's column to the full page width (owner decision, 26 October 2026); the sidebar pins
 * just below it. The tab for the section in view is marked current.
 *
 * With `revealAfter`, the bar takes no space in the page and stays hidden until that share of a
 * section has scrolled past the navigation bar (journeys: 65% of Highlights, owner decision,
 * 26 October 2026); then it slides in, already pinned. While hidden it cannot be focused.
 */
export function SectionTabs({
  sections,
  label,
  revealAfter,
  besideSidebar = true,
}: {
  sections: { id: string; label: string }[];
  /** False on a page without a sidebar: the pinned bar keeps the content's width. */
  besideSidebar?: boolean;
  /** Accessible name for the tab bar, e.g. "Journey sections". */
  label: string;
  /** Show the bar only once this share (0–1) of the section has scrolled past. */
  revealAfter?: { sectionId: string; share: number };
}) {
  const nav = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(sections[0]?.id);
  // Without revealAfter the bar is always shown; with it, hidden until the reader is far enough.
  const [revealed, setRevealed] = useState(!revealAfter);

  useEffect(() => {
    const root = document.documentElement;
    // Browsers deliver scroll events once per frame, and this reads only a few positions, so it
    // runs directly on scroll.
    const update = () => {
      const bar = nav.current?.getBoundingClientRect();
      if (!bar) return;
      // The sticky element: the bar itself, or its zero-height holder when it is revealed later.
      const sticky = revealAfter ? nav.current!.parentElement! : nav.current!;
      const pinAt = parseFloat(getComputedStyle(sticky).top) || 0;
      const holder = sticky.getBoundingClientRect();
      const pinned = holder.top <= pinAt + 0.5 && (revealAfter ? true : holder.bottom > pinAt);

      let shown = true;
      if (revealAfter) {
        const target = document.getElementById(revealAfter.sectionId)?.getBoundingClientRect();
        shown = target ? target.top + target.height * revealAfter.share <= pinAt : pinned;
        setRevealed(shown);
      }
      root.toggleAttribute("data-subnav-stuck", pinned && shown);

      // The current section is the last one whose top has passed just below the bar.
      let current = sections[0]?.id;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= bar.bottom + 32) current = s.id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      root.removeAttribute("data-subnav-stuck");
    };
  }, [sections, revealAfter]);

  // Clicking a tab lands the section just below the pinned bar. Worked out here rather than left
  // to the browser's scroll-margin, which some browsers (Safari with smooth scrolling) ignore,
  // so the section's heading ended up under the bar.
  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    const bar = nav.current;
    if (!target || !bar) return;
    event.preventDefault();
    const sticky = revealAfter ? bar.parentElement! : bar;
    const pinAt = parseFloat(getComputedStyle(sticky).top) || 0;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const offset = Math.max(margin, pinAt + bar.offsetHeight);
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
    // Move keyboard focus there too, as following the link would.
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };

  // On narrow screens the tabs scroll sideways: keep the current one in view.
  useEffect(() => {
    const ul = list.current;
    const link = ul?.querySelector<HTMLElement>(`[data-section="${active}"]`);
    if (ul && link && ul.scrollWidth > ul.clientWidth) {
      ul.scrollTo({ left: link.offsetLeft - 20, behavior: "smooth" });
    }
  }, [active]);

  const tabs = (
    <ul
      ref={list}
      className="flex h-(--subnav-h) items-stretch gap-6 overflow-x-auto px-5 [scrollbar-width:none] md:gap-7 md:px-8 lg:-mx-3.5 lg:px-3.5"
    >
      {sections.map((s) => {
        const current = s.id === active;
        return (
          <li key={s.id} className="flex shrink-0">
            <a
              href={`#${s.id}`}
              data-section={s.id}
              onClick={(e) => go(e, s.id)}
              aria-current={current ? "location" : undefined}
              className={cn(
                // V1 section menu (docs/05 §5): small grey links; the current one bold pine on a
                // yellow pill. The pill reaches past the words, so they line up with the page.
                "flex items-center text-[0.9375rem] whitespace-nowrap transition-colors",
                current ? "font-bold text-pine" : "text-dusk hover:text-ink",
              )}
            >
              <span
                className={cn(
                  "-mx-3.5 rounded-full px-3.5 py-1.5 transition-colors motion-reduce:transition-none",
                  current && "bg-yellow",
                )}
              >
                {s.label}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );

  if (!revealAfter)
    return (
      <nav
        ref={nav}
        aria-label={label}
        className={cn(
          "sticky top-(--nav-bottom) z-30 -mx-5 border-b border-cloud bg-white/95 backdrop-blur-md transition-shadow md:-mx-8 lg:mx-0 subnav-stuck:shadow-[0_10px_20px_-14px_rgb(29_36_48/0.35)]",
          besideSidebar && "lg:subnav-stuck:-mr-[27rem] xl:subnav-stuck:-mr-[28rem]",
        )}
      >
        {tabs}
      </nav>
    );

  // Revealed later: a zero-height pinned holder, so the hidden bar leaves no gap in the page.
  return (
    <div className="sticky top-(--nav-bottom) z-30 h-0">
      <nav
        ref={nav}
        aria-label={label}
        inert={!revealed}
        className={cn(
          "absolute inset-x-0 top-0 transition-[opacity,translate,box-shadow] duration-300 motion-reduce:transition-none -mx-5 border-b border-cloud bg-white/95 backdrop-blur-md transition-shadow md:-mx-8 lg:mx-0 subnav-stuck:shadow-[0_10px_20px_-14px_rgb(29_36_48/0.35)]",
          besideSidebar && "lg:subnav-stuck:-mr-[27rem] xl:subnav-stuck:-mr-[28rem]",
          revealed ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0",
        )}
      >
        {tabs}
      </nav>
    </div>
  );
}
