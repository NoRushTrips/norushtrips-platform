import { Container, Section, SectionHeading, Text } from "@norush/ui";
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
        <div className="flex flex-col">
          {faqs.map((faq) => (
            <details key={faq.question} className="group border-t border-cloud py-5 last:border-b">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-body-lg font-medium [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span
                  aria-hidden="true"
                  className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border border-ink text-small transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <Text muted className="mt-3 max-w-2xl">
                {faq.answer}
              </Text>
            </details>
          ))}
        </div>
      </Container>
    </Section>
  );
}
