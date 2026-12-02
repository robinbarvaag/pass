// Interface strings for the wizards. nb is the source; en is translated. es, de and pl fall back to
// nb and the wizard marks that text with lang="nb" (WCAG 3.1.2). Moves to uiString later.
import { BASE_LANGUAGE, isLocale, type Locale } from "@autopass/cms/languages";
import type { HandoffPurpose, NoneReason, Question } from "@autopass/core/routing";
import type { IssuerGridProps, RoadStep } from "@autopass/ui";

type QuestionText = { title: string; hint?: string };

const nb = {
  back: "Tilbake",
  changePostcode: (pc: string) => `Endre postnummer (${pc})`,
  next: "Neste",
  startOver: "Start på nytt",
  privacy: "Vi lagrer ikke svarene dine. De brukes bare til å finne riktig selskap.",
  step: (c: number, t: number) => `Steg ${c} av ${t}`,
  done: (n: number) => `Steg ${n} av ${n} · Full signal`,
  found: "Vi har funnet riktig selskap",
  chooseOne: "Velg ett av alternativene.",
  unknown: "Jeg vet ikke",

  questions: <Record<Question, QuestionText>>{
    postcode: { title: "Hvor er du folkeregistrert?" },
    kommune: {
      title: "Hvilken kommune bor du i?",
      hint: "Postnummeret ditt går over flere kommuner.",
    },
    invoiceSender: {
      title: "Hvem står øverst på fakturaen?",
      hint: "Se etter logoen eller navnet i brevhodet.",
    },
    hasAgreement: {
      title: "Har du avtale med en brikkeutsteder?",
      hint: "For eksempel Flyt, AutoSync eller SkyttelPASS. Avtalen gir rabatt og samlet faktura.",
    },
    issuer: {
      title: "Hvem har du avtale med?",
      hint: "Utstederen står på avtalen og på brikken.",
    },
    station: {
      title: "Hvilket bompengeprosjekt gjelder det?",
      hint: "Det er selskapet som eier bomstasjonen, som behandler saken.",
    },
    fritakType: {
      title: "Hva slags fritak gjelder det?",
      hint: "Fritak behandles av ulike selskap, avhengig av type.",
    },
    vehicleOrigin: { title: "Hvor er kjøretøyet registrert?" },
  },

  summary: {
    title: "Dine svar",
    change: "Endre",
    labels: <Record<Question, string>>{
      postcode: "Postnummer",
      kommune: "Kommune",
      invoiceSender: "Øverst på fakturaen",
      hasAgreement: "Avtale med brikkeutsteder",
      issuer: "Utsteder",
      station: "Bompengeprosjekt",
      fritakType: "Fritak",
      vehicleOrigin: "Kjøretøyet er registrert",
    },
  },
  whyAsk: {
    title: "Hvorfor spør vi?",
    questions: <Record<Question, string>>{
      postcode:
        "Bompengeselskapet der du bor, behandler fritak og spørsmål om bosted. Postnummeret viser hvilket selskap det er.",
      kommune:
        "Noen postnummer går over flere kommuner, og kommunene kan høre til ulike bompengeselskap.",
      invoiceSender:
        "Den som sender fakturaen, er den som kan svare på den. Med avtale er det utstederen din, uten avtale bompengeselskapet.",
      hasAgreement:
        "Med avtale går du til utstederen din. Uten avtale går du til bompengeselskapet som eier bomstasjonen.",
      issuer: "Utstederen du har avtale med, sender fakturaen og svarer på spørsmål om den.",
      station: "Selskapet som eier bomstasjonen, behandler saken.",
      fritakType: "Ulike fritak behandles av ulike selskap.",
      vehicleOrigin:
        "Kjøretøy registrert i utlandet uten avtale får fakturaen fra Epass24, ikke fra et norsk bompengeselskap.",
    },
    outcome: "Vi spør bare om det som avgjør hvilket selskap som kan hjelpe deg.",
  },
  postcodeUnknown: "Vet du ikke postnummeret? Finn selskapet i kartet",
  invoiceAside: {
    saveEyebrow: "Spar med avtale",
    saveFact: "Spar opptil 20 %",
    saveText:
      "Med brikke og avtale får personbiler 20 % rabatt. Nullutslippskjøretøy får 30–100 %, avhengig av bompengeprosjekt.",
    saveAction: "Skaff brikke og avtale",
    fraudTitle: "Ser fakturaen rar ut?",
    fraudText:
      "AutoPASS sender ikke ut SMS eller e-post med betalingskrav. Alle pengekrav med avsender AutoPASS er svindel.",
    fraudLink: "Svindel på SMS og e-post (Statens vegvesen)",
  },

  postcodeLead: {
    "finn-bps": "Bompengeselskapet der du bor, hjelper deg med fritak og spørsmål om bosted.",
    fritak: "Dette fritaket søkes hos bompengeselskapet der du bor.",
    other: "Vi bruker postnummeret til å finne bompengeselskapet der du bor.",
  },
  postcodeLabel: "Postnummer",
  postcodeDescription: "Fire siffer, for eksempel 5003.",
  postcodeSubmit: "Vis hvem som hjelper deg",
  postcodeErrors: {
    invalidPostcode: "Postnummeret må være fire siffer, for eksempel 5003.",
    unknownPostcode: (pc: string) => `Vi fant ikke postnummeret ${pc}. Sjekk at det er riktig.`,
    poBox: (pc: string) => `${pc} er et postboksnummer. Skriv postnummeret der du bor.`,
  },

  options: {
    yes: "Ja",
    no: "Nei",
    norsk: "I Norge",
    utenlandsk: "I utlandet",
    unknownSender: "Vi finner det ut med ett spørsmål til.",
    unknownFritak: "Vi finner bompengeselskapet der du bor.",
  },
  senderGroups: {
    bps: "Bompengeselskap",
    issuer: "Utsteder (du har brikkeavtale)",
    epass24: "Utenlandsk kjøretøy",
  },

  deadEnds: {
    svalbard: {
      title: "Svalbard har ikke bompenger",
      body: "Postnummeret ditt er på Svalbard. Der er det ingen bomstasjoner, så du trenger ikke et bompengeselskap.",
    },
    unmappedKommune: {
      title: "Vi fant ikke bompengeselskapet for kommunen din",
      body: "Kommunen er ikke koblet til et bompengeselskap hos oss ennå. Ta kontakt med et av bompengeselskapene, så hjelper de deg videre.",
    },
    unknownActor: {
      title: "Vi fant ikke selskapet",
      body: "Vi har ikke kontaktinformasjon for dette selskapet. Gå tilbake og prøv igjen, eller kontakt et av bompengeselskapene.",
    },
    noStations: {
      title: "Vi har ikke oversikt over prosjektene ennå",
      body: "Vi kan ikke finne bompengeprosjektet for deg her ennå. Kontakt bompengeselskapet som eier bomstasjonen, så hjelper de deg.",
    },
  } satisfies Record<
    Exclude<NoneReason, "invalidPostcode" | "unknownPostcode" | "poBox"> | "noStations",
    { title: string; body: string }
  >,
  bpsListHeading: "Bompengeselskapene",
  tryAgain: "Prøv et annet postnummer",

  choose: {
    chooseIssuer: {
      title: "Velg en utsteder",
      lead: "Du får brikke og avtale hos en utsteder. Velg den som passer deg.",
    },
    heavyVehicleTagRequired: {
      title: "Velg en utsteder for tunge kjøretøy",
      lead: "Kjøretøy over 3,5 tonn som brukes i næring, må ha bombrikke. Disse utstederne har brikker for tunge kjøretøy.",
    },
    heavyFilter: "Tungt kjøretøy over 3,5 tonn? Vis bare utstedere for tunge kjøretøy",
    allIssuers: "Vis alle utstederne",
    go: (name: string) => `Gå til ${name}`,
    how: "Slik velger du",
    listHeading: "Godkjente AutoPASS-utstedere",
    steps: [
      {
        title: "Velg en utsteder",
        body: "Alle er godkjente AutoPASS-utstedere, og brikka kan også brukes ellers i Europa.",
      },
      {
        title: "Inngå avtale og få brikke",
        body: "Brukeravtalen og brikka får du hos utstederen du velger.",
      },
      {
        title: "Få rabatt og faktura samlet",
        body: "Med avtale og brikke får personbiler 20 % rabatt. Fakturaen kommer fra utstederen.",
      },
    ] as RoadStep[],
    // The nb defaults live in IssuerGrid.
    issuerLabels: {} as NonNullable<IssuerGridProps["labels"]>,
  },

  card: {
    title: (name: string) => `${name} kan hjelpe deg`,
    eyebrowBps: "Ditt bompengeselskap",
    eyebrow: "Dette selskapet kan hjelpe deg",
    why: (name: string) => `Hvorfor ${name}`,
    prepare: "Dette trenger du",
    wrongCompany: "Feil selskap?",
    reviewed: (date: string) => `Sist kontrollert ${date}`,
    leaving: (host: string) => `Du forlater autopass.no og går til ${host}.`,
    share: "Del kortet",
    print: "Skriv ut",
    copied: "Lenken til kortet er kopiert.",
    action: {
      fritak: (n: string) => `Søk fritak hos ${n}`,
      faktura: (n: string) => `Se fakturaen hos ${n}`,
      klage: (n: string) => `Klag hos ${n}`,
      kontakt: (n: string) => `Kontakt ${n}`,
      avtale: (n: string) => `Skaff brikke og avtale hos ${n}`,
      registrering: (n: string) => `Registrer kjøretøyet hos ${n}`,
    } satisfies Record<HandoffPurpose, (name: string) => string>,
    noAgreementTitle: "Har du ikke avtale ennå?",
    noAgreementBody:
      "Fritaket krever avtale med en godkjent AutoPASS-utsteder. Med avtale får du også rabatt på passeringene.",
  },

  reasons: {
    bosted: (place: string) => `Du er folkeregistrert i ${place}.`,
    bostedWhy: "Det er bompengeselskapet der du bor, som behandler saken.",
    bostedCompany: (name: string) => `${name} er bompengeselskapet der du bor.`,
    postcodeOverride: (pc: string, name: string) => `Postnummeret ${pc} hører til ${name}.`,
    invoiceSender: (name: string) =>
      `${name} står øverst på fakturaen. Det er avsenderen som kan svare på fakturaen og behandle saken.`,
    agreementIssuer: (name: string) =>
      `Du har avtale med ${name}. Utstederen du har avtale med, sender fakturaen og behandler saken.`,
    stationOwner: (station: string, name: string) =>
      `${station} hører til ${name}. Selskapet som eier bomstasjonen, behandler saken.`,
    foreignNoAgreement:
      "Kjøretøyet er registrert i utlandet og har ikke avtale. Da sendes fakturaen fra Epass24, som også tar imot spørsmål og klager.",
    kommune: (name: string) => `${name} kommune`,
  },
};

