// Instant publishing (Phase 10.7, ADR-015): the admin calls this after content changes, so the
// cached pages are rebuilt on their next visit instead of at the next deploy.
import { createHash, timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Constant-time comparison, so the secret cannot be guessed from response timing. */
function authorised(request: Request, secret: string): boolean {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";
  return timingSafeEqual(digest(token), digest(secret));
}

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return Response.json({ error: "Revalidation is not configured." }, { status: 503 });
  if (!authorised(request, secret)) {
    return Response.json({ error: "Unauthorised." }, { status: 401 });
  }

  // Content appears on many pages (cards, listings, JSON-LD), so refresh the whole site.
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  return Response.json({ revalidated: true, at: new Date().toISOString() });
}
