import { isLocale } from "@autopass/cms/languages";
import { cachedSanity, type DynamicFetchOptions, getDynamicFetchOptions } from "@autopass/cms/live";
import { LANGUAGE_VERSIONS_QUERY, NAVIGATION_QUERY, SETTINGS_QUERY } from "@autopass/cms/queries";
import {
  BrandMark,
  bpsCompanies,
  type FooterLinkGroup,
  SiteFooter as FooterPattern,
  type NavGroup,
  type NavLink,
  OfficialBar,
  type PrikkenIconName,
  SITE_LANGUAGES,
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

// The Prikken icon for each menu group (by groupId in the navigation singleton).
const GROUP_ICONS: Record<string, PrikkenIconName> = {
  "faktura-og-betaling": "receipt",
  "brikke-og-avtale": "tag",
  "fritak-og-rabatter": "wheelchair",
  klage: "scale",
  "utenlandsk-bilist": "globe",
};

type NavItem = Parameters<typeof resolveLink>[0] & { target?: { _type?: string | null } | null };

// Rett vei: the group's first task link is its «Snarvei»; the other links follow it.
function menuGroup(
  g: { _key: string; groupId?: string | null; label?: string | null; labelLang?: unknown },
  items: NavItem[] | null | undefined,
  around: string,
): ChromeGroup {
  const id = stegaClean(g.groupId) ?? g._key;
  const resolved = (items ?? []).flatMap((item) => {
    const link = resolveLink(item);
    return link
      ? [{ link: chromeLink(link, around), task: stegaClean(item.target?._type) === "task" }]
      : [];
  });
  const at = resolved.findIndex((r) => r.task);
  const shortcut = resolved[at]?.link;
  const icon = GROUP_ICONS[id];
  return {
    id,
    label: g.label ?? "",
    ...withLang(g.label ? langMark(g.labelLang, around) : undefined),
    ...(icon ? { icon } : {}),
    ...(shortcut ? { shortcut } : {}),
    links: resolved.filter((_, n) => n !== at).map((r) => r.link),
  };
}

export async function SiteHeader({ locale, ...opts }: { locale: string } & DynamicFetchOptions) {
  const s = t(locale);
  const [{ data: settings }, { data: nav }, { data: versionData }] = await Promise.all([
    cachedSanity({ query: SETTINGS_QUERY, params: { lang: locale }, ...opts }),
    cachedSanity({ query: NAVIGATION_QUERY, params: { lang: locale }, ...opts }),
    cachedSanity({ query: LANGUAGE_VERSIONS_QUERY, params: {}, ...opts }),
  ]);
  const around = chromeLang(locale);

  const groups: ChromeGroup[] = (nav?.primary ?? []).map((g) => menuGroup(g, g.links, around));
  const toolbar = links(nav?.toolbar, around);

  const current: SiteLanguage = isLocale(locale) ? locale : "nb";
  const currentName = SITE_LANGUAGES.find((l) => l.code === current)?.nativeName ?? "Norsk";
  const versions = buildLanguageVersions(versionData ? stegaClean(versionData) : null);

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
  // sits outside a landmark (axe «region»). All three share .pass-container with the page.
  return (
    <header className="site-banner" lang={fallbackLang(locale)}>
      {barLang ? <div lang={barLang}>{bar}</div> : bar}
      <div className="pass-header">
        <div className="pass-container pass-header-bar">
          <BrandMark
            href={localePath(locale)}
            homeLabel={s.homeLabel}
            tagline={s.companiesHeading}
          />
          <SiteNavigation
            groups={groups}
            label={s.mainMenu}
            labels={{ menu: s.menu, close: s.close, shortcut: s.shortcut }}
            {...withLang(fallbackLang(locale))}
            search={{ href: localePath(locale, "sok"), label: s.search }}
            language={{
              label: s.languageList,
              current: currentName,
              ...(current !== around ? { currentLang: current } : {}),
              content: (
                <PageLanguageSwitcher
                  current={current}
                  label={s.languageList}
                  versions={versions}
                />
              ),
            }}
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
