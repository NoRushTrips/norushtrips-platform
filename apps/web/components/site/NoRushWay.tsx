import { Container, Section, SectionHeading } from "@norush/ui";
import { NumberedPoints } from "./NumberedPoints";

/** The NoRush Way (brand system §03). */
export const noRushPrinciples = [
  {
    title: "Thoughtfully paced",
    text: "Enough time in each place, not just enough time to get there.",
  },
  {
    title: "Experience before movement",
    text: "Less unnecessary transit; more room for meaningful experiences and moments.",
  },
  {
    title: "Recommended, not overwhelming",
    text: "We suggest how we believe a destination is best experienced rather than presenting endless options.",
  },
  {
    title: "Flexible where it matters",
    text: "Start with our recommended journey, then shape it around your interests, family, pace or priorities.",
  },
];

export function NoRushWaySection({ title = "How we plan a journey" }: { title?: string }) {
  return (
    <Section tone="white">
      <Container className="flex flex-col gap-12">
        <SectionHeading eyebrow="The NoRush Way" title={title} />
        <NumberedPoints points={noRushPrinciples} />
      </Container>
    </Section>
  );
}
