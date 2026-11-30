// sitemap.xml (Phase 9A): public pages and every published journey and destination with a page.
import type { MetadataRoute } from "next";
import { getDestinationSlugs } from "@/lib/destinations";
import { getJourneySlugs } from "@/lib/journeys";
import { absoluteUrl } from "@/lib/seo";
import { getWaysToTravel } from "@/lib/ways-to-travel";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [journeys, destinations, ways] = await Promise.all([
    getJourneySlugs(),
    getDestinationSlugs(),
    getWaysToTravel(),
  ]);

  const staticPaths = ["/", "/journeys", "/destinations", "/about", "/how-norush-is-different", "/plan-your-trip", "/privacy"];

  return [
    ...staticPaths.map((path) => ({
      url: absoluteUrl(path),
      changeFrequency: "weekly" as const,
      priority: path === "/" ? 1 : 0.7,
    })),
    ...journeys.map((slug) => ({
      url: absoluteUrl(`/journeys/${slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...destinations.map((slug) => ({
      url: absoluteUrl(`/destinations/${slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...ways.map((w) => ({
      url: absoluteUrl(`/ways-to-travel/${w.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
