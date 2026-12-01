import { cachedSanity, type DynamicFetchOptions, getDynamicFetchOptions } from "@autopass/cms/live";
import { NAVIGATION_QUERY, SETTINGS_QUERY } from "@autopass/cms/queries";
import { type NavGroup, OfficialBar, SiteNavigation } from "@autopass/ui";
import NextLink from "next/link";
import { stegaClean } from "next-sanity";
import { localePath, t } from "@/lib/i18n";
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

  return (
    <>
      <OfficialBar
        {...(settings?.officialLine ? { text: settings.officialLine } : {})}
        {...(settings?.fraudLinkHref && settings.fraudLinkLabel
          ? { link: { href: settings.fraudLinkHref, label: settings.fraudLinkLabel } }
          : {})}
      />
      <header className="site-header">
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
      </header>
      <Notices locale={locale} where={{ placement: "global" }} {...opts} />
    </>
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
  return (
    <footer className="site-footer">
      <div className="site-container">
        <p>{s.footerAbout}</p>
        {(nav?.footer ?? []).map((group) => (
          <nav key={group._key} aria-label={group.label ?? undefined}>
            <ul>
              {links(group.links).map((link) => (
                <li key={link.key}>
                  <NextLink href={link.href}>{link.label}</NextLink>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        {settings?.privacyLine ? <p>{settings.privacyLine}</p> : null}
      </div>
    </footer>
  );
}

export async function DynamicSiteFooter({ locale }: { locale: string }) {
  const opts = await getDynamicFetchOptions();
  return <SiteFooter locale={locale} {...opts} />;
}
