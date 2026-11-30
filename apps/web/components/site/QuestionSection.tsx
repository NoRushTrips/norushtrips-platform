import type { ReactNode } from "react";
import { Container } from "@norush/ui";
import { QuestionList, type QuestionItem } from "./QuestionList";
import { SectionEyebrow } from "./SectionEyebrow";

/**
 * A section built around a list of questions: the heading (with an optional eyebrow, intro and
 * footnote) stays pinned on the left while the expandable items run down the right. A hairline
 * above, as between all inner-page sections (docs/05 §5).
 */
export function QuestionSection({
  eyebrow,
  title,
  intro,
  aside,
  items,
  name,
  id,
  belowSectionMenu = false,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  /** Shown under the heading, e.g. a link to a related page. */
  aside?: ReactNode;
  items: QuestionItem[];
  /** Unique per page; ties the answers together so only one is open. */
  name: string;
  /** Anchor for a section menu. */
  id?: string;
  /** On a page with a pinned section menu: the heading pins below it. */
  belowSectionMenu?: boolean;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${name}-title`}
      className="scroll-mt-[calc(var(--nav-bottom)+var(--subnav-h))] border-t border-cloud bg-white pt-14 lg:pt-20"
    >
      {/* The bottom space is a margin on the right column, inside the grid, so the pinned left side stays until the next section starts (padding would not count). */}
      <Container className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div
          className={`flex flex-col gap-3.5 lg:sticky lg:self-start ${belowSectionMenu ? "lg:top-[calc(var(--nav-bottom)+var(--subnav-h)+2rem)]" : "lg:top-28"}`}
        >
          {eyebrow && (
            <SectionEyebrow>{eyebrow}</SectionEyebrow>
          )}
          <h2 id={`${name}-title`} className="max-w-[16ch] text-h2 font-title text-balance">
            {title}
          </h2>
          {intro && <p className="max-w-[30em] text-body-lg text-ink">{intro}</p>}
          {aside}
        </div>
        <div className="mb-14 lg:mb-20">
          <QuestionList items={items} name={name} openFirst size="large" />
        </div>
      </Container>
    </section>
  );
}
