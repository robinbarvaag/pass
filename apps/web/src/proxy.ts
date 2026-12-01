import { type NextRequest, NextResponse } from "next/server";
import { isAuthorized, unauthorizedResponse } from "./lib/site-gate";

const PREFIXED = new Set(["en", "es", "de", "pl"]);

// nb lives at the root: /faktura is served by /nb/faktura. Other languages are prefixed.
export default async function proxy(request: NextRequest) {
  const password = process.env.SITE_PASSWORD;
  if (password && !(await isAuthorized(request.headers.get("authorization"), password))) {
    return unauthorizedResponse();
  }

  const { pathname } = request.nextUrl;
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
  matcher: ["/((?!studio|api|_next|_vercel|.*\\..*).*)"],
};
