// Shared helpers for admin application services: reading form data and reporting results.
import type { FieldErrors } from "@norush/domain";
import { RepositoryError } from "@norush/database";

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: FieldErrors;
};

export const text = (fd: FormData, key: string) => String(fd.get(key) ?? "");

/** Rows submitted as JSON by RowsEditor. */
export function rows<T>(fd: FormData, key: string): T[] {
  try {
    const parsed: unknown = JSON.parse(text(fd, key) || "[]");
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export const invalid = (errors: FieldErrors): FormState => ({
  message: "Please fix the highlighted fields.",
  errors,
});

/** Turns a RepositoryError into a form message; anything else is unexpected and rethrown. */
export function repositoryFailure(error: unknown): FormState {
  if (error instanceof RepositoryError) {
    return error.field
      ? { message: "Please fix the highlighted field.", errors: { [error.field]: error.message } }
      : { message: error.message };
  }
  throw error;
}
