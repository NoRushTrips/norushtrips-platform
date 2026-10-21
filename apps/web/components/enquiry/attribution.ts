// First-touch attribution for enquiries (Phase 11): where the visitor landed this session, the
// external site that sent them and any UTM tags. Kept in sessionStorage only; storage can be
// unavailable, so every access is guarded.

export const ATTRIBUTION_KEY = "norush.attribution";

export type StoredAttribution = {
  landingPath: string;
  referrer: string | null;
  utm: Partial<Record<"source" | "medium" | "campaign" | "term" | "content", string>>;
};

const UTM_KEYS = ["source", "medium", "campaign", "term", "content"] as const;

/** Records the first page of the session; later pages keep the original. */
export function captureAttribution(): void {
  try {
    if (sessionStorage.getItem(ATTRIBUTION_KEY)) return;
    const params = new URLSearchParams(window.location.search);
    const utm: StoredAttribution["utm"] = {};
    for (const key of UTM_KEYS) {
      const value = params.get(`utm_${key}`)?.trim();
      if (value) utm[key] = value.slice(0, 200);
    }
    // Only external referrers; the path only, never the query string.
    let referrer: string | null = null;
    if (document.referrer) {
      const ref = new URL(document.referrer);
      if (ref.origin !== window.location.origin) referrer = `${ref.origin}${ref.pathname}`;
    }
    const stored: StoredAttribution = { landingPath: window.location.pathname, referrer, utm };
    sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(stored));
  } catch {
    // Storage blocked or URL unparsable: attribution is best effort.
  }
}

export function readAttribution(): StoredAttribution | null {
  try {
    const raw = sessionStorage.getItem(ATTRIBUTION_KEY);
    return raw ? (JSON.parse(raw) as StoredAttribution) : null;
  } catch {
    return null;
  }
}