export type FlowStrings = typeof nb;

const en: FlowStrings = {
  back: "Back",
  changePostcode: (pc) => `Change postcode (${pc})`,
  next: "Next",
  startOver: "Start again",
  privacy: "We do not store your answers. They are only used to find the right company.",
  step: (c, t) => `Step ${c} of ${t}`,
  done: (n) => `Step ${n} of ${n} · Full signal`,
  found: "We have found the right company",
  chooseOne: "Choose one of the options.",
  unknown: "I don't know",
  questions: {
    postcode: { title: "Where are you registered as living?" },
    kommune: {
      title: "Which municipality do you live in?",
      hint: "Your postcode covers more than one municipality.",
    },
    invoiceSender: {
      title: "Whose name is at the top of the invoice?",
      hint: "Look for the logo or name in the letterhead.",
    },
    hasAgreement: {
      title: "Do you have an agreement with a tag issuer?",
      hint: "For example Flyt, AutoSync or SkyttelPASS. The agreement gives discounts and one invoice.",
    },
    issuer: {
      title: "Who is your agreement with?",
      hint: "The issuer is named on the agreement and the tag.",
    },
    station: {
      title: "Which toll project is it about?",
      hint: "The company that owns the toll station handles the case.",
    },
    fritakType: {
      title: "What kind of exemption is it?",
      hint: "Different companies handle exemptions, depending on the type.",
    },
    vehicleOrigin: { title: "Where is the vehicle registered?" },
  },
  summary: {
    title: "Your answers",
    change: "Change",
    labels: {
      postcode: "Postcode",
      kommune: "Municipality",
      invoiceSender: "Top of the invoice",
      hasAgreement: "Agreement with a tag issuer",
      issuer: "Issuer",
      station: "Toll project",
      fritakType: "Exemption",
      vehicleOrigin: "Vehicle registered",
    },
  },
  whyAsk: {
    title: "Why do we ask?",
    questions: {
      postcode:
        "The toll company where you live handles exemptions and questions about residence. The postcode tells us which company that is.",
      kommune:
        "Some postcodes cover more than one municipality, and the municipalities can belong to different toll companies.",
      invoiceSender:
        "The sender of the invoice is the one who can answer it. With an agreement that is your issuer, without one the toll company.",
      hasAgreement:
        "With an agreement you go to your issuer. Without one you go to the toll company that owns the toll station.",
      issuer:
        "The issuer you have an agreement with sends the invoice and answers questions about it.",
      station: "The company that owns the toll station handles the case.",
      fritakType: "Different companies handle different exemptions.",
      vehicleOrigin:
        "Vehicles registered abroad without an agreement get the invoice from Epass24, not from a Norwegian toll company.",
    },
    outcome: "We only ask what decides which company can help you.",
  },
  postcodeUnknown: "Don't know the postcode? Find the company on the map",
  invoiceAside: {
    saveEyebrow: "Save with an agreement",
    saveFact: "Save up to 20 %",
    saveText:
      "Cars with a tag and an agreement get a 20 % discount. Zero-emission vehicles get 30–100 %, depending on the toll project.",
    saveAction: "Get a tag and an agreement",
    fraudTitle: "Does the invoice look odd?",
    fraudText:
      "AutoPASS does not send payment demands by text message or e-mail. Every payment demand with AutoPASS as the sender is fraud.",
    fraudLink: "Fraud by text message and e-mail (Norwegian Public Roads Administration)",
  },
  postcodeLead: {
    "finn-bps":
      "The toll company where you live helps you with exemptions and questions about residence.",
    fritak: "You apply for this exemption with the toll company where you live.",
    other: "We use the postcode to find the toll company where you live.",
  },
  postcodeLabel: "Postcode",
  postcodeDescription: "Four digits, for example 5003.",
  postcodeSubmit: "Show who can help you",
  postcodeErrors: {
    invalidPostcode: "The postcode must be four digits, for example 5003.",
    unknownPostcode: (pc) => `We could not find the postcode ${pc}. Check that it is correct.`,
    poBox: (pc) => `${pc} is a PO box number. Enter the postcode where you live.`,
  },
  options: {
    yes: "Yes",
    no: "No",
    norsk: "In Norway",
    utenlandsk: "Abroad",
    unknownSender: "We will find out with one more question.",
    unknownFritak: "We will find the toll company where you live.",
  },
  senderGroups: {
    bps: "Toll company",
    issuer: "Issuer (you have a tag agreement)",
    epass24: "Foreign vehicle",
  },
  deadEnds: {
    svalbard: {
      title: "Svalbard has no tolls",
      body: "Your postcode is on Svalbard. There are no toll stations there, so you do not need a toll company.",
    },
    unmappedKommune: {
      title: "We could not find the toll company for your municipality",
      body: "Your municipality is not linked to a toll company with us yet. Contact one of the toll companies and they will help you.",
    },
    unknownActor: {
      title: "We could not find the company",
      body: "We have no contact details for this company. Go back and try again, or contact one of the toll companies.",
    },
    noStations: {
      title: "We do not have an overview of the projects yet",
      body: "We cannot find the toll project for you here yet. Contact the toll company that owns the toll station and they will help you.",
    },
  },
  bpsListHeading: "The toll companies",
  tryAgain: "Try another postcode",
  choose: {
    chooseIssuer: {
      title: "Choose an issuer",
      lead: "You get a tag and an agreement from an issuer. Choose the one that suits you.",
    },
    heavyVehicleTagRequired: {
      title: "Choose an issuer for heavy vehicles",
      lead: "Vehicles over 3.5 tonnes used for business must have a toll tag. These issuers have tags for heavy vehicles.",
    },
    heavyFilter: "Heavy vehicle over 3.5 tonnes? Show only issuers for heavy vehicles",
    allIssuers: "Show all issuers",
    go: (name) => `Go to ${name}`,
    how: "How to choose",
    listHeading: "Approved AutoPASS issuers",
    steps: [
      {
        title: "Choose an issuer",
        body: "All are approved AutoPASS issuers, and the tag also works elsewhere in Europe.",
      },
      {
        title: "Sign an agreement and get a tag",
        body: "You get the agreement and the tag from the issuer you choose.",
      },
      {
        title: "Get a discount and one invoice",
        body: "With an agreement and a tag, cars get a 20 % discount. The invoice comes from the issuer.",
      },
    ],
    issuerLabels: {
      audiences: "Suitable for",
      audience: {
        privatperson: "Private",
        bedrift: "Business",
        utenlandsk: "Foreign",
        tunge: "Heavy vehicles",
      },
      go: (n) => `Go to ${n}`,
      leaving: (d) => `You are leaving autopass.no for ${d}.`,
    },
  },
  card: {
    title: (name) => `${name} can help you`,
    eyebrowBps: "Your toll company",
    eyebrow: "This company can help you",
    why: (name) => `Why ${name}`,
    prepare: "What you need",
    wrongCompany: "Wrong company?",
    reviewed: (date) => `Last checked ${date}`,
    leaving: (host) => `You are leaving autopass.no and going to ${host}.`,
    share: "Share the card",
    print: "Print",
    copied: "The link to the card has been copied.",
    action: {
      fritak: (n) => `Apply for an exemption with ${n}`,
      faktura: (n) => `See the invoice at ${n}`,
      klage: (n) => `Appeal to ${n}`,
      kontakt: (n) => `Contact ${n}`,
      avtale: (n) => `Get a tag and agreement from ${n}`,
      registrering: (n) => `Register the vehicle with ${n}`,
    },
    noAgreementTitle: "No agreement yet?",
    noAgreementBody:
      "The exemption requires an agreement with an approved AutoPASS issuer. The agreement also gives you discounts.",
  },
  reasons: {
    bosted: (place) => `You are registered as living in ${place}.`,
    bostedWhy: "The toll company where you live handles the case.",
    bostedCompany: (name) => `${name} is the toll company where you live.`,
    postcodeOverride: (pc, name) => `The postcode ${pc} belongs to ${name}.`,
    invoiceSender: (name) =>
      `${name} is at the top of the invoice. The sender can answer questions about it and handle the case.`,
    agreementIssuer: (name) =>
      `You have an agreement with ${name}. Your issuer sends the invoice and handles the case.`,
    stationOwner: (station, name) =>
      `${station} belongs to ${name}. The company that owns the toll station handles the case.`,
    foreignNoAgreement:
      "The vehicle is registered abroad and has no agreement. The invoice then comes from Epass24, which also handles questions and appeals.",
    kommune: (name) => `${name} municipality`,
  },
};

const STRINGS: Partial<Record<Locale, FlowStrings>> = { nb, en };

// The page title cannot carry lang, so the error prefix exists in every language.
const ERROR_PREFIX: Record<Locale, string> = {
  nb: "Feil",
  en: "Error",
  es: "Error",
  de: "Fehler",
  pl: "Błąd",
};

/** Title of a step that came back with an error: «Feil: Finn bompengeselskap» (WCAG 3.3.1). */
export function errorTitle(title: string, locale: string): string {
  return `${ERROR_PREFIX[isLocale(locale) ? locale : BASE_LANGUAGE]}: ${title}`;
}

/** Strings for the locale, and the language they are actually written in. */
export function flowStrings(locale: string): { s: FlowStrings; lang: Locale } {
  const own = isLocale(locale) ? STRINGS[locale] : undefined;
  if (own && isLocale(locale)) return { s: own, lang: locale };
  return { s: nb, lang: BASE_LANGUAGE };
}
