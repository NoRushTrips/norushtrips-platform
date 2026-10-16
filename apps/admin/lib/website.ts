// Instant publishing (Phase 10.7, ADR-015): after a content change, ask the public website to
// refresh its cached pages. A failure never undoes the change; the editor is told instead.
import type { FormState } from "./forms";

/** Returns true when the website confirmed the refresh. */
export async function refreshWebsite(): Promise<boolean> {
  const website = process.env.NEXT_PUBLIC_WEBSITE_URL;
  const secret = process.env.WEBSITE_REVALIDATE_SECRET;
  if (!website || !secret) {
    console.warn(
      "Website refresh skipped: NEXT_PUBLIC_WEBSITE_URL or WEBSITE_REVALIDATE_SECRET missing.",
    );
    return false;
  }
  try {
    const res = await fetch(`${website.replace(/\/+$/, "")}/api/revalidate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.warn(`Website refresh failed: ${res.status} ${res.statusText}`);
    return res.ok;
  } catch (error) {
    console.warn("Website refresh failed:", error);
    return false;
  }
}

/** Refreshes the website after a successful change and notes it in the message if that failed. */
export async function withWebsiteRefresh(result: FormState): Promise<FormState> {
  if (!result.ok) return result;
  if (await refreshWebsite()) return result;
  return {
    ...result,
    message: `${result.message ?? "Done."} The website could not be refreshed yet; it will update at the next deploy.`,
  };
}
