// TEMPORARY internal page (Phase 2): demonstrates every design-system primitive.
// Not linked from the site and not indexed. Remove once the public pages exist.
import type { Metadata } from "next";
import {
  AspectFrame,
  Button,
  Container,
  Divider,
  Eyebrow,
  Heading,
  PlanTripButton,
  Section,
  Text,
  TextLink,
} from "@norush/ui";
import { JourneyCard } from "@/components/journey/JourneyCard";
import { getFeaturedJourneyCards } from "@/lib/journeys";

export const metadata: Metadata = {
  title: "Style preview",
  robots: { index: false, follow: false },
};

const colours = [
  { name: "Mist", hex: "#EEF2F1", role: "Page background", swatch: "bg-mist" },
  { name: "White", hex: "#FFFFFF", role: "Cards, panels, fields", swatch: "bg-white" },
  { name: "Cloud", hex: "#D8DEE3", role: "Borders, tints", swatch: "bg-cloud" },
  { name: "Dusk", hex: "#4E5664", role: "Secondary text", swatch: "bg-dusk" },
  { name: "Ink", hex: "#1D2430", role: "Text, primary button", swatch: "bg-ink" },
  { name: "Terracotta", hex: "#C8664A", role: "Decorative accent", swatch: "bg-terracotta" },
  {
    name: "Terracotta Deep",
    hex: "#A9503A",
    role: "Accent button, text",
    swatch: "bg-terracotta-deep",
  },
];

const typeScale = [
  {
    label: "Display · 84 / Light",
    el: (
      <Heading size="display" as="p">
        Time well travelled.
      </Heading>
    ),
  },
  {
    label: "H1 · 56 / Light",
    el: (
      <Heading size="h1" as="p">
        More time where it matters.
      </Heading>
    ),
  },
  {
    label: "H2 · 40 / Regular",
    el: (
      <Heading size="h2" as="p">
        Fewer stops. More of each place.
      </Heading>
    ),
  },
  {
    label: "H3 · 26 / Regular",
    el: (
      <Heading size="h3" as="p">
        Some places deserve another night.
      </Heading>
    ),
  },
  {
    label: "Body L · 19",
    el: (
      <Text size="body-lg">
        Thoughtfully paced journeys that give you more time to experience a place.
      </Text>
    ),
  },
  { label: "Body · 16", el: <Text>Not every hour needs an itinerary.</Text> },
  { label: "Small · 13", el: <Text size="small">Travel with room to breathe.</Text> },
  { label: "Meta · 13 / Dusk", el: <Text size="meta">[Destination] · [n] nights · [Season]</Text> },
  { label: "Eyebrow · 13 caps", el: <Eyebrow rule>Take your time</Eyebrow> },
];

const spacing = [8, 16, 24, 32, 48, 64, 96];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <Eyebrow as="h2">{title}</Eyebrow>
      {children}
    </div>
  );
}

export default async function StylePreviewPage() {
  const mockJourneys = await getFeaturedJourneyCards();
  return (
    <main>
      <Section>
        <Container className="flex flex-col gap-16">
          <div className="flex flex-col gap-4">
            <Eyebrow rule>Internal · Phase 2</Eyebrow>
            <Heading size="h1">Design system preview</Heading>
            <Text muted className="max-w-prose">
              Every token and primitive from packages/ui, on one page. Temporary — not part of the
              public site.
            </Text>
          </div>

          <Block title="Colour">
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
              {colours.map((c) => (
                <li
                  key={c.name}
                  className="overflow-hidden rounded-card border border-cloud bg-white"
                >
                  <div className={`h-20 border-b border-cloud ${c.swatch}`} />
                  <div className="flex flex-col gap-0.5 p-3">
                    <span className="text-body font-medium">{c.name}</span>
                    <Text size="meta" as="span">
                      {c.hex}
                    </Text>
                    <Text size="meta" as="span">
                      {c.role}
                    </Text>
                  </div>
                </li>
              ))}
            </ul>
          </Block>

          <Block title="Type scale · Outfit">
            <div className="flex flex-col rounded-card border border-cloud bg-white px-6">
              {typeScale.map((t) => (
                <div
                  key={t.label}
                  className="flex flex-col gap-2 border-b border-mist py-5 last:border-b-0 md:flex-row md:items-baseline md:gap-8"
                >
                  <Text size="meta" as="span" className="w-48 shrink-0">
                    {t.label}
                  </Text>
                  <div className="min-w-0 break-words">{t.el}</div>
                </div>
              ))}
            </div>
          </Block>

          <Block title="Buttons & links">
            <div className="flex flex-wrap items-center gap-4 rounded-card border border-cloud bg-white p-6">
              <PlanTripButton href="#" />
              <Button>Explore journeys</Button>
              <Button variant="accent">Request a quote</Button>
              <Button variant="secondary">View itinerary</Button>
              <Button disabled>Unavailable</Button>
              <TextLink href="#">How it works</TextLink>
            </div>
            <Text size="meta">
              The pause button is reserved for Plan Your Trip. Press Tab to see focus states.
            </Text>
          </Block>

          <Block title="Spacing · 8 px rhythm">
            <div className="flex flex-wrap items-end gap-4 rounded-card border border-cloud bg-white p-6">
              {spacing.map((px) => (
                <div key={px} className="flex flex-col items-center gap-2">
                  <div className="rounded-sm bg-cloud" style={{ width: px, height: px }} />
                  <Text size="meta" as="span">
                    {px}
                  </Text>
                </div>
              ))}
            </div>
          </Block>

          <Block title="Corners & image ratios">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {(["landscape", "classic", "square", "portrait"] as const).map((ratio) => (
                <div key={ratio} className="flex flex-col gap-2">
                  <AspectFrame ratio={ratio} />
                  <Text size="meta" as="span">
                    {ratio}
                  </Text>
                </div>
              ))}
            </div>
            <Text size="meta">
              Buttons 14 · inputs 12 · cards and images 18 · tags and the pause button are pills.
            </Text>
          </Block>

          <Block title="Divider">
            <Divider />
          </Block>

          <Block title="Journey card · Phase 4 (mock data)">
            <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {mockJourneys.map((journey) => (
                <li key={journey.slug} className="flex">
                  <JourneyCard journey={journey} className="w-full" />
                </li>
              ))}
            </ul>
          </Block>
        </Container>
      </Section>

      <Section tone="ink">
        <Container className="flex flex-col gap-4">
          <Eyebrow rule className="text-white">
            Dark section
          </Eyebrow>
          <Heading size="h2" className="text-white">
            Time well travelled.
          </Heading>
          <Text className="max-w-prose text-cloud">
            Ink sections for footers and feature bands.
          </Text>
        </Container>
      </Section>
    </main>
  );
}
