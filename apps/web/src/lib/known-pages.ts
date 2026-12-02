import type { SLUGS_QUERY_RESULT } from "@autopass/cms/types";

/**
 * Which URLs under a locale exist, so the proxy can answer an unknown page with a real 404
 * before rendering starts. With cacheComponents the page shell (and its 200) is sent before the
 * page can call notFound(), so the check has to happen in proxy.ts (Next 16 docs: loading.js,
 * «Status codes»). Pure code: the proxy imports it, so no Sanity or server-only modules here.
 */

/** The prerendered 404 route, app/(site)/[locale]/404. The proxy rewrites unknown pages to it. */
export const NOT_FOUND_SEGMENT = "404";

/**
 * Folders in app/(site)/[locale] other than [slug]: fixed routes that are not Sanity slugs.
 * test/known-pages.test.ts checks this list against the folders.
 */
export const ROUTE_SEGMENTS: ReadonlySet<string> = new Set([
  NOT_FOUND_SEGMENT,
  "bompengekalkulator",
  "bompengeselskap-kart",
  "roadmap",
  "sok",
]);

export type SlugParams = { locale: string; slug: string };

/**
 * Every published [slug] URL: page slugs (document i18n, one language each) and task slugs (one
 * per language). The same set the page resolves with PAGE_QUERY and TASK_QUERY.
 */
export function slugParams(data: SLUGS_QUERY_RESULT | null | undefined): SlugParams[] {
  const pages = (data?.pages ?? []).flatMap((p) =>
    p.slug && p.lang ? [{ locale: p.lang, slug: p.slug }] : [],
  );
  const tasks = (data?.tasks ?? []).flatMap((task) =>
    (task.slugs ?? []).flatMap((s) => (s.slug && s.lang ? [{ locale: s.lang, slug: s.slug }] : [])),
  );
  return [...pages, ...tasks];
}

/** The key the proxy looks up: «en/fees», «nb/faktura». */
export function pageKey(locale: string, slug: string): string {
  return `${locale}/${slug}`;
}

export type PathKind =
  /** The locale's front page or a fixed route: nothing to check. */
  | { kind: "route" }
  /** One segment that is not a fixed route: exists only if Sanity has the slug. */
  | { kind: "slug"; key: string }
  /** No route matches (more than one segment below the locale). */
  | { kind: "unknown" };

/**
 * Classifies the segments below the locale, as in /en/<segments> or /<segments> for nb. Slugs
 * are compared decoded, since the URL carries æ, ø, å and other letters percent-encoded.
 */
export function classifyPath(locale: string, segments: readonly string[]): PathKind {
  const parts = segments.filter(Boolean);
  if (parts.length === 0) return { kind: "route" };
  if (parts.length > 1) return { kind: "unknown" };
  const segment = decodeSegment(parts[0] ?? "");
  if (segment === null) return { kind: "unknown" };
  if (ROUTE_SEGMENTS.has(segment)) return { kind: "route" };
  return { kind: "slug", key: pageKey(locale, segment) };
}

function decodeSegment(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}
