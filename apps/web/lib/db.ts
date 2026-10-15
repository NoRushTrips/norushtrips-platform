import { createPublicClient, type NoRushClient } from "@norush/database";

let client: NoRushClient | undefined;

/**
 * Read-only Supabase client for public pages (ADR-008). Uses the publishable key only, so Row Level
 * Security limits it to published content. Server-side use only.
 */
export function publicDb(): NoRushClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. " +
        "Copy apps/web/.env.example to .env.local and run `pnpm --filter @norush/database db:start`.",
    );
  }
  client = createPublicClient({ url, publishableKey });
  return client;
}
