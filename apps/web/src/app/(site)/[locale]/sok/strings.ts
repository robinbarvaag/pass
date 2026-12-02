// Interface strings for «Søk eller spør» (PLAN §6.7). nb is the source. The page is short, so
// every site language has its own text and nothing falls back. Moves to uiString later.
import { BASE_LANGUAGE, isLocale, type Locale } from "@autopass/cms/languages";

export type SearchStrings = {
  title: string;
  description: string;
  label: string;
  hint: string;
  submit: string;
  privacy: string;
  personal: string;
  personalHint: string;
  postcodeHeading: (postcode: string) => string;
  postcodeText: string;
  postcodeAction: (postcode: string) => string;
  tripHeading: string;
  tripText: string;
  tripAction: (from: string, to: string) => string;
  count: (n: number, query: string) => string;
  noHits: string;
  tasksHeading: string;
  pagesHeading: string;
  kind: { page: string; rule: string; fritak: string };
  suggestionsHeading: string;
  notFoundHeading: string;
  notFoundText: string;
  notFoundAction: string;
};

const nb: SearchStrings = {
  title: "Søk",
  description: "Søk i informasjonen om bompenger på autopass.no.",
  label: "Hva lurer du på?",
  hint: "Skriv noen ord, for eksempel «faktura», «brikke» eller «fritak», eller et postnummer.",
  submit: "Søk",
  privacy:
    "Vi lagrer ikke hva du søker etter. Ikke skriv fødselsnummer, registreringsnummer, e-post eller telefonnummer.",
  personal: "Søket ditt ser ut til å inneholde personopplysninger. Vi har ikke søkt.",
  personalHint: "Prøv igjen med vanlige ord, for eksempel «faktura» eller «fritak».",
  postcodeHeading: (pc) => `Postnummer ${pc}`,
  postcodeText: "Se hvilket bompengeselskap som hører til der du bor.",
  postcodeAction: (pc) => `Finn bompengeselskapet for ${pc}`,
  tripHeading: "Hva koster turen?",
  tripText: "Regn ut bompengene for turen i bompengekalkulatoren. Den bruker eksempeldata.",
  tripAction: (from, to) => `Regn ut ${from} – ${to}`,
  count: (n, q) => (n === 0 ? `Ingen treff for «${q}»` : `${n} treff for «${q}»`),
  noHits: "Prøv et annet ord, eller velg en av oppgavene under.",
  tasksHeading: "Oppgaver",
  pagesHeading: "Sider og regler",
  kind: { page: "Side", rule: "Regel", fritak: "Fritak" },
  suggestionsHeading: "Dette kan vi hjelpe med",
  notFoundHeading: "Fant du ikke det du lette etter?",
  notFoundText: "Svar på noen få spørsmål, så finner vi hvem som kan hjelpe deg.",
  notFoundAction: "Hvem skal jeg kontakte?",
};

const en: SearchStrings = {
  title: "Search",
  description: "Search the information about road tolls on autopass.no.",
  label: "What are you looking for?",
  hint: "Type a few words, for example “invoice”, “tag” or “exemption”, or a postcode.",
  submit: "Search",
  privacy:
    "We do not store what you search for. Do not type national ID numbers, registration numbers, email addresses or phone numbers.",
  personal: "Your search seems to contain personal data. We have not searched.",
  personalHint: "Try again with ordinary words, for example “invoice” or “exemption”.",
  postcodeHeading: (pc) => `Postcode ${pc}`,
  postcodeText: "See which toll company covers the area where you live.",
  postcodeAction: (pc) => `Find the toll company for ${pc}`,
  tripHeading: "What does the trip cost?",
  tripText: "Work out the tolls for the trip in the toll calculator. It uses example data.",
  tripAction: (from, to) => `Calculate ${from} – ${to}`,
  count: (n, q) =>
    n === 0 ? `No results for “${q}”` : `${n} ${n === 1 ? "result" : "results"} for “${q}”`,
  noHits: "Try another word, or choose one of the tasks below.",
  tasksHeading: "Tasks",
  pagesHeading: "Pages and rules",
  kind: { page: "Page", rule: "Rule", fritak: "Exemption" },
  suggestionsHeading: "What we can help with",
  notFoundHeading: "Did not find what you were looking for?",
  notFoundText: "Answer a few questions and we will find out who can help you.",
  notFoundAction: "Who should I contact?",
};

const es: SearchStrings = {
  title: "Buscar",
  description: "Busque en la información sobre peajes en autopass.no.",
  label: "¿Qué está buscando?",
  hint: "Escriba algunas palabras, por ejemplo «factura», «dispositivo» o «exención», o un código postal.",
  submit: "Buscar",
  privacy:
    "No guardamos lo que busca. No escriba números de identidad, matrículas, correos electrónicos ni números de teléfono.",
  personal: "Su búsqueda parece contener datos personales. No hemos buscado.",
  personalHint: "Inténtelo de nuevo con palabras corrientes, por ejemplo «factura» o «exención».",
  postcodeHeading: (pc) => `Código postal ${pc}`,
  postcodeText: "Vea qué empresa de peaje corresponde a la zona donde vive.",
  postcodeAction: (pc) => `Buscar la empresa de peaje para ${pc}`,
  tripHeading: "¿Cuánto cuesta el viaje?",
  tripText: "Calcule los peajes del viaje en la calculadora de peajes. Usa datos de ejemplo.",
  tripAction: (from, to) => `Calcular ${from} – ${to}`,
  count: (n, q) =>
    n === 0
      ? `No hay resultados para «${q}»`
      : `${n} ${n === 1 ? "resultado" : "resultados"} para «${q}»`,
  noHits: "Pruebe con otra palabra o elija una de las tareas de abajo.",
  tasksHeading: "Tareas",
  pagesHeading: "Páginas y normas",
  kind: { page: "Página", rule: "Norma", fritak: "Exención" },
  suggestionsHeading: "En qué podemos ayudarle",
  notFoundHeading: "¿No ha encontrado lo que buscaba?",
  notFoundText: "Responda a unas pocas preguntas y le diremos quién puede ayudarle.",
  notFoundAction: "¿A quién debo contactar?",
};

