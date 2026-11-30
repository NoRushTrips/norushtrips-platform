import Image from "next/image";
import { Container, cn } from "@norush/ui";
import { FillStatement } from "../home/FillStatement";
import { HeroTextCta } from "./Cta";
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
      {/* Phones (under 768px): one column in the order eyebrow, headline, postcard, statement, link;
          the words' wrapper steps aside (display: contents) so the postcard can sit among them.
          From 768px: the words beside the postcard, as before. */}
      <Container
        className={`flex flex-col md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:gap-14 lg:gap-24 ${under === "menu" ? "max-md:pb-16 md:items-start md:pt-4" : "md:items-center"}`}
      >
        {/* Under a section menu the words stay pinned beside the postcard until the next section. */}
        <div className={cn("max-md:contents", under === "menu" && "md:sticky md:top-[calc(var(--nav-bottom)+var(--subnav-h)+2rem)]")}>
          <SectionEyebrow>Our philosophy</SectionEyebrow>
          <h2 id="philosophy-title" className="mt-3.5 text-feature font-headline">
            Why fewer places?
          </h2>
          <FillStatement
            text={philosophy.statement}
            className="mt-8 max-w-[30em] text-[clamp(1.45rem,2.5vw,2.15rem)] leading-[1.3] font-semibold tracking-[-0.025em] text-pretty max-md:order-2"
          />
          {/* The same style as the hero's "Our signature journeys" (owner decision, 30 November 2026). */}
          <div className="mt-6 max-md:order-2">
            <HeroTextCta href="/about#different">How NoRush trips are different</HeroTextCta>
          </div>
        </div>
        {/* Under a section menu the bottom space is the postcard's margin, inside the grid, so the
            pinned words stay until the next section starts. On phones the postcard is smaller and
            sized to the screen's height, so by the time the eyebrow scrolls away under the
            navigation bar the statement below is already coming into view. */}
        <figure
          className={`relative mx-auto w-full max-w-[26rem] rotate-2 bg-white p-3.5 pb-16 shadow-[0_14px_36px_rgb(14_30_30/0.16)] max-md:order-1 max-md:mt-8 max-md:mb-1 max-md:max-w-[min(16.5rem,calc(70svh-15.5rem))] ${under === "menu" ? "md:mb-16 lg:mb-24" : ""}`}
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
