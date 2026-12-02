import { Paragraph } from "@digdir/designsystemet-react";
import type { ReactNode } from "react";
import type { BpsCompany } from "./bps-companies";
import { BpsFooterStrip } from "./bps-footer-strip";
import { LanguageSwitcher, type LanguageSwitcherProps } from "./language-switcher";

export type FooterLinkGroup = {
  id: string;
  heading: string;
  /** Language of `heading` when it differs from the page (WCAG 3.1.2). */
  lang?: string;
  links: { href: string; label: string; lang?: string }[];
};

export type SiteFooterLabels = {
  navigation: string;
  /** Heading over the BPS logo strip. */
  companies: string;
};

const nb: SiteFooterLabels = {
  navigation: "Bunnmeny",
  companies: "Drevet av de regionale bompengeselskapene",
};

export type SiteFooterProps = {
  about?: ReactNode;
  groups?: FooterLinkGroup[];
  privacy?: ReactNode;
  language?: LanguageSwitcherProps;
  /**
   * A ready-made language switcher, shown instead of `language`. For apps that work out the
   * links on their own (e.g. from the current URL in a client component).
   */
  languageSwitcher?: ReactNode;
  companies?: BpsCompany[];
  labels?: Partial<SiteFooterLabels>;
};

// Presentational: the app passes menus and companies from Sanity (`navigation`, `settings`).
export function SiteFooter({
  about = "autopass.no er felles informasjon om bompenger fra de regionale bompengeselskapene i AutoPASS-samarbeidet.",
  groups = [],
  privacy = "Vi bruker ikke informasjonskapsler og lagrer ikke hvem du er.",
  language,
  languageSwitcher,
  companies,
  labels,
}: SiteFooterProps) {
  const t = { ...nb, ...labels };

  return (
    <footer className="pass-footer">
      <div className="pass-container pass-footer__inner">
        {companies?.length ? <BpsFooterStrip companies={companies} heading={t.companies} /> : null}
        <div className="pass-footer__main">
          <Paragraph className="pass-footer__about">{about}</Paragraph>
          {groups.length ? (
            <nav aria-label={t.navigation} className="pass-footer__nav">
              {groups.map((group) => (
                <div key={group.id} className="pass-footer__group">
                  <h2 className="pass-footer__group-heading" lang={group.lang}>
                    {group.heading}
                  </h2>
                  <ul>
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <a href={link.href} lang={link.lang}>
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          ) : null}
        </div>
        <div className="pass-footer__bottom">
          <Paragraph data-size="sm" className="pass-footer__privacy">
            {privacy}
          </Paragraph>
          {languageSwitcher ?? (language ? <LanguageSwitcher {...language} /> : null)}
        </div>
      </div>
    </footer>
  );
}
