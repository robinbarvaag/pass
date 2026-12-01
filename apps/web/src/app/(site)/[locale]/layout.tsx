import "@digdir/designsystemet-css";
import "@autopass/tokens/dist/signal.css";
import "@autopass/tokens/src/signal-profile.css";
import "@autopass/ui/ui.css";
import "@/styles/site.css";
import { isLocale, LOCALES } from "@autopass/cms/languages";
import { PUBLISHED, SanityLive } from "@autopass/cms/live";
import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { VisualEditing } from "next-sanity/visual-editing";
import { Suspense } from "react";
import { DisableDraftMode } from "@/components/disable-draft-mode";
import {
  DynamicSiteFooter,
  DynamicSiteHeader,
  SiteFooter,
  SiteHeader,
} from "@/components/site-chrome";
import { t } from "@/lib/i18n";

const figtree = Figtree({ subsets: ["latin", "latin-ext"], variable: "--font-figtree" });

export const metadata: Metadata = {
  title: { default: "autopass.no", template: "%s – autopass.no" },
  description: "Offisiell informasjon om bompenger fra de regionale bompengeselskapene.",
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function SiteLayout({ children, params }: LayoutProps<"/[locale]">) {
  const [{ locale }, { isEnabled: isDraft }] = await Promise.all([params, draftMode()]);
  if (!isLocale(locale)) notFound();
  const s = t(locale);

  return (
    <html lang={locale} className={figtree.variable} data-color-scheme="light">
      <body>
        <a className="site-skip" href="#main">
          {s.skip}
        </a>
        {isDraft ? (
          <Suspense fallback={null}>
            <DynamicSiteHeader locale={locale} />
          </Suspense>
        ) : (
          <SiteHeader locale={locale} {...PUBLISHED} />
        )}
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        {isDraft ? (
          <Suspense fallback={null}>
            <DynamicSiteFooter locale={locale} />
          </Suspense>
        ) : (
          <SiteFooter locale={locale} {...PUBLISHED} />
        )}
        {/* Only in preview: public visitors never connect to Sanity (no tracking, AGENTS.md).
            Published content is refreshed by the /api/revalidate webhook. */}
        {isDraft ? (
          <>
            <SanityLive includeDrafts />
            <VisualEditing />
            <DisableDraftMode label={s.exitPreview} />
          </>
        ) : null}
      </body>
    </html>
  );
}
