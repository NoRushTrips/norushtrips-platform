import type { ReactNode } from "react";
import { Container, Eyebrow, Heading, Section, Text } from "@norush/ui";

export type ClosingCtaProps = {
  eyebrow?: string;
  title: string;
  text: string;
  action: ReactNode;
};

/** The closing call-to-action band at the end of a page. */
export function ClosingCta({ eyebrow, title, text, action }: ClosingCtaProps) {
  return (
    <Section tone="white" className="border-t border-cloud">
      <Container className="flex flex-col items-center gap-6 text-center">
        {eyebrow && (
          <Eyebrow className="text-dusk">
            <span aria-hidden="true" className="size-2 rounded-full bg-terracotta" />
            {eyebrow}
          </Eyebrow>
        )}
        <Heading size="h1" as="h2">
          {title}
        </Heading>
        <Text size="body-lg" muted className="max-w-xl">
          {text}
        </Text>
        {action}
      </Container>
    </Section>
  );
}
