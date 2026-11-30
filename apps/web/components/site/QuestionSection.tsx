import { Container, Eyebrow, Heading, Section, Text } from "@norush/ui";
import { QuestionList, type QuestionItem } from "./QuestionList";

/**
 * A section built around a list of questions: the heading (with an optional eyebrow and intro)
 * stays pinned on the left while the expandable items run down the right. Used by The NoRush Way
 * on Home and About.
 */
export function QuestionSection({
  eyebrow,
  title,
  intro,
  items,
  name,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  items: QuestionItem[];
  /** Unique per page; ties the answers together so only one is open. */
  name: string;
}) {
  return (
    <Section tone="white">
      <Container className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          {/* H1 size for weight on the page; still an h2 in the outline. */}
          <Heading size="h1" as="h2">
            {title}
          </Heading>
          {intro && (
            <Text size="body-lg" muted className="max-w-md">
              {intro}
            </Text>
          )}
        </div>
        <QuestionList items={items} name={name} openFirst size="large" />
      </Container>
    </Section>
  );
}
