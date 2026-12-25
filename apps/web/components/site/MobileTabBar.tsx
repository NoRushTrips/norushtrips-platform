"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { cn } from "@norush/ui";
import { whatsAppLink } from "@/lib/contact";
import { RoadMark } from "./BrandLogo";
import { PLAN_YOUR_TRIP_HREF } from "./navigation";

const GREETING = "Hi NoRush, I have a question.";
/** MobileNav listens for this to open the menu from the bar. */
export const OPEN_MENU_EVENT = "norush:open-menu";

const iconClass = "size-6";

/**
 * The phone bottom bar (owner decision, 1 December 2026: design T6 with 24px icons). Phones only
 * (under 768px). A rounded white sheet with Journeys, Destinations, the road-N logo raised in a
 * yellow circle as "Plan trip", Talk to us (WhatsApp, which replaces the floating bubble on phones)
 * and Menu. It stays in view while scrolling (owner decision, 25 December 2026; it used to slide
 * away) and keeps clear of the phone's home indicator. Its height is shared as `--tab-bar-h`, so
 * the journey page's trip bar sits above it. Pages get matching space at the bottom (SiteShell).
 */
export function MobileTabBar({ whatsapp }: { whatsapp?: string | null }) {
  const pathname = usePathname();
  const bar = useRef<HTMLElement>(null);

  // Share the bar's height (0 when hidden on wider screens) for bars that sit above it.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() =>
      root.style.setProperty("--tab-bar-h", `${el.offsetHeight}px`),
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--tab-bar-h");
    };
  }, []);

  const talkHref = whatsAppLink(GREETING, whatsapp);
  // The page address is only known in the browser: add it to the first message on tap.
  const addPage = (event: MouseEvent<HTMLAnchorElement>) => {
    const withPage = whatsAppLink(`${GREETING} ${window.location.href}`, whatsapp);
    if (withPage) event.currentTarget.href = withPage;
  };

  return (
    <nav
      ref={bar}
      aria-label="Quick links"
      className="fixed inset-x-0 bottom-0 z-30 rounded-t-[1.5rem] bg-white/95 px-2 pt-1.5 pb-[max(1rem,calc(0.25rem+env(safe-area-inset-bottom)))] shadow-[0_-8px_24px_rgb(14_30_30/0.1)] backdrop-blur-md md:hidden"
    >
      <ul className="flex items-end">
        <BarItem href="/journeys" label="Journeys" active={pathname.startsWith("/journeys")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={iconClass}>
            <circle cx="12" cy="12" r="9" />
            <path d="M15.5 8.5l-2 5-5 2 2-5z" />
          </svg>
        </BarItem>
        <BarItem href="/destinations" label="Destinations" active={pathname.startsWith("/destinations")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={iconClass}>
            <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z" />
            <circle cx="12" cy="10" r="2.4" />
          </svg>
        </BarItem>
        <li className="flex flex-1 justify-center">
          <Link
            href={PLAN_YOUR_TRIP_HREF}
            aria-current={pathname.startsWith(PLAN_YOUR_TRIP_HREF) ? "page" : undefined}
            className="flex w-full flex-col items-center gap-1 text-[0.6875rem] font-bold text-pine"
          >
            <span className="-mt-7 flex size-14 items-center justify-center rounded-full bg-yellow shadow-[0_6px_16px_rgb(255_197_51/0.5)] ring-4 ring-white">
              <RoadMark className="size-7! text-pine!" />
            </span>
            Plan trip
          </Link>
        </li>
        {talkHref ? (
          <li className="flex flex-1 justify-center">
            <a
              href={talkHref}
              onClick={addPage}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full flex-col items-center gap-1 text-[0.6875rem] font-semibold text-dusk"
            >
              <ChatIcon />
              Talk to us
              <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
            </a>
          </li>
        ) : (
          <BarItem href={PLAN_YOUR_TRIP_HREF} label="Talk to us" active={false}>
            <ChatIcon />
          </BarItem>
        )}
        <li className="flex flex-1 justify-center">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_MENU_EVENT))}
            className="flex w-full flex-col items-center gap-1 text-[0.6875rem] font-semibold text-dusk"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className={iconClass}>
              <path d="M4 7h16M4 12h16M4 17h10" />
            </svg>
            Menu
          </button>
        </li>
      </ul>
    </nav>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={iconClass}>
      <path d="M4.5 19.5l1.2-3.6A7.5 7.5 0 1119.5 12a7.5 7.5 0 01-11.1 6.6z" />
      <path d="M9 10.5c.3 1.8 1.9 3.6 4.2 4.2" />
    </svg>
  );
}

function BarItem({ href, label, active, children }: { href: string; label: string; active: boolean; children: ReactNode }) {
  return (
    <li className="flex flex-1 justify-center">
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex w-full flex-col items-center gap-1 text-[0.6875rem] font-semibold",
          active ? "text-pine" : "text-dusk",
        )}
      >
        {children}
        {label}
      </Link>
    </li>
  );
}
