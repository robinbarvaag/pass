import {
  BrandMark,
  LanguageSwitcher,
  type NavGroup,
  OfficialBar,
  type PrikkenIconName,
  SiteFooter,
  SiteNavigation,
} from "@autopass/ui";
import type { ReactNode } from "react";
import { companies, footerGroups, languageHrefs, navGroups } from "./screen-data";
import "./screens.css";

export type ScreenFrameProps = {
  /** Marks the matching menu link as the current page. */
  currentHref?: string;
  children: ReactNode;
};

const GROUP_ICONS: Record<string, PrikkenIconName> = {
  faktura: "receipt",
  brikke: "tag",
  fritak: "wheelchair",
  klage: "scale",
  utenlandsk: "globe",
};

// As apps/web builds them from Sanity: the group's first link (its task) is the «Snarvei».
const menuGroups: NavGroup[] = navGroups.map(({ links, ...group }) => {
  const [shortcut, ...rest] = links;
  const icon = GROUP_ICONS[group.id];
  return {
    ...group,
    ...(icon ? { icon } : {}),
    ...(shortcut ? { shortcut } : {}),
    links: rest,
  };
});

// The site chrome as apps/web renders it: official bar, header with BrandMark and the menu
// (DSA-001 SiteNavigation), the page, and the SiteFooter with the five BPS logos. The bar, the
// header row and the page share .pass-container, so they start at one left edge.
export function ScreenFrame({ currentHref, children }: ScreenFrameProps) {
  return (
    <div className="hb-screen">
      <a className="hb-screen__skip" href="#hovedinnhold">
        Hopp til hovedinnhold
      </a>
      {/* The official bar sits inside the banner landmark, so no content is outside a landmark. */}
      <header>
        <OfficialBar link={{ href: "/svindel", label: "Slik kjenner du igjen svindel" }} />
        <div className="pass-header">
          <div className="pass-container pass-header-bar">
            <BrandMark href="/" />
            <SiteNavigation
              groups={menuGroups}
              label="Hovedmeny"
              {...(currentHref ? { currentHref } : {})}
              search={{ href: "/sok", label: "Søk" }}
              language={{
                label: "Velg språk",
                current: "Norsk",
                content: <LanguageSwitcher current="nb" hrefs={languageHrefs} label="Velg språk" />,
              }}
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
