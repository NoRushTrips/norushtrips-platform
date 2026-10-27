// robots.txt (Phase 9A). Owner decision: search engines and AI crawlers are allowed, so NoRush
// content can be found and cited in AI answers (decision log, ADR-011).
import type { MetadataRoute } from "next";
import { absoluteUrl, indexingEnabled } from "@/lib/seo";

const INTERNAL = ["/style-preview", "/api/"];

// Named explicitly so the policy is clear to every operator.
const AI_AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  // Soft launch: keep every crawler out until indexing is switched on (lib/seo.ts).
  if (!indexingEnabled()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: INTERNAL },
      { userAgent: AI_AGENTS, allow: "/", disallow: INTERNAL },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
