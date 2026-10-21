import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container, Eyebrow, Heading, PauseIcon, Section, Text } from "@norush/ui";
import type { JourneyImage } from "../journey/types";

export type Crumb = { label: string; href?: string };

export type PageHeroProps = {
  /** Trail ending with the current page (rendered without a link). */
  breadcrumbs?: Crumb[];
  eyebrow: string;
  title: string;
  intro: string;
  actions: ReactNode;
  image: JourneyImage;
  /** Optional pause badge on the image, e.g. "10 Days · Easygoing". */
  badge?: string;
};

/** The C4 page opening shared by the homepage, journeys and destinations. */
export function PageHero({
  breadcrumbs,
  eyebrow,
  title,
  intro,
  actions,
  image,
  badge,
}: PageHeroProps) {
  return (
    <Section className="pt-8 md:pt-14">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-6">
          {breadcrumbs && (
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 text-small text-dusk">
                {breadcrumbs.map((crumb, i) => (
                  <li key={crumb.label} className="flex items-center gap-2">
                    {i > 0 && <span aria-hidden="true">/</span>}
                    {crumb.href ? (
                      <Link href={crumb.href} className="hover:text-ink">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span aria-current="page">{crumb.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <Eyebrow className="text-dusk">
            <span aria-hidden="true" className="size-2 rounded-full bg-terracotta" />
            {eyebrow}
          </Eyebrow>
          <Heading size="display" as="h1">
            {title}
          </Heading>
          <Text size="body-lg" muted className="max-w-lg">
            {intro}
          </Text>
          <div className="mt-2 flex flex-wrap items-center gap-4">{actions}</div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-cloud lg:aspect-[5/4]">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            // The hero image is the page's largest paint: load it first (Next.js 16 replaces
            // the deprecated `priority` with these).
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 50vw, 100vw"
            unoptimized={image.src.endsWith(".svg")}
            className="object-cover"
          />
          {badge && (
            <span className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-ink py-2 pr-3.5 pl-3 text-small font-medium tracking-[0.12em] text-white uppercase">
              <PauseIcon className="h-2.5 w-2 text-terracotta" />
              {badge}
            </span>
          )}
        </div>
      </Container>
    </Section>
  );
}
