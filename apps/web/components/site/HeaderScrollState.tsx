"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Height of the sticky header on large screens (Header.tsx); smaller screens use 5.5rem. */
const HEADER_PX = 96;

/**
 * Tells the sticky navigation bar where it is, through attributes on <html> that the CSS variants
 * in globals.css read:
 * - data-scrolled: the page has scrolled at all (the solid bar gets a soft shadow);
 * - data-nav-past-hero: the full-screen hero has scrolled out from under the bar, so the bar
 *   turns solid again instead of staying transparent over light content.
 */
export function HeaderScrollState() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const onScroll = () => root.toggleAttribute("data-scrolled", window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const hero = document.querySelector('[data-hero="full"]');
    const observer = hero
      ? new IntersectionObserver(
          ([entry]) => root.toggleAttribute("data-nav-past-hero", !entry?.isIntersecting),
          { rootMargin: `-${HEADER_PX}px 0px 0px 0px` },
        )
      : undefined;
    if (hero) observer?.observe(hero);
    else root.removeAttribute("data-nav-past-hero");

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, [pathname]);

  return null;
}
