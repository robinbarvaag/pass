"use client";

import {
  ArrowRightIcon,
  ChevronDownIcon,
  GlobeIcon,
  MagnifyingGlassIcon,
  MenuHamburgerIcon,
  XMarkIcon,
} from "@navikt/aksel-icons";
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/react/drawer";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@ui-sdk/react/navigation-menu";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@ui-sdk/react/popover";
import { type ReactNode, useId, useSyncExternalStore } from "react";
import { PrikkenIcon, type PrikkenIconName } from "../../patterns/prikken-icon";

export type NavLink = {
  href: string;
  label: string;
  description?: string;
  /** Language of `label` when it differs from the page (WCAG 3.1.2). */
  lang?: string;
  /** Language of `description` when it differs from the page. */
  descriptionLang?: string;
};

export type NavGroup = {
  id: string;
  label: string;
  links: NavLink[];
  lang?: string;
  /** Prikken icon beside the group in its panel and in the mobile menu. */
  icon?: PrikkenIconName;
  /** The group's task, shown first and highlighted as «Snarvei» (Rett vei: task first). */
  shortcut?: NavLink;
};

export type SiteNavigationLanguage = {
  /** Names the language list, e.g. «Velg språk». */
  label: string;
  /** The current language in its own name, e.g. «Norsk». */
  current: string;
  /** Language of `current` when it differs from the page. */
  currentLang?: string;
  /** The language links (LanguageSwitcher). Plain links, so the list also works without JS. */
  content: ReactNode;
};

export type SiteNavigationProps = {
  groups: NavGroup[];
  currentHref?: string;
  label?: string;
  labels?: { menu?: string; close?: string; shortcut?: string };
  /** Always visible, like «Hvem skal jeg kontakte?» as a small navy pill. */
  actions?: ReactNode;
  /** The search page, with a magnifier, e.g. { href: "/sok", label: "Søk" }. */
  search?: { href: string; label: string };
  /** The language pill («Norsk») and the list it opens. */
  language?: SiteNavigationLanguage;
  /**
   * Language of the component's own strings (`label`, `labels`) when it differs from the page.
   * The drawer and the menu panels render in the top layer, outside the header's layout, but
   * they stay in the header's DOM and inherit its `lang` too; this sets it on them explicitly.
   */
  lang?: string;
};

const noSubscribe = () => () => {};

// False on the server and during hydration, true once React runs in the browser. Until then (and
// without JavaScript) the menu is plain <details> and links, so it always works (PE).
function useEnhanced() {
  return useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
}

type LinkPart = (props: {
  link: NavLink;
  className: string;
  current: boolean;
  children: ReactNode;
}) => ReactNode;

const PlainLink: LinkPart = ({ link, className, current, children }) => (
  <a href={link.href} className={className} aria-current={current ? "page" : undefined}>
    {children}
  </a>
);

const MenuLink: LinkPart = ({ link, className, current, children }) => (
  <NavigationMenuLink href={link.href} className={className} current={current}>
    {children}
  </NavigationMenuLink>
);

function LinkText({ link }: { link: NavLink }) {
  return (
    <>
      <span className="pass-nav__link-label" lang={link.lang}>
        {link.label}
      </span>
      {link.description ? (
        <span className="pass-nav__link-hint" lang={link.descriptionLang}>
          {link.description}
        </span>
      ) : null}
    </>
  );
}

function Shortcut({
  link,
  eyebrow,
  current,
  Link,
}: {
  link: NavLink;
  eyebrow: string;
  current: boolean;
  Link: LinkPart;
}) {
  return (
    <Link link={link} className="pass-nav__shortcut" current={current}>
      <span className="pass-nav__shortcut-eyebrow">{eyebrow}</span>
      <span className="pass-nav__shortcut-label" lang={link.lang}>
        {link.label}
      </span>
      <ArrowRightIcon aria-hidden className="pass-nav__shortcut-arrow" />
    </Link>
  );
}

