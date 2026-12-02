import { BASE_LANGUAGE, isLocale, type Locale } from "@autopass/cms/languages";

// Interface strings for the site chrome in all five site languages. nb is the source; en, es, de
// and pl are AI translations, not yet reviewed (glossary: docs/oversettelse/ordliste.md). Content
// comes from Sanity; these move to uiString later.

type DoorId = "privatperson" | "bedrift" | "utenlandsk" | "fritak";

// The foreign-driver door greets in English and Polish in every language (see the home page).
const FOREIGN_GREETING = "Driving in Norway · Jazda po Norwegii";

const nb = {
  skip: "Hopp til hovedinnhold",
  home: "autopass.no, til forsiden",
  menu: "Meny",
  close: "Lukk menyen",
  mainMenu: "Hovedmeny",
  homeLabel: "til forsiden",
  shortcut: "Snarvei",
  languageList: "Velg språk",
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
  footerPrivacy: "Vi bruker ikke informasjonskapsler og lagrer ikke hvem du er.",
  footerNav: "Bunnmeny",
  companiesHeading: "Drevet av de regionale bompengeselskapene",
  languages: "Språk / Language",
  search: "Søk",
  homePage: {
    eyebrow: "Bompenger i Norge",
    search: {
      label: "Søk eller spør",
      description: "Ikke skriv personopplysninger, som fødselsnummer, i søket.",
      placeholder: "F.eks. «faktura uten brikke» eller «leiebil»",
      submit: "Søk",
    },
    contactLabel: "Hvem skal jeg kontakte?",
    contactDescription: "Svar på et par spørsmål, så vet du det",
    whoEyebrow: "Hvem gjør hva?",
    whoStart: "Du",
    whoWhen: "Kontakt dem når:",
    whoHeading: "Avtalen din bestemmer hvem du kontakter",
    whoIntro:
      "Har du brikke og avtale, er det utstederen din. Uten avtale kommer fakturaen i posten fra bompengeselskapet som eier bomstasjonen.",
    whoAction: "Finn ut hvem du skal kontakte",
    withAgreement: "Med avtale",
    withoutAgreement: "Uten avtale",
    issuerTitle: "Utstederen din",
    issuerExample: "f.eks. Flyt eller SkyttelPASS",
    bpsOwner: "Bompengeselskapet som eier bomstasjonen",
    passingEyebrow: "Slik virker det",
    passingFact: "Dette skjer når du passerer en bomstasjon",
    passingText:
      "Brikka sender et signal, og passeringen registreres. Uten brikke tas det bilde av skiltet.",
    passingAction: "Slik fungerer bompenger",
    discountEyebrow: "Spar med avtale",
    discountFact: "20 % rabatt med brikke",
    // TODO(K10): take the body from rule-brikkerabatt-20 once the rule text has a bokmål version
    // (the seeded text is nynorsk from the old site).
    discountText:
      "Personbiler med brikke og avtale får 20 % rabatt. Nullutslippskjøretøy får 30–100 %, avhengig av prosjekt.",
    discountAction: "Skaff brikke og avtale",
    doorsHeading: "Gjelder det deg?",
    doors: {
      privatperson: ["Privatperson", "Med eller uten avtale"],
      bedrift: ["Bedrift", "Firmabiler og tunge kjøretøy"],
      utenlandsk: ["Utenlandsk bilist", FOREIGN_GREETING],
      fritak: ["Fritak", "Forflytningshemmede og andre"],
    } as Record<DoorId, [string, string]>,
  },
};

export type UiStrings = typeof nb;

