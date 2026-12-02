import { stegaClean } from "next-sanity";
import { fallbackLang } from "./i18n";

// Language of parts (WCAG 3.1.2). The interface strings exist in every site language, but Sanity
// texts fall back to nb when untranslated. Each part whose language differs from the text around
// it gets its own lang attribute; the queries say which language a text is in ("<field>Lang").

const LANG_TAG = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;

/** The language a text is written in, from a query field like `headingLang` (stega removed). */
export function langOf(value: unknown): string | undefined {
  const lang = stegaClean(value);
  return typeof lang === "string" && LANG_TAG.test(lang) ? lang : undefined;
}

/**
 * The language the site chrome is written in on this locale: the locale itself (every locale has
 * its own interface strings), or nb for anything that is not a locale. Chrome containers carry
 * `lang={fallbackLang(locale)}`, which is then empty.
 */
export function chromeLang(locale: string): string {
  return fallbackLang(locale) ?? locale;
}

/** `lang` for a text in `value` placed inside text in `around`; undefined when they agree. */
export function langMark(value: unknown, around: string): string | undefined {
  const lang = langOf(value);
  return lang && lang !== around ? lang : undefined;
}
