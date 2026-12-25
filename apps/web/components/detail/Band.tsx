import type { ReactNode } from "react";
import { cn } from "@norush/ui";

export type BandTone = "mist" | "white";

/**
 * A full-width colour band behind one detail section, so sections alternate Mist and white as on
 * the homepage (owner decision, 26 October 2026). The background reaches the edges of the screen
 * from inside the page's columns (a wide shadow, clipped to the band's height). Sections on a band
 * lose their card outline, as on the homepage. Without a tone (the section is not shown), it
 * renders its child alone.
 */
export function Band({ tone, children }: { tone?: BandTone; children: ReactNode }) {
  if (!tone) return children;
  return (
    <div
      className={cn(
        // The section sits directly on the band: its card outline, shadow and inner padding are
        // dropped (a dark card such as "Why this journey" keeps its look).
        // V1 (docs/05 §5): tight spacing, and a hairline between sections (not under the section
        // tabs, which have their own).
        "border-t border-cloud py-9 md:py-14 [nav+&]:border-t-0 [nav+&]:pt-7 lg:[nav+&]:pt-9 [&>*]:mt-0!",
        "[&>.surface-card]:rounded-none! [&>.surface-card]:border-0! [&>.surface-card]:bg-transparent! [&>.surface-card]:p-0! [&>.surface-card]:shadow-none!",
        tone === "mist" &&
          "bg-mist shadow-[0_0_0_100vmax_var(--color-mist)] [clip-path:inset(0_-100vmax)]",
      )}
    >
      {children}
    </div>
  );
}

/** Mist, white, Mist… for the sections shown, in page order. */
export function bandTones(sectionIds: string[]): Record<string, BandTone> {
  return Object.fromEntries(sectionIds.map((id, i) => [id, i % 2 === 0 ? "mist" : "white"]));
}
