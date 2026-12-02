import { type NextRequest, NextResponse } from "next/server";
import { classifyPath, NOT_FOUND_SEGMENT } from "./lib/known-pages";
import { personalSearchRedirect } from "./lib/search-guard";
import { isAuthorized, unauthorizedResponse } from "./lib/site-gate";

const PREFIXED = new Set(["en", "es", "de", "pl"]);

// The webhook is signed by Sanity (SANITY_REVALIDATE_SECRET) and cannot send a site password.
// robots.txt and security.txt (RFC 9116) are public by nature.
const GATE_EXEMPT = new Set(["/api/revalidate", "/robots.txt", "/.well-known/security.txt"]);

// Next's draft mode cookie. Editors preview unpublished pages, which the published list lacks.
const DRAFT_COOKIE = "__prerender_bypass";

// The published [slug] URLs (app/api/known-pages). Proxy has no 'use cache', so a known slug is
// remembered here for a short while. Only «known» is trusted from memory: a slug missing from
// the list is checked against a fresh list, so a page published a second ago is never a 404.
const KNOWN_PAGES_PATH = "/api/known-pages";
const KNOWN_TTL_MS = 60_000;
let known: { keys: Set<string>; at: number } | null = null;
let pending: Promise<Set<string> | null> | null = null;

function isUnderSegment(pathname: string, segment: string): boolean {
  return pathname === segment || pathname.startsWith(`${segment}/`);
}

// Paths that are not localized pages: Studio, route handlers, Next internals and public files.
function skipsLocaleRouting(pathname: string): boolean {
  return (
    isUnderSegment(pathname, "/studio") ||
    isUnderSegment(pathname, "/api") ||
    isUnderSegment(pathname, "/_next") ||
    /\.[a-z0-9]+$/i.test(pathname)
  );
}

// A request to this site from the proxy passes the same password gate (and Vercel protection).
function forwardedHeaders(request: NextRequest): Headers {
  const headers = new Headers();
  for (const name of ["authorization", "cookie"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  return headers;
}

/**
 * Where the proxy may fetch the known-pages list. Never derived from the request's Host header:
 * that is client-controlled on a self-hosted server, and the answer is shared by every visitor
 * (SSRF and cache poisoning). SITE_ORIGIN wins; on Vercel the deployment URL; in development the
 * local server. Without a trusted origin the lookup is skipped and pages fail open (status 200).
 */
function trustedOrigin(request: NextRequest): string | null {
  const configured = process.env.SITE_ORIGIN;
  if (configured) return configured;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  if (process.env.NODE_ENV !== "production") return request.nextUrl.origin;
  return null;
}

async function fetchKnownPages(request: NextRequest): Promise<Set<string> | null> {
  const origin = trustedOrigin(request);
  if (!origin) return null;
  try {
    const response = await fetch(new URL(KNOWN_PAGES_PATH, origin), {
      headers: forwardedHeaders(request),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const keys: unknown = await response.json();
    if (!Array.isArray(keys)) return null;
    const set = new Set(keys.filter((k): k is string => typeof k === "string"));
    known = { keys: set, at: Date.now() };
    return set;
  } catch {
    return null;
  }
}

/**
 * True when no route serves this path, so the proxy can answer 404 before rendering starts.
 * With cacheComponents the prerendered shell is sent with 200 before [slug]/page.tsx knows
 * whether the slug exists (Next 16 docs: loading.js, «Status codes»). Fails open: if the list
 * cannot be read, the page renders and shows its not-found text as before.
 */
async function isUnknownPage(
  request: NextRequest,
  locale: string,
  segments: readonly string[],
): Promise<boolean> {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  if (request.cookies.has(DRAFT_COOKIE)) return false;
  const path = classifyPath(locale, segments);
  if (path.kind !== "slug") return path.kind === "unknown";
  if (known && Date.now() - known.at < KNOWN_TTL_MS && known.keys.has(path.key)) return false;
  pending ??= fetchKnownPages(request).finally(() => {
    pending = null;
  });
  const keys = await pending;
  return keys !== null && !keys.has(path.key);
}

/**
 * Development only. `next dev` renders every request, and only a prerender keeps the 404 of
 * /<locale>/404 (in dev it streams with 200). So in dev the proxy serves that page itself with
 * status 404, and dev and the e2e tests see the same status and HTML as production. Client
 * navigations (RSC requests) are rewritten as in production. Removed from production builds.
 */
async function devNotFound(request: NextRequest, url: URL): Promise<Response> {
  try {
    const page = await fetch(url, { headers: forwardedHeaders(request), cache: "no-store" });
    const contentType = page.headers.get("content-type") ?? "text/html; charset=utf-8";
    return new Response(page.body, { status: 404, headers: { "content-type": contentType } });
  } catch {
    return NextResponse.rewrite(url);
  }
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The password gate runs for every matched request, not only localized pages.
  const password = process.env.SITE_PASSWORD;
  if (
    password &&
    !GATE_EXEMPT.has(pathname) &&
    !(await isAuthorized(request.headers.get("authorization"), password))
  ) {
    return unauthorizedResponse();
  }

  if (skipsLocaleRouting(pathname)) return NextResponse.next();

  // Personal data in a search leaves the URL before any rendering (see search-guard.ts).
  const stopped = personalSearchRedirect(pathname, request.nextUrl.searchParams);
  if (stopped) {
    const url = request.nextUrl.clone();
    url.pathname = stopped.pathname;
    url.search = stopped.search;
    return NextResponse.redirect(url, 303);
  }

  // nb lives at the root: /faktura is served by /nb/faktura. Other languages are prefixed.
  const first = pathname.split("/")[1] ?? "";
  if (first === "nb") {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  const prefixed = PREFIXED.has(first);
  const locale = prefixed ? first : "nb";

  // An unknown page is served by the prerendered /<locale>/404, which answers with status 404
  // and the localised not-found page. The address bar keeps the URL that was asked for.
  if (await isUnknownPage(request, locale, pathname.split("/").slice(prefixed ? 2 : 1))) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/${NOT_FOUND_SEGMENT}`;
    if (process.env.NODE_ENV === "development" && !request.headers.has("rsc")) {
      return devNotFound(request, url);
    }
    return NextResponse.rewrite(url);
  }

  if (prefixed) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/nb${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Everything except Next's build assets, so the gate cannot be bypassed by path shape.
  matcher: ["/((?!_next/static/|_next/image).*)"],
};
