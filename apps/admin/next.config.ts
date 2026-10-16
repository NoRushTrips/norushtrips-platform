import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Internal workspace packages ship TypeScript source and are compiled by Next.
  transpilePackages: ["@norush/auth", "@norush/database", "@norush/domain", "@norush/ui"],
};

export default nextConfig;
