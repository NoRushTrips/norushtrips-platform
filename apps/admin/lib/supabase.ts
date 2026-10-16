import { cookies } from "next/headers";
import { createSessionClient } from "@norush/auth";
import type { NoRushClient } from "@norush/database";

export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. " +
        "Copy apps/admin/.env.example to .env.local.",
    );
  }
  return { url, publishableKey };
}

/**
 * Supabase client acting as the signed-in staff member (server components, actions, routes).
 * Row Level Security applies their roles.
 */
export async function staffDb(): Promise<NoRushClient> {
  const cookieStore = await cookies();
  return createSessionClient({
    ...supabaseEnv(),
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a server component, where cookies are read-only. The proxy refreshes them.
        }
      },
    },
  });
}
