// Repository errors for the admin: database errors turned into messages an editor can act on.

export class RepositoryError extends Error {
  constructor(
    message: string,
    /** Field the error relates to, when known (e.g. "slug"). */
    readonly field?: string,
  ) {
    super(message);
    this.name = "RepositoryError";
  }
}

type PgError = { code?: string; message: string; details?: string | null };

/** `thing` names the record in messages, e.g. "tour" or "destination". */
export function toRepositoryError(action: string, error: PgError, thing: string): RepositoryError {
  const text = `${error.message} ${error.details ?? ""}`;
  if (error.code === "23505" && text.includes("slug")) {
    return new RepositoryError(`Another ${thing} already uses this slug.`, "slug");
  }
  if (error.code === "23505" && text.includes("journey_number")) {
    return new RepositoryError(
      `Another ${thing} already uses this journey number.`,
      "journeyNumber",
    );
  }
  if (error.code === "23503") {
    return new RepositoryError(`This ${thing} is still used elsewhere, so it cannot be removed.`);
  }
  if (error.code === "42501") {
    return new RepositoryError(
      error.message.includes("ADMIN")
        ? "Only an ADMIN can publish or unpublish."
        : "You do not have permission to do that.",
    );
  }
  return new RepositoryError(`Could not ${action}: ${error.message}`);
}
