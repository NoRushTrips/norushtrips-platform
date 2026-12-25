"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@norush/ui";

/**
 * Holds the trip bar at the foot of the screen (18 December 2026; on the journey page since
 * 23 December 2026). It slides in at `startId`, or once most of the hero has scrolled away, and stays while the
 * reader scrolls until the closing section, which has its own Plan this trip. On phones it sits just above the phone bottom bar
 * (`--tab-bar-h`). While it is out of view it cannot be focused.
 */
export function RevealBar({
  children,
  startId,
}: {
  children: ReactNode;
  /**
   * Slide in once this element's top reaches the middle of the screen (the journey page: the
   * point where the trip card beside the Overview stops). Without it, once the hero is gone.
   */
  startId?: string;
}) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // The closing section has its own Plan this trip, so the bar steps aside there.
    const closing = document.getElementById("closing-title")?.closest("section");
    const start = startId ? document.getElementById(startId) : null;
    const onScroll = () => {
      const pastHero = start
        ? start.getBoundingClientRect().top < window.innerHeight * 0.5
        : window.scrollY > window.innerHeight * 0.6;
      const beforeClosing = !closing || closing.getBoundingClientRect().top > window.innerHeight;
      setShown(pastHero && beforeClosing);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [startId]);

  return (
    <div
      inert={!shown}
      className={cn(
        "fixed inset-x-0 bottom-0 z-20 border-t border-cloud bg-white/95 pb-[env(safe-area-inset-bottom)] max-md:bottom-(--tab-bar-h,0px) max-md:pb-0 shadow-[0_-10px_30px_-12px_rgb(14_30_30/0.22)] backdrop-blur-md transition-transform duration-300 motion-reduce:transition-none",
        !shown && "translate-y-[calc(100%+var(--tab-bar-h,0px))]",
      )}
    >
      {children}
    </div>
  );
}
