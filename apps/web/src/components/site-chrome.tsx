import { isLocale, LOCALES } from "@autopass/cms/languages";
import { cachedSanity, type DynamicFetchOptions, getDynamicFetchOptions } from "@autopass/cms/live";
import { NAVIGATION_QUERY, SETTINGS_QUERY } from "@autopass/cms/queries";
import {
  bpsCompanies,
  type FooterLinkGroup,
  SiteFooter as FooterPattern,
  type NavGroup,
  OfficialBar,
  type SiteLanguage,
  SiteNavigation,
} from "@autopass/ui";
import NextLink from "next/link";
import { stegaClean } from "next-sanity";
import { fallbackLang, localePath, t } from "@/lib/i18n";
import { type ResolvedLink, resolveLink } from "@/lib/links";
import { Notices } from "./notices";

function links<T extends Parameters<typeof resolveLink>[0] & { _key: string }>(
  items: T[] | null | undefined,
): (ResolvedLink & { key: string })[] {
  return (items ?? []).flatMap((item) => {
    const link = resolveLink(item);
    return link ? [{ ...link, key: item._key }] : [];
  });
}

export async function SiteHeader({ locale, ...opts }: { locale: string } & DynamicFetchOptions) {
  const s = t(locale);
  const [{ data: settings }, { data: nav }] = await Promise.all([
    cachedSanity({ query: SETTINGS_QUERY, params: { lang: locale }, ...opts }),
    cachedSanity({ query: NAVIGATION_QUERY, params: { lang: locale }, ...opts }),
  ]);

  const groups: NavGroup[] = (nav?.primary ?? []).map((g) => ({
    id: stegaClean(g.groupId) ?? g._key,
    label: g.label ?? "",
    links: links(g.links).map(({ key: _key, ...link }) => link),
  }));
  const toolbar = links(nav?.toolbar);

  const fraudHref = stegaClean(settings?.fraudLinkHref);

  // One banner landmark holds the official bar, the header and site-wide notices, so no content
  // sits outside a landmark (axe «region»).
  return (
    <header className="site-banner" lang={fallbackLang(locale)}>
      <OfficialBar
        {...(settings?.officialLine ? { text: settings.officialLine } : {})}
        {...(fraudHref && settings?.fraudLinkLabel
          ? { link: { href: fraudHref, label: settings.fraudLinkLabel } }
          : {})}
      />
      <div className="site-header">
        <div className="site-container">
          <NextLink href={localePath(locale)} className="site-logo" aria-label={s.home}>
            <b>auto</b>
            <span>PASS</span>
          </NextLink>
          <SiteNavigation
            groups={groups}
            label={s.mainMenu}
            labels={{ menu: s.menu, close: s.close }}
            actions={toolbar.map((link) => (
              <NextLink key={link.key} href={link.href} className="ds-link">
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
  const [{ data: nav }, { data: settings }] = await Promise.all([
    cachedSanity({ query: NAVIGATION_QUERY, params: { lang: locale }, ...opts }),
    cachedSanity({ query: SETTINGS_QUERY, params: { lang: locale }, ...opts }),
  ]);
  const groups: FooterLinkGroup[] = (nav?.footer ?? []).flatMap((group) => {
    const groupLinks = links(group.links).map(({ href, label }) => ({ href, label }));
    if (!groupLinks.length) return [];
    return [{ id: group._key, heading: group.label ?? "", links: groupLinks }];
  });
  const current: SiteLanguage = isLocale(locale) ? locale : "nb";
  // Every locale has a home page; deeper pages pick their own hrefs later (only translated ones).
  const hrefs = Object.fromEntries(LOCALES.map((code) => [code, localePath(code)]));

  const footer = (
    <FooterPattern
      about={s.footerAbout}
      groups={groups}
      privacy={settings?.privacyLine ?? s.footerPrivacy}
      language={{ current, hrefs, label: s.languages }}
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