// The desktop panel for one group: the group and its «Snarvei» to the task on the left, the
// other links with their hints on the right.
function Panel({
  group,
  currentHref,
  eyebrow,
  Link,
}: {
  group: NavGroup;
  currentHref: string | undefined;
  eyebrow: string;
  Link: LinkPart;
}) {
  return (
    <div className="pass-nav__panel" data-single={group.links.length ? undefined : ""}>
      <div className="pass-nav__panel-intro">
        {group.icon ? (
          <span className="pass-nav__panel-icon">
            <PrikkenIcon name={group.icon} size="2rem" />
          </span>
        ) : null}
        <p className="pass-nav__panel-title" lang={group.lang}>
          {group.label}
        </p>
        {group.shortcut ? (
          <Shortcut
            link={group.shortcut}
            eyebrow={eyebrow}
            current={group.shortcut.href === currentHref}
            Link={Link}
          />
        ) : null}
      </div>
      {group.links.length ? (
        <ul className="pass-nav__links">
          {group.links.map((link) => (
            <li key={link.href}>
              <Link link={link} className="pass-nav__link" current={link.href === currentHref}>
                <LinkText link={link} />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

// Every group as a section with a heading: the mobile drawer, and the «Meny» sheet without JS.
function GroupSections({
  groups,
  currentHref,
  eyebrow,
  idPrefix,
}: {
  groups: NavGroup[];
  currentHref: string | undefined;
  eyebrow: string;
  idPrefix: string;
}) {
  return groups.map((group) => {
    const headingId = `${idPrefix}-${group.id}`;
    return (
      <section key={group.id} aria-labelledby={headingId} className="pass-nav__section">
        <h2 id={headingId} className="pass-nav__group-title">
          {group.icon ? <PrikkenIcon name={group.icon} size="1.5rem" /> : null}
          <span lang={group.lang}>{group.label}</span>
        </h2>
        {group.shortcut ? (
          <Shortcut
            link={group.shortcut}
            eyebrow={eyebrow}
            current={group.shortcut.href === currentHref}
            Link={PlainLink}
          />
        ) : null}
        {group.links.length ? (
          <ul className="pass-nav__drawer-list">
            {group.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  lang={link.lang}
                  aria-current={link.href === currentHref ? "page" : undefined}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    );
  });
}

function LanguageLabel({ language }: { language: SiteNavigationLanguage }) {
  return (
    <>
      <GlobeIcon aria-hidden />
      <span className="ds-sr-only">{language.label}:</span>{" "}
      <span lang={language.currentLang}>{language.current}</span>
      <ChevronDownIcon aria-hidden className="pass-nav__chevron" />
    </>
  );
}

// DSA-001: Designsystemet has no site navigation, mega menu or navigation drawer. Behaviour
// (disclosure navigation, modal drawer, language popover) comes from ui-sdk once JavaScript runs;
// before that the same links sit in <details>. Styling uses --ds-* tokens only.
export function SiteNavigation({
  groups,
  currentHref,
  label = "Hovedmeny",
  labels,
  actions,
  search,
  language,
  lang,
}: SiteNavigationProps) {
  const enhanced = useEnhanced();
  const id = useId();
  const menuLabel = labels?.menu ?? "Meny";
  const eyebrow = labels?.shortcut ?? "Snarvei";

  const desktop = enhanced ? (
    <NavigationMenu aria-label={label} className="pass-nav__groups">
      <NavigationMenuList className="pass-nav__list">
        {groups.map((group) => (
          <NavigationMenuItem key={group.id} value={group.id}>
            <NavigationMenuTrigger className="pass-nav__trigger" lang={group.lang}>
              {group.label}
              <ChevronDownIcon aria-hidden className="pass-nav__chevron" />
            </NavigationMenuTrigger>
            <NavigationMenuContent className="pass-nav__content">
              <Panel group={group} currentHref={currentHref} eyebrow={eyebrow} Link={MenuLink} />
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
      <NavigationMenuViewport
        className="pass-nav__viewport"
        sideOffset={8}
        collisionPadding={16}
        lang={lang}
      />
    </NavigationMenu>
  ) : (
    <nav aria-label={label} className="pass-nav__groups">
      <ul className="pass-nav__list">
        {groups.map((group) => (
          <li key={group.id}>
            <details className="pass-nav__static" name={`${id}-groups`}>
              <summary className="pass-nav__trigger" lang={group.lang}>
                {group.label}
                <ChevronDownIcon aria-hidden className="pass-nav__chevron" />
              </summary>
              <div className="pass-nav__static-panel">
                <Panel group={group} currentHref={currentHref} eyebrow={eyebrow} Link={PlainLink} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </nav>
  );

  const languagePart = language ? (
    <div className="pass-nav__language">
      {enhanced ? (
        <Popover>
          <PopoverTrigger className="pass-nav__pill">
            <LanguageLabel language={language} />
          </PopoverTrigger>
          <PopoverContent
            className="pass-nav__lang-panel"
            side="bottom"
            align="end"
            sideOffset={8}
            collisionPadding={16}
            lang={lang}
          >
            <PopoverTitle className="pass-nav__lang-title">{language.label}</PopoverTitle>
            {language.content}
          </PopoverContent>
        </Popover>
      ) : (
        <details className="pass-nav__static">
          <summary className="pass-nav__pill">
            <LanguageLabel language={language} />
          </summary>
          <div className="pass-nav__lang-panel" lang={lang}>
            <p className="pass-nav__lang-title">{language.label}</p>
            {language.content}
          </div>
        </details>
      )}
    </div>
  ) : null;

  const mobile = enhanced ? (
    <Drawer side="end">
      <DrawerTrigger className="pass-nav__menu-button">
        <MenuHamburgerIcon aria-hidden />
        {menuLabel}
      </DrawerTrigger>
      <DrawerBackdrop className="pass-nav__backdrop" />
      <DrawerContent className="pass-nav__drawer" lang={lang}>
        <div className="pass-nav__drawer-head">
          <DrawerTitle className="pass-nav__drawer-title">{menuLabel}</DrawerTitle>
          <DrawerClose className="pass-nav__close" aria-label={labels?.close ?? "Lukk menyen"}>
            <XMarkIcon aria-hidden />
          </DrawerClose>
        </div>
        <nav aria-label={label} className="pass-nav__drawer-nav">
          <GroupSections
            groups={groups}
            currentHref={currentHref}
            eyebrow={eyebrow}
            idPrefix={`${id}-drawer`}
          />
        </nav>
      </DrawerContent>
    </Drawer>
  ) : (
    <details className="pass-nav__static">
      <summary className="pass-nav__menu-button">
        <MenuHamburgerIcon aria-hidden />
        {menuLabel}
      </summary>
      <div className="pass-nav__sheet" lang={lang}>
        <nav aria-label={label} className="pass-nav__drawer-nav">
          <GroupSections
            groups={groups}
            currentHref={currentHref}
            eyebrow={eyebrow}
            idPrefix={`${id}-sheet`}
          />
        </nav>
      </div>
    </details>
  );

  return (
    <div className="pass-nav" data-enhanced={enhanced ? "" : undefined}>
      {desktop}
      {search || actions ? (
        <div className="pass-nav__tools">
          {search ? (
            <div className="pass-nav__search-slot">
              <a href={search.href} className="pass-nav__search">
                <MagnifyingGlassIcon aria-hidden />
                {search.label}
              </a>
            </div>
          ) : null}
          {actions ? <div className="pass-nav__actions">{actions}</div> : null}
        </div>
      ) : null}
      {languagePart}
      <div className="pass-nav__menu">{mobile}</div>
    </div>
  );
}
