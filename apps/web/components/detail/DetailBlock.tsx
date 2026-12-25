import type { ReactNode } from "react";
import { Eyebrow } from "@norush/ui";

/**
 * Type scale inside detail-page sections (owner decision, 26 October 2026). Sections sit in a
 * two-thirds column or a band, so they use a tighter scale than full-width page sections: title
 * 28 px (24 px on phones), subtitle 20 px, body 17 px with 1.55 line spacing and about 62 characters to a line.
 */
export const sectionText = {
  // V1 section heading (docs/05 §4): quieter than the hero title above it.
  title: "text-[1.5rem] leading-[1.2] font-title tracking-[-0.035em] md:text-[1.75rem]",
  subtitle: "text-[1.25rem] leading-snug",
  body: "text-body leading-[1.6]",
  measure: "max-w-[62ch]",
} as const;

/**
 * One section of a detail page (journeys, destinations), as its own card with a faint border and
 * soft shadow (or flat on a band). Anchored for its tab and kept clear of the pinned navigation
 * and tab bars when a tab scrolls to it.
 */
export function DetailBlock({
  id,
  title,
  eyebrow,
  intro,
  children,
}: {
  id: string;
  title: ReactNode;
  eyebrow?: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="surface-card mt-6 flex scroll-mt-[calc(var(--nav-bottom)+var(--subnav-h)+1.5rem)] flex-col gap-5 px-6 py-7 md:px-9 md:py-8 [nav+&]:mt-8"
    >
      {/* A title that brings its own, larger type style needs more room under it. */}
      <div className={`flex flex-col ${typeof title === "string" ? "gap-2" : "gap-4"}`}>
        {eyebrow && <Eyebrow className="text-[0.875rem]">{eyebrow}</Eyebrow>}
        <h2 id={`${id}-title`} className={sectionText.title}>
          {title}
        </h2>
        {intro && <p className={`${sectionText.body} ${sectionText.measure} text-ink`}>{intro}</p>}
      </div>
      {children}
    </section>
  );
}
