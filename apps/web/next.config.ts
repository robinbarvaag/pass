import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";
import { sanity } from "next-sanity/live/cache-life";

// One .env.local for the whole monorepo, in the repo root.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
// forceReload: Next has already cached the (empty) apps/web env; load the root files instead.
loadEnvConfig(root, process.env.NODE_ENV !== "production", undefined, true);

const publicEnv = {
  NEXT_PUBLIC_SANITY_PROJECT_ID:
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? process.env.SANITY_PROJECT_ID ?? "",
  NEXT_PUBLIC_SANITY_DATASET:
    process.env.NEXT_PUBLIC_SANITY_DATASET ?? process.env.SANITY_DATASET ?? "",
};

const studioCsp = ["frame-ancestors 'self' https://*.sanity.io"].join("; ");

const nextConfig: NextConfig = {
  // Inlined into the browser bundle (Studio and Visual Editing need them).
  env: publicEnv,
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: { default: sanity },
  // 'use cache' in @autopass/cms must be compiled by Next.
  transpilePackages: [
    "@autopass/assistant",
    "@autopass/cms",
    "@autopass/ui",
    "@autopass/core",
    "@autopass/toll-engine",
    "@autopass/tokens",
    "@autopass/translate",
  ],
  turbopack: { root },
  images: { remotePatterns: [new URL("https://cdn.sanity.io/**")] },
  async headers() {
    return [
      {
        source: "/studio/:path*",
        headers: [
          { key: "Content-Security-Policy", value: studioCsp },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
      {
        source: "/((?!studio).*)",
        headers: [
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
      {
        // Prototype: a look-alike of an official site must never be indexed.
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
