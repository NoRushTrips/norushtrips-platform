import type { ReactNode } from "react";
import { Container, Eyebrow, Heading, Section, Text } from "@norush/ui";

export type PageIntroProps = {
  eyebrow: string;
  title: string;
  intro: string;
  /** Content shown below the intro in the same section, e.g. a card grid. */
  children?: ReactNode;
};

/** Text-only page opening for listing and editorial pages (no hero image). */
export function PageIntro({ eyebrow, title, intro, children }: PageIntroProps) {
  return (
    <Section className="md:pt-20">
      <Container className="flex flex-col gap-14">
        <div className="flex flex-col gap-6">
          <Eyebrow className="text-dusk">
            <span aria-hidden="true" className="size-2 rounded-full bg-terracotta" />
            {eyebrow}
          </Eyebrow>
          <Heading size="display" as="h1" className="max-w-4xl">
            {title}
          </Heading>
          <Text size="body-lg" muted className="max-w-2xl">
            {intro}
          </Text>
        </div>
        {children}
      </Container>
    </Section>
  );
}
