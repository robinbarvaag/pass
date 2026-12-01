// Content languages (K26). nb is always the source. No Sanity imports: shared by schema,
// queries, the seed script and Next.

type LanguageConfig = {
  id: string;
  title: string;
  nativeName: string;
  /** Style instructions for AI translation into this language (form of address, conventions). */
  translationNote?: string;
};

// Adding a language: add it here (and UI strings in apps/web). Studio, the site, the «Oversett»
// action and the translation route all read this list.
export const LANGS = [
  { id: "nb", title: "Bokmål", nativeName: "Norsk bokmål" },
  {
    id: "en",
    title: "English",
    nativeName: "English",
    translationNote: 'Address the reader as "you".',
  },
  {
    id: "es",
    title: "Español",
    nativeName: "Español",
    translationNote: 'Address the reader formally with "usted".',
  },
  {
    id: "de",
    title: "Deutsch",
    nativeName: "Deutsch",
    translationNote: 'Address the reader formally with "Sie".',
  },
  {
    id: "pl",
    title: "Polski",
    nativeName: "Polski",
    translationNote:
      'Use second-person imperative forms as Polish public service websites do ("sprawdź", "zapłać").',
  },
] as const satisfies readonly LanguageConfig[];

export type Locale = (typeof LANGS)[number]["id"];

export const BASE_LANGUAGE: Locale = "nb";
export const LOCALES: readonly Locale[] = LANGS.map((l) => l.id);

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Languages content is translated into: every configured language except the source. */
export const TARGET_LANGS: readonly LanguageConfig[] = LANGS.filter((l) => l.id !== BASE_LANGUAGE);

/** Document-level i18n: one document per language, linked by translation.metadata. */
export const DOC_I18N_TYPES = ["page", "notice"] as const;

/** Field-level i18n: internationalized arrays inside one document. */
export const FIELD_I18N_TYPES = [
  "task",
  "actor",
  "fritakType",
  "rule",
  "home",
  "navigation",
  "settings",
  "glossaryTerm",
] as const;

export type I18nValue<T = string> = { _key: string; language: string; value?: T };

/** Pick a language from an internationalized array, falling back to nb. */
export function pickLang<T = string>(
  value: readonly I18nValue<T>[] | null | undefined,
  locale: string = BASE_LANGUAGE,
): T | undefined {
  if (!Array.isArray(value)) return undefined;
  return (
    value.find((v) => v?.language === locale)?.value ??
    value.find((v) => v?.language === BASE_LANGUAGE)?.value
  );
}

/** Languages with a non-empty value. */
export function filledLangs(value: readonly I18nValue<unknown>[] | null | undefined): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v) => v?.value !== undefined && v.value !== null && v.value !== "")
    .map((v) => v.language);
}
