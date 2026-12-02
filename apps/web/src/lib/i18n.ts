import { BASE_LANGUAGE, isLocale, type Locale } from "@autopass/cms/languages";

// Interface strings for the site chrome. Content comes from Sanity; these move to uiString later.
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
      utenlandsk: ["Utenlandsk bilist", "Driving in Norway · Jazda po Norwegii"],
      fritak: ["Fritak", "Forflytningshemmede og andre"],
    } as Record<"privatperson" | "bedrift" | "utenlandsk" | "fritak", [string, string]>,
  },
};

type Strings = typeof nb;

const en: Strings = {
  ...nb,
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
  leaving: (name: string) => `You are leaving autopass.no for ${name}.`,
  rules: "Rules and facts",
  source: "Source",
  exitPreview: "Exit preview",
  footerAbout: "autopass.no is the shared website of the regional toll road companies.",
  findCompany: "Find the right company",
  footerPrivacy: "We use no cookies and do not store who you are.",
  footerNav: "Footer menu",
  companiesHeading: "Run by the regional toll road companies",
  search: "Search",
  homePage: {
    eyebrow: "Road tolls in Norway",
    search: {
      label: "Search or ask",
      description: "Do not enter personal data, such as your national identity number.",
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
      "With a tag and an agreement, it is your issuer. Without an agreement, the invoice comes by post from the toll road company that owns the toll station.",
    whoAction: "Find out who to contact",
    withAgreement: "With an agreement",
    withoutAgreement: "Without an agreement",
    issuerTitle: "Your issuer",
    issuerExample: "e.g. Flyt or SkyttelPASS",
    bpsOwner: "The toll road company that owns the toll station",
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
      utenlandsk: ["Foreign driver", "Driving in Norway · Jazda po Norwegii"],
      fritak: ["Exemptions", "Reduced mobility and others"],
    },
  },
};

const STRINGS: Partial<Record<Locale, Strings>> = { nb, en };

export function t(locale: string): Strings {
  return (isLocale(locale) ? STRINGS[locale] : undefined) ?? STRINGS[BASE_LANGUAGE] ?? nb;
}

/**
 * The language t(locale) is written in when it is not the page's own: es, de and pl have no
 * interface strings yet and fall back to nb. Put it on `lang` around those strings (WCAG 3.1.2).
 */
export function fallbackLang(locale: string): string | undefined {
  return isLocale(locale) && STRINGS[locale] ? undefined : BASE_LANGUAGE;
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
