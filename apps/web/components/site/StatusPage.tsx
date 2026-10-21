import Link from "next/link";
import { Container, Eyebrow, Heading, Section, Text, textLinkClasses } from "@norush/ui";
import { PrimaryCta } from "./Cta";

const PLACES_TO_START = [
  { label: "Journeys", href: "/journeys" },
  { label: "Destinations", href: "/destinations" },
  { label: "About NoRush", href: "/about" },
];

/** Calm full-width message for not-found and error pages, with ways back into the site. */
export function StatusPage({
  eyebrow,
  title,
  text,
  action,
}: {
  eyebrow: string;
  title: string;
  text: string;
  /** Replaces the default Plan Your Trip action, e.g. a "Try again" button. */
  action?: React.ReactNode;
}) {
  return (
    <Section>
      <Container className="flex min-h-[50vh] flex-col justify-center gap-6">
        <Eyebrow rule>{eyebrow}</Eyebrow>
        <Heading size="h1" as="h1" className="max-w-2xl">
          {title}
        </Heading>
        <Text size="body-lg" muted className="max-w-xl">
          {text}
        </Text>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          {action ?? <PrimaryCta />}
          <nav aria-label="Places to start" className="flex flex-wrap gap-x-6 gap-y-2">
            {PLACES_TO_START.map((p) => (
              <Link key={p.href} href={p.href} className={textLinkClasses()}>
                {p.label}
              </Link>
            ))}
          </nav>
        </div>
      </Container>
    </Section>
  );
}
