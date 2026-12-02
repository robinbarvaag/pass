import { isLocale } from "@autopass/cms/languages";
import { cachedSanity, type DynamicFetchOptions, getDynamicFetchOptions } from "@autopass/cms/live";
import { LANGUAGE_VERSIONS_QUERY, NAVIGATION_QUERY, SETTINGS_QUERY } from "@autopass/cms/queries";
import {
  bpsCompanies,
  type FooterLinkGroup,
  SiteFooter as FooterPattern,
  type NavGroup,
  type NavLink,
  OfficialBar,
  type SiteLanguage,
  SiteNavigation,
} from "@autopass/ui";
import NextLink from "next/link";
import { stegaClean } from "next-sanity";
import { fallbackLang, localePath, t } from "@/lib/i18n";
import { chromeLang, langMark } from "@/lib/lang";
import { buildLanguageVersions } from "@/lib/language-versions";
import { type ResolvedLink, resolveLink } from "@/lib/links";
import { Notices } from "./notices";
import { PageLanguageSwitcher } from "./page-language-switcher";

// Language of parts (WCAG 3.1.2): the chrome is written in chromeLang(locale), and every Sanity
// text that fell back to nb (or was translated where the interface strings were not) names its
// own language. SiteNavigation and SiteFooter put `lang` on menu items themselves (the menu
// panels and drawer render in a portal, so a wrapper here cannot mark them).
type Lang = { lang?: string };
type ChromeLink = NavLink & Lang & { descriptionLang?: string };
type ChromeGroup = NavGroup & Lang & { links: ChromeLink[] };
type ChromeFooterGroup = FooterLinkGroup &
  Lang & { links: (FooterLinkGroup["links"][number] & Lang)[] };

const withLang = (lang: string | undefined): Lang => (lang ? { lang } : {});

function links<T extends Parameters<typeof resolveLink>[0] & { _key: string }>(
  items: T[] | null | undefined,
  around: string,
): (ChromeLink & { key: string })[] {
  return (items ?? []).flatMap((item) => {
    const link = resolveLink(item);
    return link ? [{ ...chromeLink(link, around), key: item._key }] : [];
  });
}

function chromeLink(link: ResolvedLink, around: string): ChromeLink {
  const descriptionLang = langMark(link.descriptionLang, around);
  return {
    href: link.href,
    label: link.label,
    ...withLang(langMark(link.labelLang, around)),
    ...(link.description ? { description: link.description } : {}),
    ...(descriptionLang ? { descriptionLang } : {}),
  };
}

export async function SiteHeader({ locale, ...opts }: { locale: string } & DynamicFetchOptions) {
  const s = t(locale);
  const [{ data: settings }, { data: nav }] = await Promise.all([
    cachedSanity({ query: SETTINGS_QUERY, params: { lang: locale }, ...opts }),
    cachedSanity({ query: NAVIGATION_QUERY, params: { lang: locale }, ...opts }),
  ]);
  const around = chromeLang(locale);

  const groups: ChromeGroup[] = (nav?.primary ?? []).map((g) => ({
    id: stegaClean(g.groupId) ?? g._key,
    label: g.label ?? "",
    ...withLang(g.label ? langMark(g.labelLang, around) : undefined),
    links: links(g.links, around).map(({ key: _key, ...link }) => link),
  }));
  const toolbar = links(nav?.toolbar, around);

  const fraudHref = stegaClean(settings?.fraudLinkHref);
  const fraudLink =
    fraudHref && settings?.fraudLinkLabel
      ? { href: fraudHref, label: settings.fraudLinkLabel }
      : null;
  // OfficialBar takes plain strings and holds nothing else, so a wrapper marks its language.
  // Without settings it shows its own bokmål defaults. The line is the main text: if an editor
  // has translated only one of the two, the wrapper follows the line.
  const barLang = langMark(settings?.officialLine ? settings.officialLineLang : "nb", around);
  const bar = (
    <OfficialBar
      {...(settings?.officialLine ? { text: settings.officialLine } : {})}
      {...(fraudLink ? { link: fraudLink } : {})}
    />
  );

  // One banner landmark holds the official bar, the header and site-wide notices, so no content
  // sits outside a landmark (axe «region»).
  return (
    <header className="site-banner" lang={fallbackLang(locale)}>
      {barLang ? <div lang={barLang}>{bar}</div> : bar}
      <div className="site-header">
        <div className="site-container pass-header-bar">
          <NextLink href={localePath(locale)} className="site-logo" aria-label={s.home}>
            <b>auto</b>
            <span>PASS</span>
          </NextLink>
          <SiteNavigation
            groups={groups}
            label={s.mainMenu}
            labels={{ menu: s.menu, close: s.close }}
            {...withLang(fallbackLang(locale))}
            search={{ href: localePath(locale, "sok"), label: s.search }}
            // The toolbar («Hvem skal jeg kontakte?») is a small navy pill, as in the canvas.
            actions={toolbar.map((link) => (
              <NextLink
                key={link.key}
                href={link.href}
                className="ds-button"
                data-size="sm"
                lang={link.lang}
              >
                {link.label}
              </NextLink>
            ))}
          />
        </div>
      </div>
      <Notices locale={locale} where={{ placement: "global" }} {...opts} />
    </header>
  );
}

