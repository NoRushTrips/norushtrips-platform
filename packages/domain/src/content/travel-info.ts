// Visa rules and Must know (owner decisions, 26 October 2026): written once per destination and
// shown on the destination and its journeys. Visa rules are for Indian passport holders.
import { optional, type FieldErrors } from "./validation";

export const VISA_REQUIREMENTS = {
  visa: "Visa required",
  e_visa: "e-Visa required",
  on_arrival: "Visa on arrival",
  not_required: "No visa needed",
} as const;
export type VisaRequirement = keyof typeof VISA_REQUIREMENTS;

/** Must know topics, in the order they are shown. */
export const MUST_KNOW_TOPICS = {
  culture: "Culture and etiquette",
  money: "Money and costs",
  food: "Food and drink",
  health: "Health and safety",
  getting_around: "Getting around",
  connectivity: "Phones and internet",
  other: "Also worth knowing",
} as const;
export type MustKnowTopic = keyof typeof MUST_KNOW_TOPICS;

export const MAX_MUST_KNOW = 400;

export type VisaInput = {
  requirement: string;
  howToApply: string;
  processingTime: string;
  cost: string;
  officialUrl: string;
  checkedAt: string;
};
export type ValidVisa = {
  requirement: VisaRequirement | null;
  howToApply: string | null;
  processingTime: string | null;
  cost: string | null;
  officialUrl: string | null;
  checkedAt: string | null;
};

export type MustKnowInput = { topic: string; body: string };
export type ValidMustKnow = { topic: MustKnowTopic; body: string };

const isRequirement = (v: string): v is VisaRequirement => v in VISA_REQUIREMENTS;
const isTopic = (v: string): v is MustKnowTopic => v in MUST_KNOW_TOPICS;

/**
 * Visa rules: all optional, but once any detail is written the requirement must be chosen; the
 * official link must be https; "last checked" is a date that is not in the future.
 */
export function validateVisa(input: VisaInput, errors: FieldErrors, today: Date): ValidVisa {
  const requirement = input.requirement.trim();
  const visa: ValidVisa = {
    requirement: isRequirement(requirement) ? requirement : null,
    howToApply: optional(input.howToApply),
    processingTime: optional(input.processingTime),
    cost: optional(input.cost),
    officialUrl: optional(input.officialUrl),
    checkedAt: optional(input.checkedAt),
  };
  if (requirement && !visa.requirement) errors.visaRequirement = "Choose from the list.";
  const hasDetails =
    visa.howToApply || visa.processingTime || visa.cost || visa.officialUrl || visa.checkedAt;
  if (hasDetails && !visa.requirement)
    errors.visaRequirement = "Say whether a visa is needed before adding details.";
  if (visa.officialUrl && !/^https:\/\/\S+$/.test(visa.officialUrl))
    errors.visaOfficialUrl = "Use the full https:// address of the official page.";
  if (visa.checkedAt) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(visa.checkedAt))
      errors.visaCheckedAt = "Use a date like 2026-10-26.";
    else if (visa.checkedAt > today.toISOString().slice(0, 10))
      errors.visaCheckedAt = "The date cannot be in the future.";
  }
  return visa;
}

/** Must know points: empty rows are dropped; each needs a topic and up to 400 characters. */
export function validateMustKnow(rows: MustKnowInput[], errors: FieldErrors): ValidMustKnow[] {
  return rows
    .filter((r) => r.topic.trim() || r.body.trim())
    .map((r, i) => {
      const topic = r.topic.trim();
      const body = r.body.trim();
      if (!isTopic(topic)) errors[`mustKnow.${i}.topic`] = "Choose a topic.";
      if (!body) errors[`mustKnow.${i}.body`] = "Write the point.";
      else if (body.length > MAX_MUST_KNOW)
        errors[`mustKnow.${i}.body`] = `At most ${MAX_MUST_KNOW} characters.`;
      return { topic: isTopic(topic) ? topic : "other", body };
    });
}