const de: SearchStrings = {
  title: "Suche",
  description: "Durchsuchen Sie die Informationen zur Maut auf autopass.no.",
  label: "Wonach suchen Sie?",
  hint: "Geben Sie ein paar Wörter ein, zum Beispiel „Rechnung“, „Mautbox“ oder „Befreiung“, oder eine Postleitzahl.",
  submit: "Suchen",
  privacy:
    "Wir speichern nicht, wonach Sie suchen. Geben Sie keine Personennummern, Kennzeichen, E-Mail-Adressen oder Telefonnummern ein.",
  personal: "Ihre Suche scheint personenbezogene Daten zu enthalten. Wir haben nicht gesucht.",
  personalHint:
    "Versuchen Sie es mit gewöhnlichen Wörtern, zum Beispiel „Rechnung“ oder „Befreiung“.",
  postcodeHeading: (pc) => `Postleitzahl ${pc}`,
  postcodeText: "Sehen Sie, welche Mautgesellschaft für Ihren Wohnort zuständig ist.",
  postcodeAction: (pc) => `Mautgesellschaft für ${pc} finden`,
  tripHeading: "Was kostet die Fahrt?",
  tripText: "Berechnen Sie die Maut für die Fahrt im Mautrechner. Er verwendet Beispieldaten.",
  tripAction: (from, to) => `${from} – ${to} berechnen`,
  count: (n, q) => (n === 0 ? `Keine Treffer für „${q}“` : `${n} Treffer für „${q}“`),
  noHits: "Versuchen Sie ein anderes Wort oder wählen Sie unten eine Aufgabe.",
  tasksHeading: "Aufgaben",
  pagesHeading: "Seiten und Regeln",
  kind: { page: "Seite", rule: "Regel", fritak: "Befreiung" },
  suggestionsHeading: "Dabei können wir helfen",
  notFoundHeading: "Nicht gefunden, wonach Sie gesucht haben?",
  notFoundText: "Beantworten Sie ein paar Fragen, dann finden wir heraus, wer Ihnen helfen kann.",
  notFoundAction: "Wen soll ich kontaktieren?",
};

/** 1 wynik, 2–4 wyniki, 5+ wyników (12–14 wyników). */
function plResults(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (n === 1) return "wynik";
  if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return "wyniki";
  return "wyników";
}

const pl: SearchStrings = {
  title: "Szukaj",
  description: "Przeszukaj informacje o opłatach drogowych na autopass.no.",
  label: "Czego szukasz?",
  hint: "Wpisz kilka słów, na przykład „faktura”, „transponder” lub „zwolnienie”, albo kod pocztowy.",
  submit: "Szukaj",
  privacy:
    "Nie zapisujemy tego, czego szukasz. Nie wpisuj numeru identyfikacyjnego, numeru rejestracyjnego, adresu e-mail ani numeru telefonu.",
  personal: "Wygląda na to, że Twoje wyszukiwanie zawiera dane osobowe. Nie wyszukaliśmy.",
  personalHint: "Spróbuj ponownie zwykłymi słowami, na przykład „faktura” lub „zwolnienie”.",
  postcodeHeading: (pc) => `Kod pocztowy ${pc}`,
  postcodeText: "Sprawdź, który operator opłat drogowych obsługuje miejsce, w którym mieszkasz.",
  postcodeAction: (pc) => `Znajdź operatora opłat drogowych dla ${pc}`,
  tripHeading: "Ile kosztuje przejazd?",
  tripText:
    "Oblicz opłaty za przejazd w kalkulatorze opłat drogowych. Korzysta z przykładowych danych.",
  tripAction: (from, to) => `Oblicz ${from} – ${to}`,
  count: (n, q) => (n === 0 ? `Brak wyników dla „${q}”` : `${n} ${plResults(n)} dla „${q}”`),
  noHits: "Spróbuj innego słowa albo wybierz jedno z zadań poniżej.",
  tasksHeading: "Zadania",
  pagesHeading: "Strony i zasady",
  kind: { page: "Strona", rule: "Zasada", fritak: "Zwolnienie" },
  suggestionsHeading: "W czym możemy pomóc",
  notFoundHeading: "Nie udało się znaleźć tego, czego szukasz?",
  notFoundText: "Odpowiedz na kilka pytań, a ustalimy, kto może Ci pomóc.",
  notFoundAction: "Z kim mam się skontaktować?",
};

/** Every locale has its own search strings: TypeScript requires all five and every key. */
export const SEARCH_STRINGS: Record<Locale, SearchStrings> = { nb, en, es, de, pl };

export function searchStrings(locale: string): SearchStrings {
  return SEARCH_STRINGS[isLocale(locale) ? locale : BASE_LANGUAGE];
}
