// Cookie-based Supabase sessions for server code (ADR-012). Framework-neutral: callers pass cookie
// accessors (e.g. from next/headers or a proxy request/response).
import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import type { Database, NoRushClient } from "@norush/database";

export type SessionClientConfig = {
  url: string;
  /** Publishable key. Staff permissions come from their session and Row Level Security. */
  publishableKey: string;
  cookies: CookieMethodsServer;
};

export function createSessionClient({
  url,
  publishableKey,
  cookies,
}: SessionClientConfig): NoRushClient {
  return createServerClient<Database>(url, publishableKey, { cookies });
}
