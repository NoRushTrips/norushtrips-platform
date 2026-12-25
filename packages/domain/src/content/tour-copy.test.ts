import { describe, expect, it } from "vitest";
import { copyOfTour, type ValidTour } from "./tour";

const tour: ValidTour = {
  title: "Ladakh, at the Pace of Altitude",
  slug: "ladakh-at-altitude",
  journeyNumber: 3,
  durationDays: 9,
  paceLabel: "Gentle",
  bestSeason: "June – September",
  shortDescription: "A slow week in the high desert.",
  pacingSummary: "Leh 4N • Nubra 2N",
  regions: ["Leh", "Nubra Valley"],
  summary: ["One.", "Two."],
  whyThisJourney: "Altitude asks for time.",
  pacingPoints: ["Two nights to settle"],
  highlights: ["Khardung La"],
  waysToTailor: [],
  whoItsFor: "Slow travellers",
  whatsIncluded: ["Stays"],
  whatsExcluded: ["Flights"],
  tourTypes: ["nature", "culture"],
  price: { amount: "145000.00", currency: "INR", basis: "per person", note: null },
  sellingModes: ["FIT"],
  featured: true,
  heroMediaId: "media-1",
  heroVideoId: null,
  primaryDestinationId: "dest-1",
  seoTitle: "Ladakh slowly",
  seoDescription: null,
  lastReviewedAt: "2026-10-01",
  reviewedBy: "Nitin",
  route: [{ place: "Leh", nights: 4, note: null }],
  itinerary: [
    {
      dayNumber: 1,
      title: "Arrive",
      location: "Leh",
      description: "Rest.",
      subtitle: null,
      mediaId: null,
      distance: "5 km",
      travelTime: null,
      altitudeM: 3500,
      stay: "Hotel in Leh",
      meals: ["D"],
    },
  ],
  notes: [{ label: "Altitude", body: "Rest on day one." }],
  faqs: [{ question: "Fit?", answer: "Moderately." }],
  experiences: ["exp-1"],
  stays: [{ accommodationId: "acc-1", nights: 4 }],
};

describe("copyOfTour", () => {
  it("keeps the content and marks the copy as new and unreviewed", () => {
    const copy = copyOfTour(tour, { journeyNumber: 8, takenSlugs: new Set([tour.slug]) });
    expect(copy).toEqual({
      ...tour,
      title: "Ladakh, at the Pace of Altitude (copy)",
      slug: "ladakh-at-altitude-copy",
      journeyNumber: 8,
      featured: false,
      lastReviewedAt: null,
      reviewedBy: null,
    });
  });

  it("finds the first free slug", () => {
    const taken = new Set(["ladakh-at-altitude-copy", "ladakh-at-altitude-copy-2"]);
    expect(copyOfTour(tour, { journeyNumber: 8, takenSlugs: taken }).slug).toBe(
      "ladakh-at-altitude-copy-3",
    );
  });

  it("stays within the title and slug limits", () => {
    const long = { ...tour, title: "T".repeat(120), slug: `${"a".repeat(78)}-b` };
    const copy = copyOfTour(long, { journeyNumber: 8, takenSlugs: new Set() });
    expect(copy.title).toHaveLength(120);
    expect(copy.title.endsWith(" (copy)")).toBe(true);
    expect(copy.slug.length).toBeLessThanOrEqual(80);
    expect(copy.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
});
