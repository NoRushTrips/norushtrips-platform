import type { NextConfig } from "next";

// Image uploads are up to 10 MB (ADR-013); allow for the multipart form around the file.
const UPLOAD_BODY_LIMIT = "12mb";

const nextConfig: NextConfig = {
  // Internal workspace packages ship TypeScript source and are compiled by Next.
  transpilePackages: ["@norush/auth", "@norush/database", "@norush/domain", "@norush/ui"],
  experimental: {
    serverActions: { bodySizeLimit: UPLOAD_BODY_LIMIT },
    proxyClientMaxBodySize: UPLOAD_BODY_LIMIT,
  },
};

export default nextConfig;