const en: UiStrings = {
  skip: "Skip to main content",
  home: "autopass.no, home",
  menu: "Menu",
  close: "Close menu",
  mainMenu: "Main menu",
  homeLabel: "home",
  shortcut: "Shortcut",
  languageList: "Choose language",
  tasksHeading: "Tasks",
  readMore: "Read more",
  contacts: "Who can help?",
  phone: "Phone",
  email: "Email",
  website: "Website",
  lastChecked: "Last checked",
  sourceUpdated: "Last updated on the old autopass.no",
  leaving: (name) => `You are leaving autopass.no for ${name}.`,
  rules: "Rules and facts",
  source: "Source",
  exitPreview: "Exit preview",
  footerAbout: "autopass.no is the shared website of the regional toll companies.",
  findCompany: "Find the right company",
  footerPrivacy: "We use no cookies and do not store who you are.",
  footerNav: "Footer menu",
  companiesHeading: "Run by the regional toll companies",
  languages: "Language",
  search: "Search",
  homePage: {
    eyebrow: "Road tolls in Norway",
    search: {
      label: "Search or ask",
      description: "Do not enter personal data, such as your national ID number.",
      placeholder: "E.g. “invoice without a tag” or “rental car”",
      submit: "Search",
    },
    contactLabel: "Who should I contact?",
    contactDescription: "Answer a couple of questions and you will know",
    whoEyebrow: "Who does what?",
    whoStart: "You",
    whoWhen: "Contact them when:",
    whoHeading: "Your agreement decides who you contact",
    whoIntro:
      "With a tag and an agreement, it is your issuer. Without an agreement, the invoice comes by post from the toll company that owns the toll station.",
    whoAction: "Find out who to contact",
    withAgreement: "With an agreement",
    withoutAgreement: "Without an agreement",
    issuerTitle: "Your issuer",
    issuerExample: "e.g. Flyt or SkyttelPASS",
    bpsOwner: "The toll company that owns the toll station",
    passingEyebrow: "How it works",
    passingFact: "What happens when you pass a toll station",
    passingText:
      "The tag sends a signal and the passage is registered. Without a tag, the number plate is photographed.",
    passingAction: "How road tolls work",
    discountEyebrow: "Save with an agreement",
    discountFact: "20 % discount with a tag",
    discountText:
      "Cars with a tag and an agreement get a 20 % discount. Zero-emission vehicles get 30–100 %, depending on the project.",
    discountAction: "Get a tag and an agreement",
    doorsHeading: "Does this apply to you?",
    doors: {
      privatperson: ["Private person", "With or without an agreement"],
      bedrift: ["Business", "Company cars and heavy vehicles"],
      utenlandsk: ["Foreign driver", FOREIGN_GREETING],
      fritak: ["Exemptions", "Reduced mobility and others"],
    },
  },
};

const es: UiStrings = {
  skip: "Saltar al contenido principal",
  home: "autopass.no, página de inicio",
  menu: "Menú",
  close: "Cerrar el menú",
  mainMenu: "Menú principal",
  homeLabel: "página de inicio",
  shortcut: "Acceso directo",
  languageList: "Elija idioma",
  tasksHeading: "Tareas",
  readMore: "Más información",
  contacts: "¿Quién puede ayudarle?",
  phone: "Teléfono",
  email: "Correo electrónico",
  website: "Sitio web",
  lastChecked: "Última revisión",
  sourceUpdated: "Última actualización en el antiguo autopass.no",
  leaving: (name) => `Sale de autopass.no y va a ${name}.`,
  rules: "Normas y datos",
  source: "Fuente",
  exitPreview: "Salir de la vista previa",
  footerAbout: "autopass.no es el sitio web común de las empresas de peaje regionales.",
  findCompany: "Encuentre la empresa correcta",
  footerPrivacy: "No usamos cookies y no guardamos quién es usted.",
  footerNav: "Menú del pie de página",
  companiesHeading: "Gestionado por las empresas de peaje regionales",
  languages: "Idioma / Language",
  search: "Buscar",
  homePage: {
    eyebrow: "Peajes en Noruega",
    search: {
      label: "Busque o pregunte",
      description: "No escriba datos personales, como su número de identidad, en la búsqueda.",
      placeholder: "P. ej. «factura sin dispositivo» o «coche de alquiler»",
      submit: "Buscar",
    },
    contactLabel: "¿A quién debo contactar?",
    contactDescription: "Responda a un par de preguntas y lo sabrá",
    whoEyebrow: "¿Quién hace qué?",
    whoStart: "Usted",
    whoWhen: "Contáctelos cuando:",
    whoHeading: "Su contrato decide a quién debe contactar",
    whoIntro:
      "Si tiene dispositivo de peaje y contrato, es su proveedor. Sin contrato, la factura llega por correo de la empresa de peaje propietaria de la estación de peaje.",
    whoAction: "Averigüe a quién contactar",
    withAgreement: "Con contrato",
    withoutAgreement: "Sin contrato",
    issuerTitle: "Su proveedor",
    issuerExample: "p. ej. Flyt o SkyttelPASS",
    bpsOwner: "La empresa de peaje propietaria de la estación de peaje",
    passingEyebrow: "Cómo funciona",
    passingFact: "Esto ocurre cuando pasa por una estación de peaje",
    passingText:
      "El dispositivo envía una señal y se registra el paso. Sin dispositivo, se fotografía la matrícula.",
    passingAction: "Cómo funcionan los peajes",
    discountEyebrow: "Ahorre con contrato",
    discountFact: "20 % de descuento con dispositivo",
    discountText:
      "Los turismos con dispositivo y contrato tienen un 20 % de descuento. Los vehículos de cero emisiones tienen entre un 30 y un 100 %, según el proyecto.",
    discountAction: "Consiga dispositivo y contrato",
    doorsHeading: "¿Le afecta a usted?",
    doors: {
      privatperson: ["Particular", "Con o sin contrato"],
      bedrift: ["Empresa", "Coches de empresa y vehículos pesados"],
      utenlandsk: ["Conductor extranjero", FOREIGN_GREETING],
      fritak: ["Exenciones", "Movilidad reducida y otros casos"],
    },
  },
};

