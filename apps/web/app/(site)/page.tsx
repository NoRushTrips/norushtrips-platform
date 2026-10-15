// Placeholder homepage. The homepage is built in Phase 5.
import { Container, Eyebrow, Heading, Section, Text } from "@norush/ui";
import { PrimaryCta, SecondaryCta } from "@/components/site/Cta";

export default function HomePage() {
  return (
    <Section>
      <Container className="flex flex-col gap-6">
        <Eyebrow rule>Phase 5</Eyebrow>
        <Heading size="display">Time well travelled.</Heading>
        <Text size="body-lg" muted className="max-w-prose">
          Thoughtfully paced journeys that give you more time to experience a place — and less
          reason to rush through it.
        </Text>
        <div className="flex flex-wrap items-center gap-4">
          <PrimaryCta />
          <SecondaryCta href="/journeys">Explore Journeys</SecondaryCta>
        </div>
      </Container>
    </Section>
  );
}
