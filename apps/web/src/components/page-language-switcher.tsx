"use client";

import { LanguageSwitcher, type SiteLanguage } from "@autopass/ui";
import { usePathname } from "next/navigation";
import { type LanguageVersions, languageHrefs } from "@/lib/language-versions";

/**
 * The footer's language links for the page being shown. Server-rendered like the rest of the
 * footer (the path is known when the page renders), so it works without JavaScript.
 */
export function PageLanguageSwitcher({
  current,
  label,
  versions,
}: {
  current: SiteLanguage;
  label: string;
  versions: LanguageVersions;
}) {
  const hrefs = languageHrefs(versions, usePathname());
  return <LanguageSwitcher current={current} hrefs={hrefs} label={label} />;
}
