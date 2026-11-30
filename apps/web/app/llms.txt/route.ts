// llms.txt (Phase 9A): a plain-text summary of NoRush for AI tools (llmstxt.org convention).
import type { BusinessProfileRecord } from "@norush/database";
import { getBusiness } from "@/lib/business";
import { getDestinationCards, getDestinationSlugs } from "@/lib/destinations";
import { getJourneyCards, getJourneySlugs } from "@/lib/journeys";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export async function GET() {
  const [business, journeys, journeyPages, destinations, destinationPages] = await Promise.all([
    getBusiness(),
    getJourneyCards(),
    getJourneySlugs(),
    getDestinationCards(),
    getDestinationSlugs(),
  ]);
  // Only link to pages that exist.
  const withPage = new Set([...journeyPages, ...destinationPages]);

  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_TAGLINE} ${SITE_DESCRIPTION}`,
    "",
    business.aboutSummary ??
      "NoRush recommends thoughtfully paced journeys: fewer stops, longer stays and more time to experience each place. Journeys can be shaped around how each traveller likes to travel.",
    "",
    "## Journeys",
    "",
    ...journeys
      .filter((j) => withPage.has(j.slug))
      .map(
        (j) =>
          `- [${j.title}](${absoluteUrl(`/journeys/${j.slug}`)}): ${j.duration} days, ${j.paceLabel.toLowerCase()} pace, best ${j.bestSeason}. ${j.shortDescription}`,
      ),
    "",
    "## Destinations",
    "",
    ...destinations
      .filter((d) => withPage.has(d.slug))
      .map((d) => `- [${d.name}](${absoluteUrl(`/destinations/${d.slug}`)}): ${d.summary}`),
    "",
    "## About",
    "",
    `- [About NoRush](${absoluteUrl("/about")}): why NoRush plans journeys with fewer stops and longer stays.`,
    `- [How NoRush trips are different](${absoluteUrl("/how-norush-is-different")}): fewer places and more nights in each, compared with a typical tour.`,
    `- [Plan Your Trip](${absoluteUrl("/plan-your-trip")}): start an enquiry, with or without a recommended journey.`,
    "",
    ...contactLines(business),
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

/** Contact details from Business identity (owner request, 27 October 2026); empty ones left out. */
function contactLines(b: BusinessProfileRecord): string[] {
  const address = [
    b.addressStreet,
    b.addressLocality,
    b.addressCity,
    b.addressRegion,
    b.addressPostalCode,
  ]
    .filter(Boolean)
    .join(", ");
  const profiles = Object.values(b.social).filter(Boolean);
  const lines = [
    b.legalName && `- Company: ${b.legalName}`,
    b.email && `- Email: ${b.email}`,
    b.phone && `- Phone: ${b.phone}`,
    b.whatsapp && `- WhatsApp: ${b.whatsapp}`,
    address && `- Office: ${address}`,
    b.hoursNote && `- Hours: ${b.hoursNote}`,
    b.serviceArea && `- Serving: ${b.serviceArea}`,
    profiles.length > 0 && `- Profiles: ${profiles.join(", ")}`,
  ].filter((l): l is string => Boolean(l));
  return lines.length > 0 ? ["## Contact", "", ...lines, ""] : [];
}
