// Strings for /bompengeselskap-kart (PLAN T-14, K31) in all five site languages. nb is the source;
// en, es, de and pl are AI translations, not yet reviewed (glossary: docs/oversettelse/ordliste.md).
// Moves to uiString later.
import { BASE_LANGUAGE, isLocale, type Locale } from "@autopass/cms/languages";
import type { KommuneListLabels, RegionMapLabels } from "@autopass/ui";
import { plPlural } from "@/lib/plural";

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
  map: RegionMapLabels;
  list: KommuneListLabels;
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
  title: "Find your toll company on a map",
  metaDescription:
    "See which regional toll company covers the municipality where you are registered as living.",
  eyebrow: "Find your toll company",
  intro:
    "Choose the municipality where you are registered as living. You will see which toll company handles your case and what to do next.",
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
    map: "Map of Norway with the five toll companies",
    legend: "Toll companies",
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
  attribution:
    "Map: © Kartverket, the Norwegian Mapping Authority (CC BY 4.0). Municipal borders from 2024, simplified.",
  demo: "Example data: which toll company each municipality belongs to is made up for this prototype. It is not the official list.",
};

const esMunicipios = (n: number) => (n === 1 ? "1 municipio" : `${n} municipios`);

const es: RegionMapStrings = {
  title: "Encuentre su empresa de peaje en el mapa",
  metaDescription:
    "Vea qué empresa de peaje regional corresponde al municipio donde tiene su domicilio registrado.",
  eyebrow: "Encuentre su empresa de peaje",
  intro:
    "Elija el municipio donde tiene su domicilio registrado. Verá qué empresa de peaje tramita su caso y qué hacer a continuación.",
  postcode: "Usar el código postal",
  listHeading: "Elija su municipio",
  filterLabel: "Buscar un municipio",
  filterHint: "Escriba el nombre o el número del municipio, por ejemplo Bergen o 4601.",
  filterSubmit: "Mostrar",
  showAll: "Mostrar todos los municipios",
  status: (n, q) =>
    n === 0
      ? `Ningún municipio coincide con «${q}»`
      : `${esMunicipios(n)} ${n === 1 ? "coincide" : "coinciden"} con «${q}»`,
  companyStatus: (company, n) => `${company} abarca ${esMunicipios(n)}.`,
  noHits: (q) => `Ningún municipio se llama «${q}»`,
  noHitsText:
    "Compruebe la ortografía o pruebe con el número del municipio. También puede usar el código postal de donde vive.",
  map: {
    map: "Mapa de Noruega con las cinco empresas de peaje",
    legend: "Empresas de peaje",
    region: (company, count) =>
      count === 1
        ? `${company}: mostrar su municipio`
        : `${company}: mostrar sus ${count} municipios`,
    count: esMunicipios,
    unknown: "Sin asignar",
  },
  list: {
    count: (shown, total) => (shown === total ? esMunicipios(total) : `${shown} de ${total}`),
  },
  attribution:
    "Mapa: © Kartverket, la agencia cartográfica de Noruega (CC BY 4.0). Límites municipales de 2024, simplificados.",
  demo: "Datos de ejemplo: la empresa de peaje a la que pertenece cada municipio es inventada para el prototipo. No es la lista oficial.",
};

const deKommunen = (n: number) => (n === 1 ? "1 Kommune" : `${n} Kommunen`);

