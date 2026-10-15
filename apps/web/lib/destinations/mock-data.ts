// MOCK DATA until the CMS/database is connected (Phases 9–10). Not real copy.
// Japan is the one complete record used to validate the Destination template.
import type { DestinationCardData, DestinationDetail } from "@/components/destination/types";

export const japan: DestinationDetail = {
  name: "Japan",
  slug: "japan",
  summary: "Fewer bases, longer stays: cities, onsen towns and quiet temple mornings.",
  heroImage: { src: "/mock/journeys/mountains.svg", alt: "Placeholder: mountain ridges in mist" },
  intro:
    "A country that rewards slowing down: neighbourhoods to walk, food to linger over and mornings worth getting up early for.",
  overview: [
    "Japan is often planned as a checklist: five cities in ten days, a new hotel every other night and most of the trip spent on trains.",
    "We plan it the other way round. Fewer bases, longer stays and enough unplanned time to find the small places that make a trip memorable.",
  ],
  pointOfView: {
    body: "Japan is best experienced by settling in. Choose two or three bases, stay long enough to learn your way around, and use day trips rather than hotel changes to see more.",
    principles: [
      "Two or three bases, not five",
      "At least three nights in each city",
      "Day trips instead of hotel changes",
      "Early mornings at the busiest sights",
    ],
  },
  keyQualities: [
    {
      title: "Neighbourhoods over landmarks",
      text: "The best of Tokyo and Kyoto is found street by street, not sight by sight.",
    },
    {
      title: "Food as a reason to stay",
      text: "Markets, counters and small family restaurants reward time and repeat visits.",
    },
    {
      title: "Effortless to get around",
      text: "Fast, reliable trains make day trips easy, so you rarely need to move hotels.",
    },
    {
      title: "Seasons that change everything",
      text: "Blossom, autumn colour and winter onsen each make the same place feel new.",
    },
  ],
  whenToGo: {
    summary:
      "Spring and autumn are our favourite times: mild weather, beautiful light and gardens at their best. Book early for both.",
    seasons: [
      {
        name: "Spring",
        months: "Late March – May",
        note: "Blossom season and mild days. Popular, so plan ahead.",
        recommended: true,
      },
      {
        name: "Summer",
        months: "June – August",
        note: "Humid with a rainy season in June. Good for the mountains.",
      },
      {
        name: "Autumn",
        months: "October – November",
        note: "Clear skies and autumn colour, especially in Kyoto.",
        recommended: true,
      },
      {
        name: "Winter",
        months: "December – February",
        note: "Cold and quiet, with crisp light and onsen at their best.",
      },
    ],
  },
  recommendedJourneySlugs: ["japan-unhurried"],
  placesWorthTime: [
    {
      name: "Tokyo",
      suggestedStay: "3–4 nights",
      description: "A city of neighbourhoods, each with its own pace, food and character.",
    },
    {
      name: "Hakone",
      suggestedStay: "2 nights",
      description: "Mountain air, lakes and ryokan evenings, close enough to Tokyo to feel easy.",
    },
    {
      name: "Kyoto",
      suggestedStay: "3–4 nights",
      description: "Temples, gardens and old lanes, best seen early and without hurrying.",
    },
    {
      name: "Kanazawa",
      suggestedStay: "2 nights",
      description: "Gardens, crafts and old districts, with far fewer visitors than Kyoto.",
    },
  ],
};

/** Card-only mocks for destinations that do not have a detail record yet. */
export const cardOnlyDestinations: DestinationCardData[] = [
  {
    name: "Portugal",
    slug: "portugal",
    summary: "Long lunches, small coastal towns and time to stay put.",
    image: { src: "/mock/journeys/coast.svg", alt: "Placeholder: coastline with low sun" },
  },
  {
    name: "Scotland",
    slug: "scotland",
    summary: "Island lodges, coastal walks and evenings by the fire.",
    image: { src: "/mock/journeys/forest.svg", alt: "Placeholder: wooded hills and a lodge" },
  },
  {
    name: "Switzerland",
    slug: "switzerland",
    summary: "Lakes and mountain villages, reached slowly by train.",
    image: { src: "/mock/journeys/lake.svg", alt: "Placeholder: a calm lake below mountains" },
  },
];
