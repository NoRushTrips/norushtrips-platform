import { describe, expect, it } from "vitest";
import { validateTour, type ItineraryDayInput, type TourInput } from "./tour";

const base: TourInput = {
  title: "Ladakh, the Land of Passes",
  slug: "ladakh-land-of-passes",
  journeyNumber: "7",
  durationDays: "9",
  paceLabel: "Gentle",
  bestSeason: "June – September",
  shortDescription: "Valleys, silence and old Silk Route miles.",
  pacingSummary: "Leh 2N • Nubra 2N",
  regions: "",
  summary: "",
  whyThisJourney: "",
  pacingPoints: "",
  highlights: "",
  waysToTailor: "",
  whoItsFor: "",
  whatsIncluded: "",
  whatsExcluded: "",
  priceAmount: "",
  priceCurrency: "",
  priceBasis: "",
  priceNote: "",
  sellingModes: ["FIT"],
  featured: false,
  heroMediaId: "",
  heroVideoId: "",
  primaryDestinationId: "",
  seoTitle: "",
  seoDescription: "",
  lastReviewedAt: "",
  reviewedBy: "",
  route: [],
  itinerary: [],
  notes: [],
  faqs: [],
  experiences: [],
  stays: [],
};

const day: ItineraryDayInput = {
  day_number: "1",
  title: "Arrival in Leh",
  location: "Leh",
  description: "Rest and settle in.",
};

const validate = (d: ItineraryDayInput) => validateTour({ ...base, itinerary: [d] });

describe("itinerary day details", () => {
  it("leaves the details empty when they are not given", () => {
    const result = validate(day);
    expect(result.ok && result.value.itinerary[0]).toEqual({
      dayNumber: 1,
      title: "Arrival in Leh",
      location: "Leh",
      description: "Rest and settle in.",
      subtitle: null,
      mediaId: null,
      distance: null,
      travelTime: null,
      altitudeM: null,
      stay: null,
      meals: [],
    });
  });

  it("trims the details, reads altitude with commas and keeps meals in B, L, D order", () => {
    const result = validate({
      ...day,
      subtitle: " First breath of the Himalayas ",
      media_id: "media-1",
      distance: " 5 km ",
      travel_time: "20 min",
      altitude_m: "3,500",
      stay: "Grand Dragon",
      meal_d: "true",
      meal_b: "true",
      meal_l: "",
    });
    expect(result.ok && result.value.itinerary[0]).toMatchObject({
      subtitle: "First breath of the Himalayas",
      mediaId: "media-1",
      distance: "5 km",
      travelTime: "20 min",
      altitudeM: 3500,
      stay: "Grand Dragon",
      meals: ["B", "D"],
    });
  });

  it("refuses an altitude that is not whole metres or is too high", () => {
    for (const altitude_m of ["3500.5", "high", "12000"]) {
      const result = validate({ ...day, altitude_m });
      expect(result.ok).toBe(false);
      expect(!result.ok && result.errors["itinerary.0.altitude_m"]).toBeTruthy();
    }
  });

  it("refuses details that are too long", () => {
    const result = validate({ ...day, distance: "x".repeat(41) });
    expect(!result.ok && result.errors["itinerary.0.distance"]).toBe("At most 40 characters.");
  });
});
