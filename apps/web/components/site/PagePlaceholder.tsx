import { Container, Eyebrow, Heading, Section, Text } from "@norush/ui";

/** Temporary content for routes whose pages are built in later phases. */
export function PagePlaceholder({ title, phase }: { title: string; phase: string }) {
  return (
    <Section>
      <Container className="flex flex-col gap-4">
        <Eyebrow rule>{phase}</Eyebrow>
        <Heading size="h1">{title}</Heading>
        <Text muted>This page is a placeholder for the site shell.</Text>
      </Container>
    </Section>
  );
}
