// Site settings (ADR-013): website-wide choices edited in the admin, such as the homepage hero
// and The NoRush Idea section.
import { optional, type FieldErrors, type Result } from "./validation";

export const MAX_HOME_IDEA_HEADING = 80;
export const MAX_HOME_IDEA_TEXT = 280;
export const MAX_HOME_IDEA_CAPTION = 40;
/** The NoRush Idea always shows three moments. */
export const HOME_IDEA_MOMENTS = 3;

/**
 * The approved copy (brand system), shown whenever an editor leaves a field empty. The website
 * renders it and the admin shows it as each field's placeholder.
 */
export const HOME_IDEA_COPY = {
  heading: "More time where it matters.",
  text: "NoRush creates thoughtfully paced holidays for travellers who would rather experience a place than simply cover it.",
  captions: ["Stay a little longer", "Go beyond the obvious", "Simply enjoy where you are"],
} as const;

export type HomeIdeaMomentInput = { mediaId: string; caption: string };
export type HomeSettingsInput = {
  heroMediaId: string;
  heroVideoId: string;
  ideaHeading: string;
  ideaText: string;
  ideaMediaId: string;
  ideaMoments: HomeIdeaMomentInput[];
};

export type ValidHomeIdeaMoment = { mediaId: string | null; caption: string | null };
export type ValidHomeSettings = {
  heroMediaId: string | null;
  heroVideoId: string | null;
  ideaHeading: string | null;
  ideaText: string | null;
  ideaMediaId: string | null;
  ideaMoments: ValidHomeIdeaMoment[];
};

function limited(text: string, max: number, field: string, errors: FieldErrors) {
  const value = optional(text);
  if (value && value.length > max) errors[field] = `At most ${max} characters.`;
  return value;
}

/**
 * Everything is optional: an empty image falls back to the bundled one, and empty words fall
 * back to the approved copy in the website code. Errors on moments are keyed
 * "ideaMoments.<i>.caption".
 */
export function validateHomeSettings(input: HomeSettingsInput): Result<ValidHomeSettings> {
  const errors: FieldErrors = {};
  const value: ValidHomeSettings = {
    heroMediaId: optional(input.heroMediaId),
    heroVideoId: optional(input.heroVideoId),
    ideaHeading: limited(input.ideaHeading, MAX_HOME_IDEA_HEADING, "ideaHeading", errors),
    ideaText: limited(input.ideaText, MAX_HOME_IDEA_TEXT, "ideaText", errors),
    ideaMediaId: optional(input.ideaMediaId),
    ideaMoments: Array.from({ length: HOME_IDEA_MOMENTS }, (_, i) => ({
      mediaId: optional(input.ideaMoments[i]?.mediaId ?? ""),
      caption: limited(
        input.ideaMoments[i]?.caption ?? "",
        MAX_HOME_IDEA_CAPTION,
        `ideaMoments.${i}.caption`,
        errors,
      ),
    })),
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}
