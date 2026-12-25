// The shared look of destination and journey pages (owner decisions, 17 December 2026).
import type { ReactNode } from "react";
import type { JourneyImage } from "../journey/types";
import { TapedPostcard } from "../site/TapedPostcard";

/** A heading inside a section. */
export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="text-[1.25rem] leading-snug font-bold tracking-[-0.02em]">{children}</h3>;
}

/**
 * Every section title: heavy capitals, the second line in pale grey. Goes inside the section's h2.
 * The capitals are styling only, so screen readers get normal words.
 */
export function TwoToneTitle({ children, end }: { children: ReactNode; end: string }) {
  return (
    <span className="block text-[2.125rem] leading-[0.98] font-extrabold tracking-[-0.045em] uppercase md:text-[2.75rem]">
      {children} <span className="block text-[#b9c4c1]">{end}</span>
    </span>
  );
}

/**
 * Two columns. Left: the title, one line of text and a taped postcard, which stay in view on
 * laptops until the right column ends. Right: the content. Stacked on phones and tablets.
 */
export function SplitSection({
  id,
  title,
  titleEnd,
  lead,
  image,
  caption,
  children,
}: {
  id: string;
  title: string;
  titleEnd: string;
  lead?: string;
  image: JourneyImage;
  caption: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid scroll-mt-[calc(var(--nav-bottom)+var(--subnav-h)+1.5rem)] gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16"
    >
      <div className="lg:sticky lg:top-[calc(var(--nav-bottom)+var(--subnav-h)+2rem)] lg:self-start">
        <h2 id={`${id}-title`}>
          <TwoToneTitle end={titleEnd}>{title}</TwoToneTitle>
        </h2>
        {lead && <p className="mt-4 text-[1.125rem] leading-[1.5] tracking-[-0.01em]">{lead}</p>}
        <TapedPostcard
          image={image}
          caption={caption}
          shape="square"
          sizes="20rem"
          className="mx-auto mt-11 max-w-[20rem] lg:ml-9"
        />
      </div>
      <div className="flex flex-col gap-10">{children}</div>
    </section>
  );
}
