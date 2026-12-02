import { type NextRequest, NextResponse } from "next/server";
import { personalSearchRedirect } from "./lib/search-guard";
import { isAuthorized, unauthorizedResponse } from "./lib/site-gate";

const PREFIXED = new Set(["en", "es", "de", "pl"]);

// The webhook is signed by Sanity (SANITY_REVALIDATE_SECRET) and cannot send a site password.
// robots.txt and security.txt (RFC 9116) are public by nature.
const GATE_EXEMPT = new Set(["/api/revalidate", "/robots.txt", "/.well-known/security.txt"]);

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
  if (PREFIXED.has(first)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/nb${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Everything except Next's build assets, so the gate cannot be bypassed by path shape.
  matcher: ["/((?!_next/static/|_next/image).*)"],
};
