import type { ReactNode } from "react";
import type { QuestionItem } from "./QuestionList";
import { QuestionSection } from "./QuestionSection";

/**
 * The NoRush Way (brand system §03), told as the questions every journey has to pass. Each
 * question carries one principle: thoughtfully paced, experience before movement, recommended
 * not overwhelming, flexible where it matters. DRAFT copy, in the voice of brand system §06.
 */
export const noRushQuestions: QuestionItem[] = [
  {
    question: "Is there time to enjoy this place, not just reach it?",
    answer:
      "We give each base enough nights to unpack, find your way around and go back to the places you liked. If a stop only allows a quick look, we move it or let it go.",
  },
  {
    question: "Could this be a day trip instead of another hotel?",
    answer:
      "Every hotel change costs half a day of packing and transfers. When a place is close enough, you visit it from your base and spend that time on the experience instead.",
  },
  {
    question: "Would we choose this ourselves, or is it just another option?",
    answer:
      "We don’t hand you twenty hotels and forty activities. We recommend the stays and experiences we believe are right, and tell you why, so choosing feels easy.",
  },
  {
    question: "What would make it feel like your trip?",
    answer:
      "Our recommended journey is the starting point. From there we shape it around who is travelling, the pace you enjoy and what you would cross the world for.",
  },
];

export function NoRushWaySection({
  title = "Four questions every journey has to pass.",
  aside,
  id,
  belowSectionMenu,
}: {
  title?: string;
  aside?: ReactNode;
  id?: string;
  belowSectionMenu?: boolean;
}) {
  return (
    <QuestionSection
      eyebrow="The NoRush Way"
      title={title}
      aside={aside}
      items={noRushQuestions}
      name="norush-way"
      id={id}
      belowSectionMenu={belowSectionMenu}
    />
  );
}
