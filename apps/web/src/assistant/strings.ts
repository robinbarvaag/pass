import { BASE_LANGUAGE, isLocale, type Locale } from "@autopass/cms/languages";
import type { AssistantLabels } from "@autopass/ui";
import { plPlural } from "@/lib/plural";

// Interface strings for the assistant panel in the five site languages. nb is the source; en, es,
// de and pl are AI translations, not yet reviewed (glossary: docs/oversettelse/ordliste.md).
// Client-safe: the labels hold functions, so the client component imports them itself.

const kroner = (lang: string) => (v: number) => `${new Intl.NumberFormat(lang).format(v)} kr`;

const nb: AssistantLabels = {
  heading: "Spør assistenten",
  aiTag: "KI",
  aiNotice: "Svar laget med KI. Sjekk viktige ting hos selskapet.",
  privacyFirst:
    "Ikke skriv personopplysninger, som fødselsnummer, registreringsnummer, e-post eller telefonnummer. Vi lagrer ikke samtalen, og den forsvinner når du lukker fanen.",
  noScript:
    "Assistenten trenger JavaScript. Søkeresultatene over virker uten, og «Hvem skal jeg kontakte?» finner riktig selskap.",
  inputLabel: "Hva vil du spørre om?",
  followUpLabel: "Still et oppfølgingsspørsmål",
  inputDescription: "Ikke skriv personopplysninger.",
  placeholder: "F.eks. «Hva om jeg har brikke?»",
  send: "Spør",
  stop: "Stopp",
  reset: "Ny samtale",
  emptyQuestion: "Skriv et spørsmål først.",
  conversation: "Samtalen",
  youAsked: "Du spurte",
  answering: "Assistenten svarer …",
  stopped: "Du stoppet svaret.",
  ready: "Svar klart.",
  readyWithCards: (n) => `Svar klart, med ${n === 1 ? "ett handlingskort" : `${n} handlingskort`}.`,
  masked: (n) =>
    n === 1
      ? "Vi fjernet én personopplysning før spørsmålet ble sendt."
      : `Vi fjernet ${n} personopplysninger før spørsmålet ble sendt.`,
  removedContacts:
    "Vi fjernet kontaktinformasjon som ikke står i kildene våre. Bruk kortet eller kildene.",
  sources: "Kilder",
  inLanguage: () => "på norsk",
  sourceLabel: (n, title) => `Kilde ${n}: ${title}`,
  cards: "Det du kan gjøre nå",
  actorEyebrow: "Dette selskapet kan hjelpe deg",
  why: "Hvorfor",
  wrongCompany: "Feil selskap?",
  leaving: (d) => `Du forlater autopass.no og går til ${d}.`,
  phone: "Telefon",
  flowEyebrow: "Veiviser",
  flowAction: "Start veiviseren",
  flowPrefilled: "Vi har fylt inn",
  tollEyebrow: "Estimat",
  withAgreement: "med brikke og avtale",
  withoutAgreement: "Uten avtale",
  savings: (kr) => `Spar ${kr} med avtale`,
  passages: (n) => (n === 1 ? "1 bomstasjon" : `${n} bomstasjoner`),
  incomplete: "Noen bomstasjoner mangler takst og er ikke regnet med.",
  tollAction: "Se hele utregningen",
  kroner: kroner("nb-NO"),
};

const en: AssistantLabels = {
  heading: "Ask the assistant",
  aiTag: "AI",
  aiNotice: "Answers made with AI. Check important things with the company.",
  privacyFirst:
    "Do not write personal data, such as national ID numbers, registration numbers, email addresses or phone numbers. We do not store the conversation, and it disappears when you close the tab.",
  noScript:
    "The assistant needs JavaScript. The search results above work without it, and “Who should I contact?” finds the right company.",
  inputLabel: "What do you want to ask?",
  followUpLabel: "Ask a follow-up question",
  inputDescription: "Do not write personal data.",
  placeholder: "E.g. “What if I have a tag?”",
  send: "Ask",
  stop: "Stop",
  reset: "New conversation",
  emptyQuestion: "Write a question first.",
  conversation: "The conversation",
  youAsked: "You asked",
  answering: "The assistant is answering …",
  stopped: "You stopped the answer.",
  ready: "Answer ready.",
  readyWithCards: (n) => `Answer ready, with ${n === 1 ? "one action card" : `${n} action cards`}.`,
  masked: (n) =>
    n === 1
      ? "We removed one piece of personal data before the question was sent."
      : `We removed ${n} pieces of personal data before the question was sent.`,
  removedContacts:
    "We removed contact details that are not in our sources. Use the card or the sources.",
  sources: "Sources",
  inLanguage: () => "in Norwegian",
  sourceLabel: (n, title) => `Source ${n}: ${title}`,
  cards: "What you can do now",
  actorEyebrow: "This company can help you",
  why: "Why",
  wrongCompany: "Wrong company?",
  leaving: (d) => `You are leaving autopass.no for ${d}.`,
  phone: "Phone",
  flowEyebrow: "Guide",
  flowAction: "Start the guide",
  flowPrefilled: "We have filled in",
  tollEyebrow: "Estimate",
  withAgreement: "with a tag and agreement",
  withoutAgreement: "Without an agreement",
  savings: (kr) => `Save ${kr} with an agreement`,
  passages: (n) => (n === 1 ? "1 toll station" : `${n} toll stations`),
  incomplete: "Some toll stations have no price and are left out.",
  tollAction: "See the full calculation",
  kroner: kroner("en-GB"),
};

