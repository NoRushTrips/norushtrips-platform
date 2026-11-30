// MOCK DATA until the CMS is connected. All copy here is DRAFT and needs review.
import type { WayToTravel } from "@/components/ways-to-travel/types";

export const waysToTravel: WayToTravel[] = [
  {
    title: "Family Journeys",
    slug: "family",
    summary:
      "Fewer hotel changes and room to breathe between plans, paced for every age in the group.",
    intro:
      "Journeys paced for the whole family: fewer hotel changes, shorter travel days and time built in for everyone to enjoy where you are.",
    image: {
      src: "/images/ways-to-travel/family.jpg",
      alt: "A mother and daughter looking out over the Da Nang coastline",
    },
    approach: [
      {
        title: "Fewer hotel changes",
        text: "Longer stays mean less packing, fewer check-ins and more settled days.",
      },
      {
        title: "Shorter travel days",
        text: "We keep transfers short and plan them around naps, meals and energy.",
      },
      {
        title: "Something for every age",
        text: "Days that balance what the adults want to see with what the children will love.",
      },
      {
        title: "Room to do nothing",
        text: "Free afternoons are part of the plan, not a gap in it.",
      },
    ],
    recommendedJourneySlugs: ["japan-unhurried", "portugal-quiet-coast"],
  },
  {
    title: "Couples & Celebrations",
    slug: "couples-celebrations",
    summary:
      "Honeymoons, anniversaries and milestones, with time set aside for the moments that matter.",
    intro:
      "Honeymoons, anniversaries and milestones, planned with time set aside for the moments you will remember.",
    image: {
      src: "/images/ways-to-travel/couples.jpg",
      alt: "Benches under an old tree beside an emerald river in Ninh Binh",
    },
    approach: [
      {
        title: "Fewer, better stays",
        text: "Two or three memorable places rather than a new hotel every night.",
      },
      {
        title: "Time that is yours",
        text: "Slow mornings and unplanned evenings are built into every journey.",
      },
      {
        title: "The occasion, considered",
        text: "A special dinner, a private experience or simply the right view, arranged quietly.",
      },
      {
        title: "Shaped around you",
        text: "Start with a recommended journey, then adjust the pace and places to suit you both.",
      },
    ],
    recommendedJourneySlugs: ["scotland-islands-slowly", "portugal-quiet-coast"],
  },
];
