import { Paragraph } from "@digdir/designsystemet-react";
import type { ReactNode } from "react";
import type { BpsCompany } from "./bps-companies";
import { BpsFooterStrip } from "./bps-footer-strip";
import { LanguageSwitcher, type LanguageSwitcherProps } from "./language-switcher";

export type FooterLinkGroup = {
  id: string;
  heading: string;
  links: { href: string; label: string }[];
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
  companies?: BpsCompany[];
  labels?: Partial<SiteFooterLabels>;
};

// Presentational: the app passes menus and companies from Sanity (`navigation`, `settings`).
export function SiteFooter({
  about = "autopass.no er felles informasjon om bompenger fra de regionale bompengeselskapene i AutoPASS-samarbeidet.",
  groups = [],
  privacy = "Vi bruker ikke informasjonskapsler og lagrer ikke hvem du er.",
  language,
  companies,
  labels,
}: SiteFooterProps) {
  const t = { ...nb, ...labels };

  return (
    <footer className="pass-footer">
      <div className="pass-footer__inner">
        {companies?.length ? <BpsFooterStrip companies={companies} heading={t.companies} /> : null}
        <div className="pass-footer__main">
          <Paragraph className="pass-footer__about">{about}</Paragraph>
          {groups.length ? (
            <nav aria-label={t.navigation} className="pass-footer__nav">
              {groups.map((group) => (
                <div key={group.id} className="pass-footer__group">
                  <h2 className="pass-footer__group-heading">{group.heading}</h2>
                  <ul>
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <a href={link.href}>{link.label}</a>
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
          {language ? <LanguageSwitcher {...language} /> : null}
        </div>
      </div>
    </footer>
  );
}
