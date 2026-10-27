// The admin is internal: no crawler may index any of it (pages also carry noindex).
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
