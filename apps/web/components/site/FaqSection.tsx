import { Container, Section, SectionHeading } from "@norush/ui";
import { QuestionList } from "./QuestionList";
import type { Faq } from "../journey/types";

/**
 * Visible questions and answers. FAQPage structured data must match content shown on the page,
 * so pages render this whenever they emit FAQ JSON-LD (ADR-011).
 */
export function FaqSection({ faqs, title = "Questions" }: { faqs: Faq[]; title?: string }) {
  if (faqs.length === 0) return null;
  return (
    <Section tone="white">
      <Container className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <SectionHeading title={title} />
        <QuestionList items={faqs} name="faq" />
      </Container>
    </Section>
  );
}
