import "server-only";
import { cacheLife } from "next/cache";
import { cookies, draftMode } from "next/headers";
import {
  defineLive,
  type LivePerspective,
  resolvePerspectiveFromCookies,
  type StrictDefinedFetchType,
} from "next-sanity/live";
import { client } from "./client";
import { NOTICES_QUERY } from "./queries";
import { readToken } from "./token";

export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: readToken,
  browserToken: readToken,
  strict: true,
});

/** Every cached Sanity read carries this tag; /api/revalidate expires it on publish. */
export const CONTENT_TAG = "sanity-content";

// The app's one shared 'use cache' boundary. With cacheComponents, sanityFetch tags and sets
// cacheLife itself but does not create the boundary. Draft mode bypasses 'use cache'.
export const cachedSanity: StrictDefinedFetchType = async (options) => {
  "use cache";
  // Locally, Sanity's webhook cannot reach /api/revalidate. The shortest cacheLife wins, so
  // published changes show up within seconds in dev instead of after a restart.
  if (process.env.NODE_ENV === "development") cacheLife("seconds");
  return sanityFetch({ ...options, tags: [...(options.tags ?? []), CONTENT_TAG] });
};

export type DynamicFetchOptions = {
  perspective: LivePerspective;
  stega: boolean;
};

export const PUBLISHED: DynamicFetchOptions = { perspective: "published", stega: false };

/** Call outside 'use cache', inside <Suspense>. */
export async function getDynamicFetchOptions(): Promise<DynamicFetchOptions> {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return PUBLISHED;
  const perspective = await resolvePerspectiveFromCookies({ cookies: await cookies() });
  return { perspective, stega: true };
}

const DAY_S = 60 * 60 * 24;

/**
 * Notices active now. The time window is applied here, not in GROQ, and the cache lives only
 * until the next start or end time, so a notice appears and disappears on schedule.
 */
export async function getNotices(lang: string, opts: DynamicFetchOptions) {
  "use cache";
  const { data } = await sanityFetch({
    query: NOTICES_QUERY,
    params: { lang },
    ...opts,
    tags: [CONTENT_TAG],
  });
  const now = Date.now();
  const time = (v: string | null) => (v ? new Date(v).getTime() : null);
  const active = (data ?? []).filter((n) => {
    const from = time(n.validFrom);
    const to = time(n.validTo);
    return (from === null || from <= now) && (to === null || to > now);
  });
  const next = (data ?? [])
    .flatMap((n) => [time(n.validFrom), time(n.validTo)])
    .filter((t): t is number => t !== null && t > now)
    .sort((a, b) => a - b)[0];
  const seconds = next ? Math.max(60, Math.ceil((next - now) / 1000)) : DAY_S;
  cacheLife({ stale: 60, revalidate: seconds, expire: seconds + DAY_S });
  return active;
}
