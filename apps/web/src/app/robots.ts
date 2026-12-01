import type { MetadataRoute } from "next";

// Prototype: keep every crawler out (see also X-Robots-Tag in next.config.ts).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
