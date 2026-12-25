import Image from "next/image";
import type { ReactNode } from "react";
import { Container } from "@norush/ui";
import type { HeroVideo as HeroVideoData, JourneyImage } from "../journey/types";
import { Breadcrumb, type Crumb } from "../site/Breadcrumb";
import { HeroVideo } from "../site/HeroVideo";

export type HeroFact = { label: string; value: string };

/**
 * The hero of a journey or destination page (docs/05 §6; owner decision, 17 December 2026): the
 * photograph or video fills the screen from the top edge, under the translucent navigation bar,
 * with the title, the page's lead and actions and the fact row over its foot, like the end of the
 * home hero. The breadcrumb follows below the photograph.
 */
export function PhotoHero({
  titleId,
  title,
  image,
  video,
  facts,
  crumbs,
  children,
}: {
  titleId: string;
  title: string;
  image: JourneyImage;
  video?: HeroVideoData;
  facts: HeroFact[];
  /** Breadcrumb trail after Home; the last item is this page. */
  crumbs: Crumb[];
  /** Lead and actions, between the title and the facts. */
  children?: ReactNode;
}) {
  return (
    <>
      {/* Pulled up by the navigation bar's height, so the photograph starts at the top edge. */}
      <section
        aria-labelledby={titleId}
        data-tone="dark"
        className="relative isolate -mt-(--nav-bottom) flex min-h-svh items-end overflow-hidden bg-pine text-white"
      >
        <Image
          src={image.src}
          alt={image.alt}
          fill
          priority
          sizes="100vw"
          unoptimized={image.src.endsWith(".svg")}
          className="object-cover"
        />
        {video && <HeroVideo video={video} />}
        {/* Keeps the words readable on any photograph; deeper on phones, where they cover more. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(6_18_18/0.88),rgb(6_18_18/0.5)_45%,rgb(6_18_18/0.1)_78%)] max-sm:bg-[linear-gradient(to_top,rgb(6_18_18/0.92),rgb(6_18_18/0.7)_45%,rgb(6_18_18/0.1)_80%)]"
        />
        {/* Clear of the navigation bar and pause control above, and the phone bottom bar below. */}
        <Container className="relative pt-36 pb-[6.5rem] md:pb-10">
          <h1 id={titleId} className="max-w-[18ch] text-h1 font-headline">
            {title}
          </h1>
          {children}
          {facts.length > 0 && (
            <dl
              className={`mt-7 grid grid-cols-2 border-t border-white/30 ${facts.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"}`}
            >
              {facts.map((f, i) => (
                <div
                  key={f.label}
                  className={`grid content-start gap-0.5 border-white/30 py-3 pr-4 ${i % 2 === 1 ? "border-l pl-4" : ""} ${i > 1 ? "border-t md:border-t-0" : ""} md:border-l md:pl-4 md:first:border-l-0 md:first:pl-0`}
                >
                  <dt className="text-small text-white/85">{f.label}</dt>
                  <dd className="text-body font-bold tracking-[-0.02em]">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </Container>
      </section>
      <div className="bg-white">
        <Container className="pt-4">
          <Breadcrumb items={crumbs} />
        </Container>
      </div>
    </>
  );
}