export async function DynamicSiteHeader({ locale }: { locale: string }) {
  const opts = await getDynamicFetchOptions();
  return <SiteHeader locale={locale} {...opts} />;
}

export async function SiteFooter({ locale, ...opts }: { locale: string } & DynamicFetchOptions) {
  const s = t(locale);
  const [{ data: nav }, { data: settings }, { data: versionData }] = await Promise.all([
    cachedSanity({ query: NAVIGATION_QUERY, params: { lang: locale }, ...opts }),
    cachedSanity({ query: SETTINGS_QUERY, params: { lang: locale }, ...opts }),
    cachedSanity({ query: LANGUAGE_VERSIONS_QUERY, params: {}, ...opts }),
  ]);
  const around = chromeLang(locale);
  const groups: ChromeFooterGroup[] = (nav?.footer ?? []).flatMap((group) => {
    const groupLinks = links(group.links, around).map(({ href, label, lang }) => ({
      href,
      label,
      ...withLang(lang),
    }));
    if (!groupLinks.length) return [];
    return [
      {
        id: group._key,
        heading: group.label ?? "",
        ...withLang(group.label ? langMark(group.labelLang, around) : undefined),
        links: groupLinks,
      },
    ];
  });
  const current: SiteLanguage = isLocale(locale) ? locale : "nb";
  // Each language link opens this page in that language when it is translated, else that
  // language's home page. The switcher reads the path itself. No <Suspense> around it: a
  // boundary would stream the links in hidden on dynamic routes, so without JavaScript the
  // footer would show the fallback (P5).
  const versions = buildLanguageVersions(versionData ? stegaClean(versionData) : null);
  const privacyLang = settings?.privacyLine
    ? langMark(settings.privacyLineLang, around)
    : undefined;
  const privacy = settings?.privacyLine ?? s.footerPrivacy;

  const footer = (
    <FooterPattern
      about={s.footerAbout}
      groups={groups}
      privacy={privacyLang ? <span lang={privacyLang}>{privacy}</span> : privacy}
      languageSwitcher={
        <PageLanguageSwitcher current={current} label={s.languages} versions={versions} />
      }
      companies={bpsCompanies("/brand/bps")}
      labels={{ navigation: s.footerNav, companies: s.companiesHeading }}
    />
  );
  const lang = fallbackLang(locale);
  return lang ? <div lang={lang}>{footer}</div> : footer;
}

export async function DynamicSiteFooter({ locale }: { locale: string }) {
  const opts = await getDynamicFetchOptions();
  return <SiteFooter locale={locale} {...opts} />;
}