const de: UiStrings = {
  skip: "Zum Hauptinhalt springen",
  home: "autopass.no, Startseite",
  menu: "Menü",
  close: "Menü schließen",
  mainMenu: "Hauptmenü",
  homeLabel: "Startseite",
  shortcut: "Schnellzugriff",
  languageList: "Sprache wählen",
  tasksHeading: "Aufgaben",
  readMore: "Weiterlesen",
  contacts: "Wer kann helfen?",
  phone: "Telefon",
  email: "E-Mail",
  website: "Website",
  lastChecked: "Zuletzt geprüft",
  sourceUpdated: "Zuletzt aktualisiert auf dem alten autopass.no",
  leaving: (name) => `Sie verlassen autopass.no und gehen zu ${name}.`,
  rules: "Regeln und Fakten",
  source: "Quelle",
  exitPreview: "Vorschau beenden",
  footerAbout: "autopass.no ist die gemeinsame Website der regionalen Mautgesellschaften.",
  findCompany: "Die richtige Gesellschaft finden",
  footerPrivacy: "Wir verwenden keine Cookies und speichern nicht, wer Sie sind.",
  footerNav: "Fußzeilenmenü",
  companiesHeading: "Betrieben von den regionalen Mautgesellschaften",
  languages: "Sprache / Language",
  search: "Suche",
  homePage: {
    eyebrow: "Maut in Norwegen",
    search: {
      label: "Suchen oder fragen",
      description:
        "Geben Sie keine personenbezogenen Daten wie Ihre Personennummer in die Suche ein.",
      placeholder: "Z. B. „Rechnung ohne Mautbox“ oder „Mietwagen“",
      submit: "Suchen",
    },
    contactLabel: "Wen soll ich kontaktieren?",
    contactDescription: "Beantworten Sie ein paar Fragen, dann wissen Sie es",
    whoEyebrow: "Wer macht was?",
    whoStart: "Sie",
    whoWhen: "Kontaktieren Sie sie, wenn:",
    whoHeading: "Ihr Vertrag entscheidet, wen Sie kontaktieren",
    whoIntro:
      "Mit Mautbox und Vertrag ist es Ihr Anbieter. Ohne Vertrag kommt die Rechnung per Post von der Mautgesellschaft, der die Mautstation gehört.",
    whoAction: "Finden Sie heraus, wen Sie kontaktieren",
    withAgreement: "Mit Vertrag",
    withoutAgreement: "Ohne Vertrag",
    issuerTitle: "Ihr Anbieter",
    issuerExample: "z. B. Flyt oder SkyttelPASS",
    bpsOwner: "Die Mautgesellschaft, der die Mautstation gehört",
    passingEyebrow: "So funktioniert es",
    passingFact: "Das passiert, wenn Sie eine Mautstation passieren",
    passingText:
      "Die Mautbox sendet ein Signal, und die Durchfahrt wird erfasst. Ohne Mautbox wird das Kennzeichen fotografiert.",
    passingAction: "So funktioniert die Maut",
    discountEyebrow: "Mit Vertrag sparen",
    discountFact: "20 % Rabatt mit Mautbox",
    discountText:
      "Pkw mit Mautbox und Vertrag erhalten 20 % Rabatt. Emissionsfreie Fahrzeuge erhalten 30–100 %, je nach Projekt.",
    discountAction: "Mautbox und Vertrag besorgen",
    doorsHeading: "Betrifft Sie das?",
    doors: {
      privatperson: ["Privatperson", "Mit oder ohne Vertrag"],
      bedrift: ["Unternehmen", "Firmenwagen und schwere Fahrzeuge"],
      utenlandsk: ["Ausländische Fahrer", FOREIGN_GREETING],
      fritak: ["Befreiungen", "Eingeschränkte Mobilität und andere"],
    },
  },
};

