import { BASE_LANGUAGE, isLocale, type Locale } from "@autopass/cms/languages";

// Interface strings for the site chrome. Content comes from Sanity; these move to uiString later.
const nb = {
  skip: "Hopp til hovedinnhold",
  home: "autopass.no, til forsiden",
  menu: "Meny",
  close: "Lukk menyen",
  mainMenu: "Hovedmeny",
  tasksHeading: "Oppgaver",
  readMore: "Les mer",
  contacts: "Hvem kan hjelpe?",
  phone: "Telefon",
  email: "E-post",
  website: "Nettside",
  lastChecked: "Sist kontrollert",
  sourceUpdated: "Sist oppdatert på gamle autopass.no",
  leaving: (name: string) => `Du forlater autopass.no og går til ${name}.`,
  rules: "Regler og fakta",
  source: "Kilde",
  exitPreview: "Avslutt forhåndsvisning",
  footerAbout: "autopass.no er felles nettsted for de regionale bompengeselskapene.",
  findCompany: "Finn riktig selskap",
};

type Strings = typeof nb;

const en: Strings = {
  ...nb,
  skip: "Skip to main content",
  home: "autopass.no, home",
  menu: "Menu",
  close: "Close menu",
  mainMenu: "Main menu",
  tasksHeading: "Tasks",
  readMore: "Read more",
  contacts: "Who can help?",
  phone: "Phone",
  email: "Email",
  website: "Website",
  lastChecked: "Last checked",
  sourceUpdated: "Last updated on the old autopass.no",
  leaving: (name: string) => `You are leaving autopass.no for ${name}.`,
  rules: "Rules and facts",
  source: "Source",
  exitPreview: "Exit preview",
  footerAbout: "autopass.no is the shared website of the regional toll road companies.",
  findCompany: "Find the right company",
};

const STRINGS: Partial<Record<Locale, Strings>> = { nb, en };

export function t(locale: string): Strings {
  return (isLocale(locale) ? STRINGS[locale] : undefined) ?? STRINGS[BASE_LANGUAGE] ?? nb;
}

export function localePath(locale: string, path = ""): string {
  const clean = path.replace(/^\/+/, "");
  if (locale === BASE_LANGUAGE) return `/${clean}`;
  return clean ? `/${locale}/${clean}` : `/${locale}`;
}

export function formatDate(value: string | null | undefined, locale: string): string | null {
  if (!value) return null;
  return new Intl.DateTimeFormat(locale === "nb" ? "nb-NO" : locale, { dateStyle: "long" }).format(
    new Date(value),
  );
}
