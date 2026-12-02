// Loads the translations in content/autopass-no/i18n (en, es, de, pl next to the nb source).
// Pure: reads files, no network, no env. The copy is machine translated and not yet reviewed
// («KI-oversatt, ikke kvalitetssikret»).
//
//   i18n/tasks.json             task slug, title, description and synonyms per language
//   i18n/fields.json            home, menu, settings, fraud notice, actors, fritak types, rules
//   i18n/glossary.json          the glossary (seeded as glossaryTerm, mirrored in docs/oversettelse)
//   i18n/pages/<lang>/<slug>.json  a reference page in <lang>; <slug> is the source page's file name
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Section } from "./markdown";

/** The languages content is translated into. Same order as LANGS in @autopass/cms/languages. */
export const TARGET_LOCALES = ["en", "es", "de", "pl"] as const;
export type TargetLocale = (typeof TARGET_LOCALES)[number];
export const ALL_LOCALES = ["nb", ...TARGET_LOCALES] as const;

/** One text in some of the target languages. A missing language falls back to nb on the site. */
export type Translations = Partial<Record<TargetLocale, string>>;

export type TaskTranslation = {
  slug: string;
  title: string;
  description: string;
  synonyms: string[];
};

export type PageTranslation = {
  slug: string;
  title: string;
  lead: string | null;
  sections: Section[];
  /** Same order and length as the source page's contacts. name only where the source has no actor. */
  contacts: { name?: string; role: string }[];
};

export type FieldsJson = {
  home: { heading: Translations; intro: Translations };
  navGroups: Record<string, Translations>;
  calculator: { label: Translations; description: Translations };
  regionMap: { label: Translations; description: Translations };
  settings: { officialLine: Translations; fraudLinkLabel: Translations; privacyLine: Translations };
  notice: { title: Translations; body: Translations };
  actorNotes: Record<string, Translations>;
  needs: Record<string, Translations>;
  fritak: Record<string, { title: Translations; eligibility?: Translations[] }>;
  rules: Record<string, { title: Translations; text: Translations }>;
};

export type GlossaryEntry = {
  nb: string;
  keep?: boolean;
  note?: string;
} & Translations;

export type I18nContent = {
  tasks: Record<string, Partial<Record<TargetLocale, TaskTranslation>>>;
  fields: FieldsJson;
  glossary: GlossaryEntry[];
  /** Source page file name (slug) → its translations by language. */
  pages: Map<string, Partial<Record<TargetLocale, PageTranslation>>>;
};

const EMPTY_FIELDS: FieldsJson = {
  home: { heading: {}, intro: {} },
  navGroups: {},
  calculator: { label: {}, description: {} },
  regionMap: { label: {}, description: {} },
  settings: { officialLine: {}, fraudLinkLabel: {}, privacyLine: {} },
  notice: { title: {}, body: {} },
  actorNotes: {},
  needs: {},
  fritak: {},
  rules: {},
};

export const EMPTY_I18N: I18nContent = {
  tasks: {},
  fields: EMPTY_FIELDS,
  glossary: [],
  pages: new Map(),
};

export function isTargetLocale(value: string): value is TargetLocale {
  return (TARGET_LOCALES as readonly string[]).includes(value);
}

/** Reads <contentDir>/i18n. A content folder without one gives nb only. */
export function loadI18n(contentDir: string): I18nContent {
  const dir = path.join(contentDir, "i18n");
  if (!existsSync(dir)) return EMPTY_I18N;
  const read = <T>(file: string): T => JSON.parse(readFileSync(path.join(dir, file), "utf8")) as T;
  const pages = new Map<string, Partial<Record<TargetLocale, PageTranslation>>>();
  const pagesDir = path.join(dir, "pages");
  if (existsSync(pagesDir)) {
    for (const lang of readdirSync(pagesDir).sort()) {
      if (!isTargetLocale(lang)) throw new Error(`Ukjent språkmappe i i18n/pages: ${lang}`);
      for (const file of readdirSync(path.join(pagesDir, lang)).sort()) {
        if (!file.endsWith(".json")) continue;
        const slug = file.slice(0, -".json".length);
        const entry = pages.get(slug) ?? {};
        entry[lang] = read<PageTranslation>(path.join("pages", lang, file));
        pages.set(slug, entry);
      }
    }
  }
  return {
    tasks: read<{ tasks: I18nContent["tasks"] }>("tasks.json").tasks,
    fields: { ...EMPTY_FIELDS, ...read<Partial<FieldsJson>>("fields.json") },
    glossary: read<{ terms: GlossaryEntry[] }>("glossary.json").terms,
    pages,
  };
}
