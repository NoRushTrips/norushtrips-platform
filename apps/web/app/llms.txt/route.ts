// llms.txt (Phase 9A): a plain-text summary of NoRush for AI tools (llmstxt.org convention).
import { getDestinationCards, getDestinationSlugs } from "@/lib/destinations";
import { getJourneyCards, getJourneySlugs } from "@/lib/journeys";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export async function GET() {
  const [journeys, journeyPages, destinations, destinationPages] = await Promise.all([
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
    `- [Plan Your Trip](${absoluteUrl("/plan-your-trip")}): start an enquiry, with or without a recommended journey.`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
