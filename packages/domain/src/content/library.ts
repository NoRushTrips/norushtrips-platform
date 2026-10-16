// Experiences and accommodations: reusable content that tours pick from. They have no publishing
// status of their own; they are public only while a published tour uses them (RLS).
import { optional, type FieldErrors, type Result } from "./validation";

export type ExperienceInput = {
  title: string;
  description: string;
  destinationId: string;
  mediaId: string;
};

export type ValidExperience = {
  title: string;
  description: string;
  destinationId: string | null;
  mediaId: string | null;
};

export type AccommodationInput = {
  name: string;
  location: string;
  description: string;
  destinationId: string;
  mediaId: string;
};

export type ValidAccommodation = {
  name: string;
  location: string;
  description: string;
  destinationId: string | null;
  mediaId: string | null;
};

function required(errors: FieldErrors, field: string, value: string, label: string, max: number) {
  const v = value.trim();
  if (!v) errors[field] = `${label} is required.`;
  else if (v.length > max) errors[field] = `${label} must be at most ${max} characters.`;
  return v;
}

export function validateExperience(input: ExperienceInput): Result<ValidExperience> {
  const errors: FieldErrors = {};
  const title = required(errors, "title", input.title, "Title", 100);
  const description = required(errors, "description", input.description, "Description", 400);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      title,
      description,
      destinationId: optional(input.destinationId),
      mediaId: optional(input.mediaId),
    },
  };
}

export function validateAccommodation(input: AccommodationInput): Result<ValidAccommodation> {
  const errors: FieldErrors = {};
  const name = required(errors, "name", input.name, "Name", 100);
  const location = required(errors, "location", input.location, "Location", 80);
  const description = required(errors, "description", input.description, "Description", 400);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name,
      location,
      description,
      destinationId: optional(input.destinationId),
      mediaId: optional(input.mediaId),
    },
  };
}
