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
  footerPrivacy: "Vi bruker ikke informasjonskapsler og lagrer ikke hvem du er.",
  footerNav: "Bunnmeny",
  companiesHeading: "Drevet av de regionale bompengeselskapene",
  languages: "Språk / Language",
  noticeTone: { info: "Informasjon:", warning: "Advarsel:", danger: "Viktig:" },
  homePage: {
    eyebrow: "Bompenger i Norge",
    postcodeLabel: "Finn ditt bompengeselskap",
    postcodeDescription: "Skriv postnummeret der du bor, fire siffer. Vi lagrer det ikke.",
    postcodeSubmit: "Finn selskap",
    whoEyebrow: "Hvem gjør hva?",
    whoStart: "Du",
    whoWhen: "Kontakt dem når:",
    whoHeading: "Avtalen din bestemmer hvem du kontakter",
    whoIntro:
      "Har du brikke og avtale, er det utstederen din. Uten avtale kommer fakturaen i posten fra bompengeselskapet som eier bomstasjonen.",
    whoAction: "Finn ut hvem du skal kontakte",
    issuerTitle: "Utstederen din",
    issuerWho: "For eksempel Flyt eller SkyttelPASS",
    issuerSummary: "Sender fakturaen når du har brikke og avtale, og svarer på spørsmål om den.",
    issuerWhen: "du har brikke og avtale.",
    bpsTitle: "Bompengeselskapet",
    bpsWho: "Fjellinjen, Vegfinans, Ferde, Vegamot eller Bompengeselskap Nord",
    bpsSummary: "Eier bomstasjonen og sender fakturaen i posten når du ikke har avtale.",
    bpsWhen: "du ikke har avtale, eller vil søke fritak.",
    schemeTitle: "AutoPASS",
    schemeWho: "Samarbeidet mellom bompengeselskapene",
    schemeSummary:
      "Samler informasjonen her. AutoPASS sender aldri SMS eller e-post med betalingskrav.",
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
  noticeTone: { info: "Information:", warning: "Warning:", danger: "Important:" },
  homePage: {
    eyebrow: "Road tolls in Norway",
    postcodeLabel: "Find your toll road company",
    postcodeDescription: "Enter the postcode where you live, four digits. We do not store it.",
    postcodeSubmit: "Find company",
    whoEyebrow: "Who does what?",
    whoStart: "You",
    whoWhen: "Contact them when:",
    whoHeading: "Your agreement decides who you contact",
    whoIntro:
      "With a tag and an agreement, it is your issuer. Without an agreement, the invoice comes by post from the toll road company that owns the toll station.",
    whoAction: "Find out who to contact",
    issuerTitle: "Your issuer",
    issuerWho: "For example Flyt or SkyttelPASS",
    issuerSummary:
      "Sends the invoice when you have a tag and an agreement, and answers questions about it.",
    issuerWhen: "you have a tag and an agreement.",
    bpsTitle: "The toll road company",
    bpsWho: "Fjellinjen, Vegfinans, Ferde, Vegamot or Bompengeselskap Nord",
    bpsSummary: "Owns the toll station and sends the invoice by post when you have no agreement.",
    bpsWhen: "you have no agreement, or want to apply for an exemption.",
    schemeTitle: "AutoPASS",
    schemeWho: "The partnership of the toll road companies",
    schemeSummary:
      "Brings the information together here. AutoPASS never sends text messages or emails demanding payment.",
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