const pl: UiStrings = {
  skip: "Przejdź do treści głównej",
  home: "autopass.no, strona główna",
  menu: "Menu",
  close: "Zamknij menu",
  mainMenu: "Menu główne",
  homeLabel: "strona główna",
  shortcut: "Na skróty",
  languageList: "Wybierz język",
  tasksHeading: "Zadania",
  readMore: "Czytaj więcej",
  contacts: "Kto może pomóc?",
  phone: "Telefon",
  email: "E-mail",
  website: "Strona internetowa",
  lastChecked: "Ostatnio sprawdzono",
  sourceUpdated: "Ostatnia aktualizacja na starej stronie autopass.no",
  leaving: (name) => `Opuszczasz autopass.no i przechodzisz do ${name}.`,
  rules: "Zasady i fakty",
  source: "Źródło",
  exitPreview: "Zakończ podgląd",
  footerAbout: "autopass.no to wspólna strona regionalnych operatorów opłat drogowych.",
  findCompany: "Znajdź właściwą firmę",
  footerPrivacy: "Nie używamy plików cookie i nie zapisujemy, kim jesteś.",
  footerNav: "Menu w stopce",
  companiesHeading: "Prowadzone przez regionalnych operatorów opłat drogowych",
  languages: "Język / Language",
  search: "Szukaj",
  homePage: {
    eyebrow: "Opłaty drogowe w Norwegii",
    search: {
      label: "Szukaj lub zapytaj",
      description: "Nie wpisuj danych osobowych, takich jak numer identyfikacyjny.",
      placeholder: "Np. „faktura bez transpondera” lub „samochód z wypożyczalni”",
      submit: "Szukaj",
    },
    contactLabel: "Z kim mam się skontaktować?",
    contactDescription: "Odpowiedz na kilka pytań, a dowiesz się",
    whoEyebrow: "Kto czym się zajmuje?",
    whoStart: "Ty",
    whoWhen: "Skontaktuj się z nimi, gdy:",
    whoHeading: "Twoja umowa decyduje, z kim się kontaktujesz",
    whoIntro:
      "Jeśli masz transponder i umowę, jest to Twój dostawca. Bez umowy faktura przychodzi pocztą od operatora opłat drogowych, do którego należy bramka.",
    whoAction: "Sprawdź, z kim się skontaktować",
    withAgreement: "Z umową",
    withoutAgreement: "Bez umowy",
    issuerTitle: "Twój dostawca",
    issuerExample: "np. Flyt lub SkyttelPASS",
    bpsOwner: "Operator opłat drogowych, do którego należy bramka",
    passingEyebrow: "Jak to działa",
    passingFact: "Co się dzieje, gdy przejeżdżasz przez bramkę",
    passingText:
      "Transponder wysyła sygnał i przejazd zostaje zarejestrowany. Bez transpondera robione jest zdjęcie tablicy rejestracyjnej.",
    passingAction: "Jak działają opłaty drogowe",
    discountEyebrow: "Oszczędzaj z umową",
    discountFact: "20% zniżki z transponderem",
    discountText:
      "Samochody osobowe z transponderem i umową mają 20% zniżki. Pojazdy zeroemisyjne mają 30–100%, zależnie od projektu.",
    discountAction: "Zdobądź transponder i umowę",
    doorsHeading: "Czy to Ciebie dotyczy?",
    doors: {
      privatperson: ["Osoba prywatna", "Z umową lub bez"],
      bedrift: ["Firma", "Samochody służbowe i pojazdy ciężkie"],
      utenlandsk: ["Kierowca z zagranicy", FOREIGN_GREETING],
      fritak: ["Zwolnienia", "Osoby z niepełnosprawnością ruchową i inni"],
    },
  },
};

