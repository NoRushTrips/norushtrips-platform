"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@norush/ui";

/**
 * Section tabs for a journey page (owner decision, 23 October 2026). The bar scrolls up with the
 * page and pins directly below the navigation bar, which stays in place. While pinned it sets
 * data-subnav-stuck on <html> (for its shadow). The tab for the section in view is marked current.
 */
export function JourneySubnav({ sections }: { sections: { id: string; label: string }[] }) {
  const nav = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const root = document.documentElement;
    // Browsers deliver scroll events once per frame, and this reads only a few positions, so it
    // runs directly on scroll.
    const update = () => {
      const bar = nav.current?.getBoundingClientRect();
      if (!bar) return;
      // Pinned: the bar sits at its sticky offset, just below the navigation bar.
      const pinAt = parseFloat(getComputedStyle(nav.current!).top) || 0;
      root.toggleAttribute("data-subnav-stuck", bar.top <= pinAt + 0.5 && bar.bottom > pinAt);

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
  }, [sections]);

  // On narrow screens the tabs scroll sideways: keep the current one in view.
  useEffect(() => {
    const ul = list.current;
    const link = ul?.querySelector<HTMLElement>(`[data-section="${active}"]`);
    if (ul && link && ul.scrollWidth > ul.clientWidth) {
      ul.scrollTo({ left: link.offsetLeft - 16, behavior: "smooth" });
    }
  }, [active]);

  return (
    <nav
      ref={nav}
      aria-label="Journey sections"
      className="sticky top-(--nav-bottom) z-30 -mx-5 border-b border-cloud bg-white/95 backdrop-blur-md transition-shadow md:-mx-8 lg:mx-0 subnav-stuck:shadow-[0_10px_20px_-14px_rgb(29_36_48/0.35)]"
    >
      <ul
        ref={list}
        className="flex h-(--subnav-h) items-stretch gap-1 overflow-x-auto px-5 [scrollbar-width:none] md:px-8 lg:px-0"
      >
        {sections.map((s) => {
          const current = s.id === active;
          return (
            <li key={s.id} className="flex shrink-0">
              <a
                href={`#${s.id}`}
                data-section={s.id}
                aria-current={current ? "location" : undefined}
                className={cn(
                  "flex items-center border-b-2 px-3 text-body whitespace-nowrap transition-colors first:pl-0",
                  current
                    ? "border-terracotta font-medium text-ink"
                    : "border-transparent text-dusk hover:text-ink",
                )}
              >
                {s.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