const es: AssistantLabels = {
  heading: "Pregunte al asistente",
  aiTag: "IA",
  aiNotice: "Respuestas creadas con IA. Compruebe lo importante con la empresa.",
  privacyFirst:
    "No escriba datos personales, como números de identidad, matrículas, correos electrónicos o números de teléfono. No guardamos la conversación y desaparece al cerrar la pestaña.",
  noScript:
    "El asistente necesita JavaScript. Los resultados de búsqueda de arriba funcionan sin él, y «¿A quién debo contactar?» encuentra la empresa correcta.",
  inputLabel: "¿Qué quiere preguntar?",
  followUpLabel: "Haga otra pregunta",
  inputDescription: "No escriba datos personales.",
  placeholder: "P. ej. «¿Y si tengo un dispositivo de peaje?»",
  send: "Preguntar",
  stop: "Detener",
  reset: "Nueva conversación",
  emptyQuestion: "Escriba primero una pregunta.",
  conversation: "La conversación",
  youAsked: "Usted preguntó",
  answering: "El asistente está respondiendo …",
  stopped: "Ha detenido la respuesta.",
  ready: "Respuesta lista.",
  readyWithCards: (n) =>
    `Respuesta lista, con ${n === 1 ? "una tarjeta de acción" : `${n} tarjetas de acción`}.`,
  masked: (n) =>
    n === 1
      ? "Eliminamos un dato personal antes de enviar la pregunta."
      : `Eliminamos ${n} datos personales antes de enviar la pregunta.`,
  removedContacts:
    "Eliminamos datos de contacto que no están en nuestras fuentes. Use la tarjeta o las fuentes.",
  sources: "Fuentes",
  inLanguage: () => "en noruego",
  sourceLabel: (n, title) => `Fuente ${n}: ${title}`,
  cards: "Lo que puede hacer ahora",
  actorEyebrow: "Esta empresa puede ayudarle",
  why: "Por qué",
  wrongCompany: "¿Empresa equivocada?",
  leaving: (d) => `Sale de autopass.no y va a ${d}.`,
  phone: "Teléfono",
  flowEyebrow: "Guía",
  flowAction: "Empezar la guía",
  flowPrefilled: "Ya hemos rellenado",
  tollEyebrow: "Estimación",
  withAgreement: "con dispositivo y contrato",
  withoutAgreement: "Sin contrato",
  savings: (kr) => `Ahorre ${kr} con contrato`,
  passages: (n) => (n === 1 ? "1 estación de peaje" : `${n} estaciones de peaje`),
  incomplete: "Algunas estaciones de peaje no tienen tarifa y no se han incluido.",
  tollAction: "Ver el cálculo completo",
  kroner: kroner("es"),
};

const de: AssistantLabels = {
  heading: "Fragen Sie den Assistenten",
  aiTag: "KI",
  aiNotice: "Antworten mit KI erstellt. Prüfen Sie Wichtiges bei der Gesellschaft.",
  privacyFirst:
    "Geben Sie keine personenbezogenen Daten ein, etwa Personennummern, Kennzeichen, E-Mail-Adressen oder Telefonnummern. Wir speichern das Gespräch nicht; es verschwindet, wenn Sie den Tab schließen.",
  noScript:
    "Der Assistent braucht JavaScript. Die Suchergebnisse oben funktionieren ohne, und „Wen soll ich kontaktieren?“ findet die richtige Gesellschaft.",
  inputLabel: "Was möchten Sie fragen?",
  followUpLabel: "Stellen Sie eine Folgefrage",
  inputDescription: "Geben Sie keine personenbezogenen Daten ein.",
  placeholder: "Z. B. „Und wenn ich eine Mautbox habe?“",
  send: "Fragen",
  stop: "Stopp",
  reset: "Neues Gespräch",
  emptyQuestion: "Schreiben Sie zuerst eine Frage.",
  conversation: "Das Gespräch",
  youAsked: "Ihre Frage",
  answering: "Der Assistent antwortet …",
  stopped: "Sie haben die Antwort gestoppt.",
  ready: "Antwort fertig.",
  readyWithCards: (n) =>
    `Antwort fertig, mit ${n === 1 ? "einer Aktionskarte" : `${n} Aktionskarten`}.`,
  masked: (n) =>
    n === 1
      ? "Wir haben vor dem Senden eine personenbezogene Angabe entfernt."
      : `Wir haben vor dem Senden ${n} personenbezogene Angaben entfernt.`,
  removedContacts:
    "Wir haben Kontaktdaten entfernt, die nicht in unseren Quellen stehen. Nutzen Sie die Karte oder die Quellen.",
  sources: "Quellen",
  inLanguage: () => "auf Norwegisch",
  sourceLabel: (n, title) => `Quelle ${n}: ${title}`,
  cards: "Was Sie jetzt tun können",
  actorEyebrow: "Diese Gesellschaft kann Ihnen helfen",
  why: "Warum",
  wrongCompany: "Falsche Gesellschaft?",
  leaving: (d) => `Sie verlassen autopass.no und gehen zu ${d}.`,
  phone: "Telefon",
  flowEyebrow: "Wegweiser",
  flowAction: "Wegweiser starten",
  flowPrefilled: "Bereits ausgefüllt",
  tollEyebrow: "Schätzung",
  withAgreement: "mit Mautbox und Vertrag",
  withoutAgreement: "Ohne Vertrag",
  savings: (kr) => `Mit Vertrag ${kr} sparen`,
  passages: (n) => (n === 1 ? "1 Mautstation" : `${n} Mautstationen`),
  incomplete: "Einige Mautstationen haben keinen Tarif und sind nicht eingerechnet.",
  tollAction: "Ganze Berechnung ansehen",
  kroner: kroner("de"),
};

