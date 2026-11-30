import Image from "next/image";
import type { ReactNode } from "react";
import { Container } from "@norush/ui";
import type { JourneyImage } from "../journey/types";
import { Breadcrumb, type Crumb } from "./Breadcrumb";
import { SectionEyebrow } from "./SectionEyebrow";

export type PageIntroProps = {
  /** Breadcrumb trail after Home; the last item is this page. */
  crumbs: Crumb[];
  title: string;
  intro: string;
  /** A wide photograph under the lead. */
  image?: JourneyImage;
  /** Shown under the lead, e.g. the page's actions. */
  actions?: ReactNode;
  /** Content shown below the intro in the same section, e.g. a card grid. */
  children?: ReactNode;
  /** Less space below, when a section menu or a card grid follows straight after. */
  tight?: boolean;
};

/**
 * The opening of an inner page (docs/05 §4, §6): breadcrumb, page title and lead, on white. No
 * eyebrow above the title.
 */
export function PageIntro({ crumbs, title, intro, image, actions, children, tight = false }: PageIntroProps) {
  return (
    <section aria-labelledby="page-title" className="bg-white">
      <Container
        className={`flex flex-col gap-12 pt-5 lg:gap-16 lg:pt-7 ${tight ? "pb-8 lg:pb-10" : "pb-16 lg:pb-24"}`}
      >
        <div>
          <Breadcrumb items={crumbs} />
          <h1 id="page-title" className="mt-3 max-w-[18ch] text-h1 font-headline text-balance">
            {title}
          </h1>
          {/* Wide enough that a two-sentence lead runs to two lines on a large screen. */}
          <p className="mt-5 max-w-[48em] text-body-lg text-ink">{intro}</p>
          {actions && <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">{actions}</div>}
          {image && (
            <figure className="relative mt-10 aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-mist md:aspect-auto md:h-[clamp(320px,calc(100svh-420px),540px)]">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority
                sizes="100vw"
                unoptimized={image.src.endsWith(".svg")}
                className="object-cover"
              />
            </figure>
          )}
        </div>
        {children}
      </Container>
    </section>
  );
}

/**
 * A content section on an inner page: a hairline above, tight spacing, and an optional eyebrow,
 * section heading and lead (docs/05 §4–5).
 */
export function PageSection({
  id,
  eyebrow,
  title,
  intro,
  tone = "white",
  children,
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  intro?: string;
  tone?: "white" | "tint";
  children: ReactNode;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={`scroll-mt-20 py-14 lg:py-20 ${tone === "tint" ? "bg-yellow-tint" : "border-t border-cloud bg-white"}`}
    >
      <Container className="flex flex-col gap-10">
        {(eyebrow || title || intro) && (
          <div className="flex flex-col gap-3.5">
            {eyebrow && (
              <SectionEyebrow>{eyebrow}</SectionEyebrow>
            )}
            {title && (
              <h2 id={headingId} className="max-w-[22ch] text-h2 font-title text-balance">
                {title}
              </h2>
            )}
            {intro && <p className="max-w-[40em] text-body-lg text-ink">{intro}</p>}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}
