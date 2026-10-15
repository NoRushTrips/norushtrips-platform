import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export type NoRushClient = SupabaseClient<Database>;

export type PublicClientConfig = {
  url: string;
  /** Publishable (anon) key. Never the secret/service-role key (ADR-008). */
  publishableKey: string;
};

/**
 * Read-only client for public pages. It holds no user session, so Row Level Security limits it
 * to published content.
 */
export function createPublicClient({ url, publishableKey }: PublicClientConfig): NoRushClient {
  return createClient<Database>(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
