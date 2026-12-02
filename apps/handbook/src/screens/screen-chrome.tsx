import { OfficialBar, SiteFooter, SiteNavigation } from "@autopass/ui";
import type { ReactNode } from "react";
import { brand, companies, footerGroups, languageHrefs, navGroups } from "./screen-data";
import "./screens.css";

export type ScreenFrameProps = {
  /** Marks the matching menu link as the current page. */
  currentHref?: string;
  children: ReactNode;
};

// The site chrome as apps/web renders it: official bar, header with the AutoPASS mark and the
// menu (DSA-001 SiteNavigation), the page, and the SiteFooter with the five BPS logos.
export function ScreenFrame({ currentHref, children }: ScreenFrameProps) {
  return (
    <div className="hb-screen">
      <a className="hb-screen__skip" href="#hovedinnhold">
        Hopp til hovedinnhold
      </a>
      {/* The official bar sits inside the banner landmark, so no content is outside a landmark. */}
      <header>
        <OfficialBar link={{ href: "/svindel", label: "Slik kjenner du igjen svindel" }} />
        <div className="hb-screen__header">
          <div className="hb-screen__container hb-screen__header-row pass-header-bar">
            <a href="/" className="hb-screen__logo">
              <img src={brand.autopass} alt="" width={28} height={45} />
              {/* Ordbildet as on the site: bold «auto», thin spaced «PASS». */}
              <span className="hb-screen__wordmark">
                <b>auto</b>
                <span>PASS</span>
              </span>
              <span className="ds-sr-only">, til forsiden</span>
            </a>
            <SiteNavigation
              groups={navGroups}
              label="Hovedmeny"
              {...(currentHref ? { currentHref } : {})}
              search={{ href: "/sok", label: "Søk" }}
              actions={
                <a href="/kontakt" className="ds-button" data-size="sm">
                  Hvem skal jeg kontakte?
                </a>
              }
            />
          </div>
        </div>
      </header>
      <main id="hovedinnhold" tabIndex={-1} className="hb-screen__main">
        {children}
      </main>
      <SiteFooter
        about="autopass.no er felles nettsted for de regionale bompengeselskapene."
        groups={footerGroups}
        language={{ current: "nb", hrefs: languageHrefs }}
        companies={companies}
      />
    </div>
  );
}
