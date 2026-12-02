import { stegaClean } from "next-sanity";
import { localePath } from "./i18n";
import { langOf } from "./lang";

export type LinkTarget = {
  _type?: string | null;
  // Typegen cannot type select() on a parameter, so these arrive as unknown.
  language?: unknown;
  title?: string | null;
  titleLang?: unknown;
  slug?: string | null;
} | null;

/** URL for a page or task target from the TARGET projection in @autopass/cms/queries. */
export function hrefFor(target: LinkTarget | undefined): string | null {
  const slug = stegaClean(target?.slug);
  if (!slug) return null;
  const language = stegaClean(target?.language);
  return localePath(typeof language === "string" ? language : "nb", slug);
}

/** Heading text → anchor id, the same way headings in rich text get their ids. */
export function anchorSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** hrefFor() plus an optional anchor (a heading's text); the home page when there is no target. */
export function withAnchor(href: string | null, anchor: string | null | undefined): string {
  if (!href) return "/";
  const clean = stegaClean(anchor);
  const id = clean ? anchorSlug(clean) : "";
  return id ? `${href}#${id}` : href;
}

/** An app page from navLink.route («bompengekalkulator»), in the visitor's language. */
function routeHref(route: unknown, lang: unknown): string | null {
  const path = stegaClean(route);
  if (typeof path !== "string" || !/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(path)) return null;
  const locale = stegaClean(lang);
  return localePath(typeof locale === "string" ? locale : "nb", path);
}

type RawLink = {
  externalUrl?: string | null;
  route?: string | null;
  /** The visitor's language for a route link (null otherwise); typed unknown like target.language. */
  routeLang?: unknown;
  label?: string | null;
  labelLang?: unknown;
  description?: string | null;
  descriptionLang?: unknown;
  target?: LinkTarget;
};

export type ResolvedLink = {
  href: string;
  label: string;
  /** The language the label is written in, when the query says (nb when it fell back). */
  labelLang?: string;
  description?: string;
  descriptionLang?: string;
};

export function resolveLink(link: RawLink): ResolvedLink | null {
  const href =
    stegaClean(link.externalUrl) ??
    (link.route ? routeHref(link.route, link.routeLang) : null) ??
    hrefFor(link.target);
  // An own label wins; otherwise the target's title, in the target's language.
  const label = link.label ?? link.target?.title;
  if (!href || !label) return null;
  const labelLang = langOf(link.label ? link.labelLang : link.target?.titleLang);
  const descriptionLang = link.description ? langOf(link.descriptionLang) : undefined;
  return {
    href,
    label,
    ...(labelLang ? { labelLang } : {}),
    ...(link.description ? { description: link.description } : {}),
    ...(descriptionLang ? { descriptionLang } : {}),
  };
}