const pl: AssistantLabels = {
  heading: "Zapytaj asystenta",
  aiTag: "AI",
  aiNotice: "Odpowiedzi tworzy AI. Ważne sprawy sprawdź w firmie.",
  privacyFirst:
    "Nie wpisuj danych osobowych, takich jak numer identyfikacyjny, numer rejestracyjny, e-mail czy numer telefonu. Nie zapisujemy rozmowy, a znika ona po zamknięciu karty.",
  noScript:
    "Asystent wymaga JavaScriptu. Wyniki wyszukiwania powyżej działają bez niego, a „Z kim mam się skontaktować?” znajdzie właściwą firmę.",
  inputLabel: "O co chcesz zapytać?",
  followUpLabel: "Zadaj pytanie uzupełniające",
  inputDescription: "Nie wpisuj danych osobowych.",
  placeholder: "Np. „A jeśli mam transponder?”",
  send: "Zapytaj",
  stop: "Zatrzymaj",
  reset: "Nowa rozmowa",
  emptyQuestion: "Najpierw wpisz pytanie.",
  conversation: "Rozmowa",
  youAsked: "Twoje pytanie",
  answering: "Asystent odpowiada …",
  stopped: "Zatrzymano odpowiedź.",
  ready: "Odpowiedź gotowa.",
  readyWithCards: (n) =>
    `Odpowiedź gotowa, z ${n === 1 ? "jedną kartą działania" : `${n} kartami działania`}.`,
  masked: (n) =>
    n === 1
      ? "Przed wysłaniem pytania usunęliśmy jedną daną osobową."
      : `Przed wysłaniem pytania usunęliśmy ${plPlural(n, "daną osobową", "dane osobowe", "danych osobowych")}.`,
  removedContacts:
    "Usunęliśmy dane kontaktowe, których nie ma w naszych źródłach. Skorzystaj z karty lub źródeł.",
  sources: "Źródła",
  inLanguage: () => "po norwesku",
  sourceLabel: (n, title) => `Źródło ${n}: ${title}`,
  cards: "Co możesz teraz zrobić",
  actorEyebrow: "Ta firma może Ci pomóc",
  why: "Dlaczego",
  wrongCompany: "Niewłaściwa firma?",
  leaving: (d) => `Opuszczasz autopass.no i przechodzisz do ${d}.`,
  phone: "Telefon",
  flowEyebrow: "Przewodnik",
  flowAction: "Uruchom przewodnik",
  flowPrefilled: "Już wypełniliśmy",
  tollEyebrow: "Szacunek",
  withAgreement: "z transponderem i umową",
  withoutAgreement: "Bez umowy",
  savings: (kr) => `Zaoszczędź ${kr} z umową`,
  passages: (n) => plPlural(n, "bramka", "bramki", "bramek"),
  incomplete: "Niektóre bramki nie mają stawki i nie zostały wliczone.",
  tollAction: "Zobacz pełne wyliczenie",
  kroner: kroner("pl"),
};

/** Every locale has its own assistant labels: TypeScript requires all five and every key. */
export const ASSISTANT_LABELS: Record<Locale, AssistantLabels> = { nb, en, es, de, pl };

export function assistantLabels(locale: string): AssistantLabels {
  return ASSISTANT_LABELS[isLocale(locale) ? locale : BASE_LANGUAGE];
}

/** The skip link above the results when the assistant starts on its own. */
export const SEE_ANSWER: Record<string, string> = {
  nb: "Se svaret fra assistenten",
  en: "See the assistant’s answer",
  es: "Ver la respuesta del asistente",
  de: "Antwort des Assistenten ansehen",
  pl: "Zobacz odpowiedź asystenta",
} satisfies Record<Locale, string>;
