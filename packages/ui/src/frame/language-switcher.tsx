import { CheckmarkIcon } from "@navikt/aksel-icons";

export type SiteLanguage = "nb" | "en" | "es" | "de" | "pl";

export const SITE_LANGUAGES: { code: SiteLanguage; nativeName: string }[] = [
  { code: "nb", nativeName: "Norsk" },
  { code: "en", nativeName: "English" },
  { code: "es", nativeName: "Español" },
  { code: "de", nativeName: "Deutsch" },
  { code: "pl", nativeName: "Polski" },
];

export type LanguageSwitcherProps = {
  current: SiteLanguage;
  /** Where each language version of this page lives, e.g. { en: "/en/invoice" }. */
  hrefs: Partial<Record<SiteLanguage, string>>;
  /** Landmark name. Bilingual so it is understood before switching. */
  label?: string;
  variant?: "inline" | "stacked";
};

// Plain links, one per language. Names are written in their own language and marked with lang,
// so screen readers pronounce them right; hreflang tells where the link goes. Languages without
// a translation of this page are left out rather than sending the user to a dead end (P6).
export function LanguageSwitcher({
  current,
  hrefs,
  label = "Språk / Language",
  variant = "inline",
}: LanguageSwitcherProps) {
  const languages = SITE_LANGUAGES.filter(({ code }) => code === current || hrefs[code]);

  return (
    <nav aria-label={label} className="pass-lang" data-variant={variant}>
      <ul className="pass-lang__list">
        {languages.map(({ code, nativeName }) => {
          const isCurrent = code === current;
          return (
            <li key={code}>
              <a
                href={hrefs[code] ?? "#"}
                lang={code}
                hrefLang={code}
                aria-current={isCurrent ? "true" : undefined}
                className="pass-lang__link"
              >
                {isCurrent ? <CheckmarkIcon aria-hidden className="pass-lang__check" /> : null}
                {nativeName}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
