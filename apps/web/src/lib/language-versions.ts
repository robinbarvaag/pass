import { BASE_LANGUAGE, isLocale, LOCALES, type Locale } from "@autopass/cms/languages";
import type { LANGUAGE_VERSIONS_QUERY_RESULT } from "@autopass/cms/types";
import { localePath } from "./i18n";

// The language switcher keeps the visitor on the same page when it exists in the other language
// (PLAN §6.12). The layout cannot see the URL, so the server sends a small map of every URL to its
// versions, and the switcher looks up the current path (usePathname) in it.

/** Visible URL → its versions by language, e.g. "/tilgjengelighetserklaering" → { en: "/en/…" }. */
export type LanguageVersions = Record<string, Partial<Record<Locale, string>>>;

/** Pages that exist in every language under the same slug. */
const EVERY_LANGUAGE = ["sok"];

type Version = { lang: string | null; slug: string | null };

function group(versions: (Version | null | undefined)[], into: LanguageVersions) {
  const hrefs: Partial<Record<Locale, string>> = {};
  for (const v of versions) {
    if (v?.slug && v.lang && isLocale(v.lang)) hrefs[v.lang] ??= localePath(v.lang, v.slug);
  }
  for (const href of Object.values(hrefs)) into[href] = { ...into[href], ...hrefs };
}

export function buildLanguageVersions(
  data: LANGUAGE_VERSIONS_QUERY_RESULT | null | undefined,
): LanguageVersions {
  const map: LanguageVersions = {};
  // The home pages have no slug, so they are added directly.
  const homes = Object.fromEntries(LOCALES.map((l) => [l, localePath(l)]));
  for (const href of Object.values(homes)) map[href] = homes;
  for (const slug of EVERY_LANGUAGE) {
    group(
      LOCALES.map((lang) => ({ lang, slug })),
      map,
    );
  }
  for (const page of data?.pages ?? []) {
    group([{ lang: page.lang, slug: page.slug }, ...(page.versions ?? [])], map);
  }
  for (const task of data?.tasks ?? []) group(task.slugs ?? [], map);
  return map;
}

/**
 * The URL the visitor sees for a pathname. Bokmål lives at the root, but on the server a
 * rewritten request reports its route path (/nb/faktura), so both forms map to the same key.
 */
export function visiblePath(pathname: string | null | undefined): string {
  let path = pathname || "/";
  try {
    path = decodeURI(path);
  } catch {
    // Keep it as is.
  }
  if (path.length > 1) path = path.replace(/\/+$/, "");
  if (path === `/${BASE_LANGUAGE}`) return "/";
  if (path.startsWith(`/${BASE_LANGUAGE}/`)) return path.slice(BASE_LANGUAGE.length + 1);
  return path;
}

/** Where each language link goes from `pathname`: the same page when it exists, else that home. */
export function languageHrefs(
  versions: LanguageVersions,
  pathname: string | null | undefined,
): Record<Locale, string> {
  const here = versions[visiblePath(pathname)] ?? {};
  return Object.fromEntries(
    LOCALES.map((lang) => [lang, here[lang] ?? localePath(lang)]),
  ) as Record<Locale, string>;
}
