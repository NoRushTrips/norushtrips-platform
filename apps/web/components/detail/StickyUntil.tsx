"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Holds a sticky sidebar and ends it at a marker element further down the page, so the sidebar
 * pins only alongside the content above the marker. Without the marker (or before this runs) it
 * fills its column, so the sidebar pins for the whole page. Re-measured whenever the page's size
 * changes (resizing, opening itinerary days).
 */
export function StickyUntil({ markerId, children }: { markerId: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const update = () => {
      const marker = document.getElementById(markerId);
      if (!marker) {
        el.style.height = "";
        return;
      }
      const end = marker.getBoundingClientRect().top - el.getBoundingClientRect().top;
      el.style.height = `${Math.max(end, 0)}px`;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, [markerId]);

  return (
    <div ref={box} className="h-full">
      {children}
    </div>
  );
}
