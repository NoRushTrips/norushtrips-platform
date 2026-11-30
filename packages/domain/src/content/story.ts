// Traveller stories for the website ("From people who stayed", docs/05 §7). They follow the
// publishing lifecycle of tours and destinations (ADR-012).
import { optional, parseWholeNumber, type FieldErrors, type Result } from "./validation";

export const MAX_STORY_QUOTE = 200;

export type StoryInput = {
  quote: string;
  travellerName: string;
  place: string;
  tourId: string;
  mediaId: string;
  position: string;
};

export type ValidStory = {
  quote: string;
  travellerName: string | null;
  place: string;
  tourId: string | null;
  mediaId: string | null;
  position: number;
};

export function validateStory(input: StoryInput): Result<ValidStory> {
  const errors: FieldErrors = {};
  const quote = input.quote.trim();
  if (!quote) errors.quote = "The traveller’s words are required.";
  else if (quote.length > MAX_STORY_QUOTE)
    errors.quote = `Keep it to ${MAX_STORY_QUOTE} characters or fewer.`;
  const place = input.place.trim();
  if (!place) errors.place = "Where they stayed is required.";
  else if (place.length > 80) errors.place = "Where they stayed must be at most 80 characters.";
  const travellerName = optional(input.travellerName);
  if (travellerName && travellerName.length > 80)
    errors.travellerName = "The name must be at most 80 characters.";
  const position = input.position.trim() ? parseWholeNumber(input.position) : 0;
  if (position === undefined) errors.position = "Use a whole number, e.g. 1.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      quote,
      travellerName,
      place,
      tourId: optional(input.tourId),
      mediaId: optional(input.mediaId),
      position: position ?? 0,
    },
  };
}
