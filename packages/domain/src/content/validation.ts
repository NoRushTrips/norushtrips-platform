// Shared validation helpers for content (framework-free).

export type FieldErrors = Record<string, string>;

export type Result<T> = { ok: true; value: T } | { ok: false; errors: FieldErrors };

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** "Japan, Unhurried" → "japan-unhurried". */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Non-empty trimmed lines. */
export function lines(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

/** Paragraphs separated by blank lines. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}

export function parseWholeNumber(text: string): number | undefined {
  const t = text.trim();
  return /^\d+$/.test(t) ? Number(t) : undefined;
}

/** A money amount as an exact decimal string with at most two decimals, or undefined. */
export function parseDecimalAmount(text: string): string | undefined {
  const t = text.trim().replace(/,/g, "");
  return /^\d{1,12}(\.\d{1,2})?$/.test(t) ? t : undefined;
}

/** Trimmed text, or null when empty. */
export const optional = (s: string) => (s.trim() ? s.trim() : null);

export type FaqInput = { question: string; answer: string };

/** Drops empty rows; reports missing halves as "faqs.<i>.question" / "faqs.<i>.answer". */
export function validateFaqs(
  input: FaqInput[],
  errors: FieldErrors,
): { question: string; answer: string }[] {
  return input
    .filter((f) => f.question.trim() || f.answer.trim())
    .map((f, i) => {
      if (!f.question.trim()) errors[`faqs.${i}.question`] = "Question is required.";
      if (!f.answer.trim()) errors[`faqs.${i}.answer`] = "Answer is required.";
      return { question: f.question.trim(), answer: f.answer.trim() };
    });
}

/** "2026-10-16" or empty; reports other values as `lastReviewedAt`. */
export function validateReviewDate(text: string, errors: FieldErrors): string | null {
  const t = text.trim();
  if (t && !/^\d{4}-\d{2}-\d{2}$/.test(t)) errors.lastReviewedAt = "Use a date like 2026-10-16.";
  return t || null;
}
