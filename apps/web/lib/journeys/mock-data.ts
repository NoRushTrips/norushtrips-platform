// MOCK DATA until the CMS/database is connected (Phases 9–10). Not real journeys, prices or copy.
// "Japan, Unhurried" is the one complete record used to validate the Journey Detail template.
import type { JourneyCardData, JourneyDetail } from "@/components/journey/types";

export const japanUnhurried: JourneyDetail = {
  title: "Japan, Unhurried",
  slug: "japan-unhurried",
  journeyNumber: 1,
  geography: { destination: "Japan", regions: ["Tokyo", "Hakone", "Kyoto"] },
  duration: 10,
  paceLabel: "Easygoing",
  bestSeason: "Spring · Autumn",
  shortDescription:
    "Three bases instead of six: time for neighbourhood food walks in Tokyo, a slow onsen evening in Hakone and quiet temple mornings in Kyoto.",
  pacingSummary: "Tokyo 4N • Hakone 2N • Kyoto 3N",
  heroImage: { src: "/mock/journeys/mountains.svg", alt: "Placeholder: mountain ridges in mist" },

  summary: [
    "A first journey through Japan that resists the urge to see everything. Instead of moving every day or two, you settle into three places and get to know each one properly.",
    "Tokyo is your base for neighbourhoods rather than sights. Hakone slows everything down. Kyoto is given enough time for early mornings, before the crowds, and unplanned afternoons.",
  ],
  highlights: [
    "Neighbourhood food walks in Tokyo with a local guide",
    "A night in a ryokan with a private onsen in Hakone",
    "Early-morning temple visits in Kyoto before the crowds",
    "A day trip to Nara, with time to wander rather than rush back",
    "One completely unplanned day in each city",
  ],
  whyThisJourney: {
    body: "Most first-time itineraries try to fit Tokyo, Hakone, Kyoto, Osaka and Hiroshima into ten days. That means a new hotel almost every other night. We keep it to three bases so that more of the holiday is spent being somewhere, not getting there.",
    pacingPoints: ["3 bases", "No one-night stops", "One bullet train journey per transfer"],
  },
  route: [
    { place: "Tokyo", nights: 4, note: "Neighbourhoods, food and design" },
    { place: "Hakone", nights: 2, note: "Mountains, onsen and slow evenings" },
    { place: "Kyoto", nights: 3, note: "Temples, gardens and early mornings" },
  ],
  itinerary: [
    {
      day: 1,
      title: "Arrive in Tokyo",
      location: "Tokyo",
      description:
        "Private transfer to your hotel. The rest of the day is yours to settle in, with a suggested evening walk nearby.",
    },
    {
      day: 2,
      title: "Tokyo by neighbourhood",
      location: "Tokyo",
      description:
        "A guided half-day through older neighbourhoods and their food stalls. The afternoon is free.",
    },
    {
      day: 3,
      title: "Design, gardens and an open afternoon",
      location: "Tokyo",
      description: "A morning among gardens and museums, then an afternoon with nothing planned.",
    },
    {
      day: 4,
      title: "Your day in Tokyo",
      location: "Tokyo",
      description: "An unplanned day. We share suggestions; you decide whether to use them.",
    },
    {
      day: 5,
      title: "Into the mountains",
      location: "Hakone",
      description: "A short train journey to Hakone and an evening at your ryokan.",
    },
    {
      day: 6,
      title: "Hakone at an easy pace",
      location: "Hakone",
      description: "Lake, ropeway and open-air art, or simply the onsen. Dinner at the ryokan.",
    },
    {
      day: 7,
      title: "Bullet train to Kyoto",
      location: "Kyoto",
      description: "One transfer by bullet train, arriving in time for a quiet first evening.",
    },
    {
      day: 8,
      title: "Kyoto, early",
      location: "Kyoto",
      description:
        "Temples and gardens in the early morning, before the crowds, with a guide. Afternoon free.",
    },
    {
      day: 9,
      title: "Nara, without hurrying back",
      location: "Nara",
      description: "A day trip to Nara with time to wander the park and old streets.",
    },
    {
      day: 10,
      title: "Depart",
      location: "Kyoto",
      description: "A slow breakfast, then a private transfer to the airport.",
    },
  ],
  experiences: [
    {
      title: "Neighbourhood food walk",
      description: "Small eateries and market stalls in Tokyo with a local guide.",
      image: { src: "/mock/journeys/lake.svg", alt: "Placeholder: a calm lake below mountains" },
    },
    {
      title: "A ryokan evening",
      description: "Kaiseki dinner and a private onsen, with nowhere else to be.",
      image: { src: "/mock/journeys/forest.svg", alt: "Placeholder: wooded hills and a lodge" },
    },
    {
      title: "Kyoto before the crowds",
      description: "Temples and gardens at opening time, in quiet light.",
      image: { src: "/mock/journeys/mountains.svg", alt: "Placeholder: mountain ridges in mist" },
    },
  ],
  stays: [
    {
      name: "A design hotel near quiet streets",
      location: "Tokyo",
      nights: 4,
      description: "Central but calm, close to the neighbourhoods you will walk.",
    },
    {
      name: "A ryokan with a private onsen",
      location: "Hakone",
      nights: 2,
      description: "Traditional rooms, dinner in your room and a bath with mountain views.",
    },
    {
      name: "A machiya-style stay",
      location: "Kyoto",
      nights: 3,
      description: "A restored townhouse feel, a short walk from the old lanes.",
    },
  ],
  waysToTailor: [
    "Add a night in Kanazawa or Naoshima",
    "Swap the Hakone ryokan for a lakeside hotel",
    "Travel with children: family rooms and shorter days",
    "Upgrade to private guides throughout",
  ],
  indicativePrice: {
    from: { amountMinor: 34500000, currency: "INR" },
    basis: "per person, twin sharing",
    note: "Excludes international flights. The final price depends on dates, hotels and group size.",
  },
  goodToKnow: [
    { label: "Best time to go", text: "Late March to May and October to November." },
    { label: "Getting around", text: "Private transfers and reserved bullet train seats." },
    { label: "Visas", text: "Check current visa requirements before booking." },
    { label: "Walking", text: "Easy city walking; no strenuous activities." },
  ],
};

/** Card-only mocks for journeys that do not have a detail record yet. */
export const cardOnlyJourneys: JourneyCardData[] = [
  {
    title: "Portugal’s Quiet Coast",
    slug: "portugal-quiet-coast",
    journeyNumber: 2,
    geography: { destination: "Portugal", regions: ["Lisbon", "Alentejo"] },
    duration: 9,
    paceLabel: "Relaxed",
    bestSeason: "May – October",
    shortDescription:
      "Lisbon’s hills, then a long stay on the Alentejo coast — markets, long lunches and empty beaches, with no one-night stops.",
    pacingSummary: "2 Bases • No One-Night Stops",
    heroImage: { src: "/mock/journeys/coast.svg", alt: "Placeholder: coastline with low sun" },
  },
  {
    title: "Scotland’s Islands, Slowly",
    slug: "scotland-islands-slowly",
    journeyNumber: 3,
    geography: { destination: "Scotland", regions: ["Skye", "Harris"] },
    duration: 8,
    paceLabel: "Gentle",
    bestSeason: "Late Summer",
    shortDescription:
      "Two island lodges and plenty of time between them: coastal walks, local weavers and evenings by the fire.",
    pacingSummary: "2 Lodges • Longer Stays",
    heroImage: { src: "/mock/journeys/forest.svg", alt: "Placeholder: wooded hills and a lodge" },
  },
];
