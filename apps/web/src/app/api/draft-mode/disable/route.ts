import { draftMode } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";

/** Same-origin only: resolve first, then compare origins (catches //host and /\host). */
function safeRedirect(target: string | null, base: URL): URL {
  try {
    const dest = new URL(target ?? "/", base);
    return dest.origin === base.origin ? dest : new URL("/", base);
  } catch {
    return new URL("/", base);
  }
}

export async function GET(request: NextRequest) {
  (await draftMode()).disable();
  const base = new URL(request.url);
  return NextResponse.redirect(safeRedirect(request.nextUrl.searchParams.get("redirect"), base));
}
