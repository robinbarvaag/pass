"use client";

import {
  ChevronDownIcon,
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
import type { ReactNode } from "react";

export type NavLink = {
  href: string;
  label: string;
  description?: string;
  /** Language of `label` when it differs from the page (WCAG 3.1.2). */
  lang?: string;
  /** Language of `description` when it differs from the page. */
  descriptionLang?: string;
};
export type NavGroup = { id: string; label: string; links: NavLink[]; lang?: string };

export type SiteNavigationProps = {
  groups: NavGroup[];
  currentHref?: string;
  label?: string;
  labels?: { menu?: string; close?: string };
  /**
   * Shown in the bar on all sizes, like «Hvem skal jeg kontakte?» as a small pill button. On
   * phones the bar puts them on their own row under the logo and «Meny», so they never wrap
   * word by word next to the logo, and they work without JavaScript (the drawer needs it).
   */
  actions?: ReactNode;
  /** The search page, first in the bar with a magnifier, e.g. { href: "/sok", label: "Søk" }. */
  search?: { href: string; label: string };
  /**
   * Language of the component's own strings (`label`, `labels`) when it differs from the page.
   * The drawer and the menu panels render in a portal outside the header, so they cannot inherit
   * a `lang` from a wrapper there.
   */
  lang?: string;
};

// DSA-001: Designsystemet has no site navigation. Behaviour (disclosure navigation, drawer focus
// trap) comes from ui-sdk; styling uses --ds-* tokens only.
export function SiteNavigation({
  groups,
  currentHref,
  label = "Hovedmeny",
  labels,
  actions,
  search,
  lang,
}: SiteNavigationProps) {
  const menuLabel = labels?.menu ?? "Meny";

  return (
    <div className="pass-nav">
      <NavigationMenu aria-label={label} className="pass-nav__desktop">
        <NavigationMenuList>
          {groups.map((group) => (
            <NavigationMenuItem key={group.id} value={group.id}>
              <NavigationMenuTrigger lang={group.lang}>
                {group.label}
                <ChevronDownIcon aria-hidden />
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="pass-nav__panel">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <NavigationMenuLink href={link.href} current={link.href === currentHref}>
                        <span className="pass-nav__link-label" lang={link.lang}>
                          {link.label}
                        </span>
                        {link.description ? (
                          <span className="pass-nav__link-hint" lang={link.descriptionLang}>
                            {link.description}
                          </span>
                        ) : null}
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
        <NavigationMenuViewport sideOffset={8} lang={lang} />
      </NavigationMenu>

      {search || actions ? (
        <div className="pass-nav__actions">
          {search ? (
            <a href={search.href} className="pass-nav__search">
              <MagnifyingGlassIcon aria-hidden />
              {search.label}
            </a>
          ) : null}
          {actions}
        </div>
      ) : null}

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
          <nav aria-label={label}>
            {groups.map((group) => (
              <section key={group.id} aria-labelledby={`nav-${group.id}`}>
                <h2 id={`nav-${group.id}`} className="pass-nav__group-title" lang={group.lang}>
                  {group.label}
                </h2>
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
              </section>
            ))}
          </nav>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
