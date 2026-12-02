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

const isProduction = process.env.NODE_ENV === "production";

const studioCsp = ["frame-ancestors 'self' https://*.sanity.io"].join("; ");

// Site CSP (PLAN §3.8, ADR 0015). A static header, because nonces would force dynamic rendering
// and break cacheComponents. Next's inline RSC payload scripts therefore need 'unsafe-inline'.
// React needs 'unsafe-eval' only in development.
function siteCsp({ draft }: { draft: boolean }): string {
  // Draft mode only: SanityLive and Visual Editing talk to the project's API from the browser.
  // Public visitors never connect to Sanity (AGENTS.md: no tracking).
  const projectId = publicEnv.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const sanityApi =
    draft && /^[a-z0-9-]+$/.test(projectId)
      ? [
          `https://${projectId}.api.sanity.io`,
          `https://${projectId}.apicdn.sanity.io`,
          `wss://${projectId}.api.sanity.io`,
        ]
      : [];
  const directives: [string, ...string[]][] = [
    ["default-src", "'self'"],
    ["script-src", "'self'", "'unsafe-inline'", ...(isProduction ? [] : ["'unsafe-eval'"])],
    ["style-src", "'self'", "'unsafe-inline'"],
    ["img-src", "'self'", "data:", "https://cdn.sanity.io"],
    ["font-src", "'self'"],
    ["connect-src", "'self'", ...sanityApi],
    ["object-src", "'none'"],
    ["base-uri", "'self'"],
    ["form-action", "'self'"],
    // Presentation in /studio is same-origin. The Studio itself may sit inside sanity.io, and
    // frame-ancestors checks every ancestor, so the preview allows that in draft mode only.
    ["frame-ancestors", "'self'", ...(draft ? ["https://*.sanity.io"] : [])],
    ...(isProduction ? [["upgrade-insecure-requests"] as [string]] : []),
  ];
  return directives.map((d) => d.join(" ")).join("; ");
}

const permissionsPolicy = [
  "camera=()",
  "microphone=()",
  "geolocation=()",
  // Successor of interest-cohort (FLoC), which Chrome no longer recognises.
  "browsing-topics=()",
].join(", ");

// Next's draft mode cookie. The header with Sanity hosts is sent only when it is present.
const DRAFT_COOKIE = "__prerender_bypass";
const SITE = "/((?!studio).*)";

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
        source: SITE,
        headers: [
          { key: "Content-Security-Policy", value: siteCsp({ draft: false }) },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
      {
        // Later entries win for the same key: draft mode replaces the public CSP.
        source: SITE,
        has: [{ type: "cookie", key: DRAFT_COOKIE }],
        headers: [{ key: "Content-Security-Policy", value: siteCsp({ draft: true }) }],
      },
      {
        source: "/:path*",
        headers: [
          // Prototype: a look-alike of an official site must never be indexed.
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Permissions-Policy", value: permissionsPolicy },
          ...(isProduction
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=63072000; includeSubDomains; preload",
                },
              ]
            : []),
        ],
      },
    ];
  },
};

export default nextConfig;
