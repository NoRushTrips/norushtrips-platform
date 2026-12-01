"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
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
 * and Menu. It slides away while the reader scrolls down and comes back when they scroll up, and
 * keeps clear of the phone's home indicator. Pages get matching space at the bottom (SiteShell).
 */
export function MobileTabBar({ whatsapp }: { whatsapp?: string | null }) {
  const pathname = usePathname();
  // The page the bar was scrolled away on; a new page starts with the bar shown.
  const [hiddenOn, setHiddenOn] = useState<string | null>(null);
  const hidden = hiddenOn === pathname;

  // Hide on the way down, show on the way up (and always near the top of the page).
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setHiddenOn(y > last && y > 120 ? pathname : null);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const talkHref = whatsAppLink(GREETING, whatsapp);
  // The page address is only known in the browser: add it to the first message on tap.
  const addPage = (event: MouseEvent<HTMLAnchorElement>) => {
    const withPage = whatsAppLink(`${GREETING} ${window.location.href}`, whatsapp);
    if (withPage) event.currentTarget.href = withPage;
  };

  return (
    <nav
      aria-label="Quick links"
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 rounded-t-[1.5rem] bg-white/95 px-2 pt-2.5 pb-[max(1.25rem,calc(0.5rem+env(safe-area-inset-bottom)))] shadow-[0_-8px_24px_rgb(14_30_30/0.1)] backdrop-blur-md transition-transform duration-300 motion-reduce:transition-none md:hidden",
        hidden && "translate-y-full",
      )}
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
            className="flex w-full flex-col items-center gap-1.5 pt-1 text-[0.6875rem] font-bold text-pine"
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
              className="flex w-full flex-col items-center gap-1.5 pt-1 text-[0.6875rem] font-semibold text-dusk"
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
            className="flex w-full flex-col items-center gap-1.5 pt-1 text-[0.6875rem] font-semibold text-dusk"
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
          "flex w-full flex-col items-center gap-1.5 pt-1 text-[0.6875rem] font-semibold",
          active ? "text-pine" : "text-dusk",
        )}
      >
        {children}
        {label}
      </Link>
    </li>
  );
}
