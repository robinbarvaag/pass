import { stegaClean } from "next-sanity";
import { localePath } from "./i18n";

export type LinkTarget = {
  _type?: string | null;
  // Typegen cannot type select() on a parameter, so this arrives as unknown.
  language?: unknown;
  title?: string | null;
  slug?: string | null;
} | null;

/** URL for a page or task target from the TARGET projection in @autopass/cms/queries. */
export function hrefFor(target: LinkTarget | undefined): string | null {
  const slug = stegaClean(target?.slug);
  if (!slug) return null;
  const language = stegaClean(target?.language);
  return localePath(typeof language === "string" ? language : "nb", slug);
}

type RawLink = {
  externalUrl?: string | null;
  label?: string | null;
  description?: string | null;
  target?: LinkTarget;
};

export type ResolvedLink = { href: string; label: string; description?: string };

export function resolveLink(link: RawLink): ResolvedLink | null {
  const href = stegaClean(link.externalUrl) ?? hrefFor(link.target);
  const label = link.label ?? link.target?.title;
  if (!href || !label) return null;
  return { href, label, ...(link.description ? { description: link.description } : {}) };
}