/** Every locale has its own interface strings: TypeScript requires all five and every key. */
export const UI_STRINGS: Record<Locale, UiStrings> = { nb, en, es, de, pl };

export function t(locale: string): UiStrings {
  return UI_STRINGS[isLocale(locale) ? locale : BASE_LANGUAGE];
}

/**
 * The language t(locale) is written in when it is not the page's own. Every locale has its own
 * strings, so only something that is not a locale gets nb. Put it on `lang` around interface
 * strings (WCAG 3.1.2). A new language in LANGS does not type-check until it has strings here.
 */
export function fallbackLang(locale: string): string | undefined {
  return isLocale(locale) ? undefined : BASE_LANGUAGE;
}

// Short texts written in every language, so they never fall back to nb inside text in another
// language: a notice is always in the page language (document i18n), and so is the 404.

type NoticeToneLabels = { info: string; warning: string; danger: string };

const NOTICE_TONE: Record<Locale, NoticeToneLabels> = {
  nb: { info: "Informasjon:", warning: "Advarsel:", danger: "Viktig:" },
  en: { info: "Information:", warning: "Warning:", danger: "Important:" },
  es: { info: "Información:", warning: "Advertencia:", danger: "Importante:" },
  de: { info: "Information:", warning: "Warnung:", danger: "Wichtig:" },
  pl: { info: "Informacja:", warning: "Ostrzeżenie:", danger: "Ważne:" },
};

/** Spoken tone before a notice (NoticeBanner labels), in the page language. */
export function noticeToneLabels(locale: string): NoticeToneLabels {
  return NOTICE_TONE[isLocale(locale) ? locale : BASE_LANGUAGE];
}

export type NotFoundText = {
  title: string;
  body: string;
  /** Link to the home page; `homeRest` completes the sentence after it. */
  home: string;
  homeRest: string;
};

const NOT_FOUND: Record<Locale, NotFoundText> = {
  nb: {
    title: "Vi fant ikke siden",
    body: "Siden kan være flyttet etter at autopass.no ble fornyet.",
    home: "Gå til forsiden",
    homeRest: " og velg hva du skal gjøre.",
  },
  en: {
    title: "We could not find the page",
    body: "The page may have moved when autopass.no was renewed.",
    home: "Go to the front page",
    homeRest: " and choose what you want to do.",
  },
  es: {
    title: "No encontramos la página",
    body: "Es posible que la página se haya movido al renovarse autopass.no.",
    home: "Vaya a la página de inicio",
    homeRest: " y elija lo que quiere hacer.",
  },
  de: {
    title: "Wir haben die Seite nicht gefunden",
    body: "Die Seite wurde möglicherweise verschoben, als autopass.no erneuert wurde.",
    home: "Gehen Sie zur Startseite",
    homeRest: " und wählen Sie, was Sie tun möchten.",
  },
  pl: {
    title: "Nie znaleźliśmy strony",
    body: "Strona mogła zostać przeniesiona po odnowieniu autopass.no.",
    home: "Przejdź do strony głównej",
    homeRest: " i wybierz, co chcesz zrobić.",
  },
};

/** 404 text in the locale; nb for anything that is not a locale. */
export function notFoundText(locale: string): NotFoundText {
  return NOT_FOUND[isLocale(locale) ? locale : BASE_LANGUAGE];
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