const de: RegionMapStrings = {
  title: "Mautgesellschaft auf der Karte finden",
  metaDescription:
    "Sehen Sie, welche regionale Mautgesellschaft für die Kommune zuständig ist, in der Sie gemeldet sind.",
  eyebrow: "Ihre Mautgesellschaft finden",
  intro:
    "Wählen Sie die Kommune, in der Sie gemeldet sind. Dann sehen Sie, welche Mautgesellschaft Ihren Fall bearbeitet und wie es weitergeht.",
  postcode: "Stattdessen Postleitzahl verwenden",
  listHeading: "Wählen Sie Ihre Kommune",
  filterLabel: "Nach Kommune suchen",
  filterHint: "Geben Sie den Namen oder die Kommunennummer ein, zum Beispiel Bergen oder 4601.",
  filterSubmit: "Anzeigen",
  showAll: "Alle Kommunen anzeigen",
  status: (n, q) =>
    n === 0
      ? `Keine Kommune passt zu „${q}“`
      : `${deKommunen(n)} ${n === 1 ? "passt" : "passen"} zu „${q}“`,
  companyStatus: (company, n) => `${company} umfasst ${deKommunen(n)}.`,
  noHits: (q) => `Keine Kommune namens „${q}“ gefunden`,
  noHitsText:
    "Prüfen Sie die Schreibweise oder versuchen Sie die Kommunennummer. Sie können auch die Postleitzahl Ihres Wohnorts verwenden.",
  map: {
    map: "Karte von Norwegen mit den fünf Mautgesellschaften",
    legend: "Mautgesellschaften",
    region: (company, count) =>
      count === 1 ? `${company}: Kommune anzeigen` : `${company}: die ${count} Kommunen anzeigen`,
    count: deKommunen,
    unknown: "Nicht zugeordnet",
  },
  list: {
    count: (shown, total) => (shown === total ? deKommunen(total) : `${shown} von ${total}`),
  },
  attribution:
    "Karte: © Kartverket, die norwegische Kartenbehörde (CC BY 4.0). Kommunengrenzen von 2024, vereinfacht.",
  demo: "Beispieldaten: Welche Mautgesellschaft für welche Kommune zuständig ist, ist für den Prototyp erfunden. Das ist nicht die offizielle Liste.",
};

const plGminy = (n: number) => plPlural(n, "gmina", "gminy", "gmin");

const pl: RegionMapStrings = {
  title: "Znajdź operatora opłat drogowych na mapie",
  metaDescription:
    "Sprawdź, który regionalny operator opłat drogowych obsługuje gminę, w której masz adres zameldowania.",
  eyebrow: "Znajdź swojego operatora opłat drogowych",
  intro:
    "Wybierz gminę, w której masz adres zameldowania. Zobaczysz, który operator opłat drogowych rozpatruje Twoją sprawę i co robić dalej.",
  postcode: "Użyj kodu pocztowego",
  listHeading: "Wybierz swoją gminę",
  filterLabel: "Szukaj gminy",
  filterHint: "Wpisz nazwę lub numer gminy, na przykład Bergen lub 4601.",
  filterSubmit: "Pokaż",
  showAll: "Pokaż wszystkie gminy",
  status: (n, q) =>
    n === 0 ? `Żadna gmina nie pasuje do „${q}”` : `Pasujące do „${q}”: ${plGminy(n)}`,
  companyStatus: (company, n) => `${company}: ${plGminy(n)}.`,
  noHits: (q) => `Nie ma gminy o nazwie „${q}”`,
  noHitsText:
    "Sprawdź pisownię albo spróbuj numeru gminy. Możesz też użyć kodu pocztowego miejsca, w którym mieszkasz.",
  map: {
    map: "Mapa Norwegii z pięcioma operatorami opłat drogowych",
    legend: "Operatorzy opłat drogowych",
    region: (company, count) =>
      count === 1 ? `${company}: pokaż gminę` : `${company}: pokaż gminy (${count})`,
    count: plGminy,
    unknown: "Nieprzypisane",
  },
  list: {
    count: (shown, total) => (shown === total ? plGminy(total) : `${shown} z ${total}`),
  },
  attribution:
    "Mapa: © Kartverket, norweski urząd kartograficzny (CC BY 4.0). Granice gmin z 2024 roku, uproszczone.",
  demo: "Dane przykładowe: przypisanie gmin do operatorów opłat drogowych zostało wymyślone na potrzeby prototypu. To nie jest oficjalna lista.",
};

/** Every locale has its own map strings: TypeScript requires all five and every key. */
export const REGION_MAP_STRINGS: Record<Locale, RegionMapStrings> = { nb, en, es, de, pl };

/** Strings for the locale (nb for a non-locale, marked with `lang`). */
export function regionMapStrings(locale: string): { s: RegionMapStrings; lang?: string } {
  return isLocale(locale)
    ? { s: REGION_MAP_STRINGS[locale] }
    : { s: REGION_MAP_STRINGS[BASE_LANGUAGE], lang: BASE_LANGUAGE };
}
