import Image from "next/image";
import Link from "next/link";
import { Container, cn } from "@norush/ui";
import { FillStatement } from "../home/FillStatement";
import { philosophy, statementImage } from "../home/home-content";
import { SectionEyebrow } from "./SectionEyebrow";

/**
 * Our philosophy, "Why fewer places?" (docs/05 §7): a statement that fills in as you read, beside
 * a taped postcard. On the home page under the hero, and on About as #philosophy (the blueprint's
 * Philosophy link; owner decision, 30 November 2026). The link leads to About #different.
 */
export function PhilosophySection({
  id,
  className,
  under = "hero",
}: {
  id?: string;
  className?: string;
  /** "hero": generous space, the words centred on the postcard (home). "menu": straight under a
   * section menu, so the words start at the top with less space above (About). */
  under?: "hero" | "menu";
}) {
  return (
    <section id={id} aria-labelledby="philosophy-title" className={cn(
        "scroll-mt-[calc(var(--nav-bottom)+var(--subnav-h))] bg-white",
        under === "menu" ? "pt-12 lg:pt-16" : "py-16 md:py-18 lg:py-22",
        className,
      )}>
      <Container
        className={`grid gap-14 md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-24 ${under === "menu" ? "items-start md:pt-4" : "items-center"}`}
      >
        {/* Under a section menu the words stay pinned beside the postcard until the next section. */}
        <div className={under === "menu" ? "md:sticky md:top-[calc(var(--nav-bottom)+var(--subnav-h)+2rem)]" : undefined}>
          <SectionEyebrow>Our philosophy</SectionEyebrow>
          <h2 id="philosophy-title" className="mt-3.5 text-feature font-headline">
            Why fewer places?
          </h2>
          <FillStatement
            text={philosophy.statement}
            className="mt-8 max-w-[30em] text-[clamp(1.45rem,2.5vw,2.15rem)] leading-[1.3] font-semibold tracking-[-0.025em] text-pretty"
          />
          <Link
            href="/about#different"
            className="mt-6 inline-flex min-h-11 items-center gap-1.5 font-semibold transition-colors hover:text-mustard"
          >
            How NoRush trips are different
            <svg viewBox="0 0 8 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-3 w-2">
              <path d="M1.5 1.5l5 5-5 5" />
            </svg>
          </Link>
        </div>
        {/* Under a section menu the bottom space is the postcard's margin, inside the grid, so the
            pinned words stay until the next section starts. */}
        <figure
          className={`relative mx-auto w-full max-w-[26rem] rotate-2 bg-white p-3.5 pb-16 shadow-[0_14px_36px_rgb(14_30_30/0.16)] ${under === "menu" ? "mb-16 lg:mb-24" : ""}`}
        >
          <span aria-hidden="true" className="absolute -top-4 left-1/2 z-10 h-[2.125rem] w-[7.5rem] -translate-x-1/2 -rotate-4 bg-[rgb(232_224_204/0.85)]" />
          <div className="relative aspect-[4/5] overflow-hidden">
            <Image src={statementImage.src} alt={statementImage.alt} fill sizes="(min-width: 768px) 26rem, 100vw" className="object-cover" />
          </div>
          <figcaption className="absolute bottom-4 left-5 font-hand text-[1.875rem] leading-none text-pine">
            {philosophy.caption}
          </figcaption>
        </figure>
      </Container>
    </section>
  );
}
