import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Internal workspace packages ship TypeScript source and are compiled by Next.
  // Media files are uploaded straight to Storage, never through server actions (ADR-013), so the
  // default request size limits apply.
  transpilePackages: ["@norush/auth", "@norush/database", "@norush/domain", "@norush/ui"],
};

export default nextConfig;
