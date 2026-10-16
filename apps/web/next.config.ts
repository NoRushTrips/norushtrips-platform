import type { NextConfig } from "next";

type RedirectRow = { from_path: string; to_path: string; status_code: 301 | 302 | 307 | 308 };

/**
 * Redirects from the database `redirects` table (ADR-011), loaded at build time through the public
 * REST API with the publishable key. Changes take effect on the next build or deploy.
 */
async function databaseRedirects() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  const res = await fetch(`${url}/rest/v1/redirects?select=from_path,to_path,status_code`, {
    headers: { apikey: key },
  });
  if (!res.ok) throw new Error(`Loading redirects failed: ${res.status} ${res.statusText}`);
  const rows = (await res.json()) as RedirectRow[];
  return rows.map((r) => ({
    source: r.from_path,
    destination: r.to_path,
    statusCode: r.status_code,
  }));
}

/**
 * Uploaded images are served from the Supabase Storage public bucket (ADR-013). Locally that host is
 * 127.0.0.1, which Next.js refuses to optimise unless allowed; production uses a public host.
 */
function storageImages(): NextConfig["images"] {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return {};
  const { protocol, hostname, port } = new URL(url);
  return {
    remotePatterns: [
      {
        protocol: protocol.replace(":", "") as "http" | "https",
        hostname,
        port,
        pathname: "/storage/v1/object/public/media/**",
      },
    ],
    dangerouslyAllowLocalIP: ["127.0.0.1", "localhost"].includes(hostname),
  };
}

const nextConfig: NextConfig = {
  // Internal workspace packages ship TypeScript source and are compiled by Next.
  transpilePackages: ["@norush/database", "@norush/domain", "@norush/ui"],
  redirects: databaseRedirects,
  images: storageImages(),
};

export default nextConfig;
