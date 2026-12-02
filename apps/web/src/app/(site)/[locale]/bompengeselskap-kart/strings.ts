// Strings for /bompengeselskap-kart (PLAN T-14, K31). nb and en; es, de and pl fall back to nb and
// the page marks that with lang="nb" (WCAG 3.1.2), like the calculator. Moves to uiString later.
import { isLocale, type Locale } from "@autopass/cms/languages";
import type { KommuneListLabels, RegionMapLabels } from "@autopass/ui";

export type RegionMapStrings = {
  title: string;
  metaDescription: string;
  eyebrow: string;
  intro: string;
  postcode: string;
  listHeading: string;
  filterLabel: string;
  filterHint: string;
  filterSubmit: string;
  showAll: string;
  /** Status line above the list while a filter or a company is chosen. */
  status: (shown: number, query: string) => string;
  companyStatus: (company: string, count: number) => string;
  noHits: (query: string) => string;
  noHitsText: string;
  map: Partial<RegionMapLabels>;
  list: Partial<KommuneListLabels>;
  attribution: string;
  demo: string;
};

const kommuner = (n: number) => (n === 1 ? "1 kommune" : `${n} kommuner`);

const nb: RegionMapStrings = {
  title: "Finn bompengeselskap på kart",
  metaDescription:
    "Se hvilket regionalt bompengeselskap som hører til kommunen du er folkeregistrert i.",
  eyebrow: "Finn ditt bompengeselskap",
  intro:
    "Velg kommunen du er folkeregistrert i. Da ser du hvilket bompengeselskap som behandler saken din, og hva du gjør videre.",
  postcode: "Bruk postnummer i stedet",
  listHeading: "Velg kommunen din",
  filterLabel: "Søk etter kommune",
  filterHint: "Skriv navnet eller kommunenummeret, for eksempel Bergen eller 4601.",
  filterSubmit: "Vis",
  showAll: "Vis alle kommuner",
  status: (n, q) =>
    n === 0 ? `Ingen kommuner passer med «${q}»` : `${kommuner(n)} passer med «${q}»`,
  companyStatus: (company, n) => `${company} har ${kommuner(n)}.`,
  noHits: (q) => `Fant ingen kommune som heter «${q}»`,
  noHitsText:
    "Sjekk skrivemåten, eller prøv kommunenummeret. Du kan også bruke postnummeret der du bor.",
  map: {
    map: "Kart over Norge med de fem bompengeselskapene",
    legend: "Bompengeselskaper",
    region: (company, count) =>
      count === 1 ? `${company}: vis kommunen` : `${company}: vis de ${count} kommunene`,
    count: kommuner,
    unknown: "Ikke plassert",
  },
  list: {
    count: (shown, total) => (shown === total ? kommuner(total) : `${shown} av ${total}`),
  },
  attribution: "Kart: © Kartverket (CC BY 4.0). Kommunegrenser fra 2024, forenklet.",
  demo: "Eksempeldata: Hvilket bompengeselskap kommunene hører til, er laget for prototypen. Det er ikke den offisielle listen.",
};

const enKommuner = (n: number) => (n === 1 ? "1 municipality" : `${n} municipalities`);

const en: RegionMapStrings = {
  title: "Find your toll road company on a map",
  metaDescription:
    "See which regional toll road company covers the municipality where you are registered as living.",
  eyebrow: "Find your toll road company",
  intro:
    "Choose the municipality where you are registered as living. You will see which toll road company handles your case and what to do next.",
  postcode: "Use a postcode instead",
  listHeading: "Choose your municipality",
  filterLabel: "Search for a municipality",
  filterHint: "Type the name or the municipality number, for example Bergen or 4601.",
  filterSubmit: "Show",
  showAll: "Show all municipalities",
  status: (n, q) => (n === 0 ? `No municipalities match “${q}”` : `${enKommuner(n)} match “${q}”`),
  companyStatus: (company, n) => `${company} covers ${enKommuner(n)}.`,
  noHits: (q) => `No municipality called “${q}”`,
  noHitsText:
    "Check the spelling, or try the municipality number. You can also use the postcode where you live.",
  map: {
    map: "Map of Norway with the five toll road companies",
    legend: "Toll road companies",
    region: (company, count) =>
      count === 1
        ? `${company}: show its municipality`
        : `${company}: show its ${count} municipalities`,
    count: enKommuner,
    unknown: "Not placed",
  },
  list: {
    count: (shown, total) => (shown === total ? enKommuner(total) : `${shown} of ${total}`),
  },
  attribution: "Map: © Kartverket (CC BY 4.0). Municipal borders from 2024, simplified.",
  demo: "Example data: which toll road company each municipality belongs to is made up for this prototype. It is not the official list.",
};

const OWN: Partial<Record<Locale, RegionMapStrings>> = { nb, en };

/** Strings for the locale, and the language they are in when it is not the page's own. */
export function regionMapStrings(locale: string): { s: RegionMapStrings; lang?: string } {
  const own = isLocale(locale) ? OWN[locale] : undefined;
  return own ? { s: own } : { s: nb, lang: "nb" };
}
