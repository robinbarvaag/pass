// Interface strings for the wizards in all five site languages. nb is the source; en, es, de and pl
// are AI translations, not yet reviewed (glossary: docs/oversettelse/ordliste.md). Moves to
// uiString later.
import { BASE_LANGUAGE, isLocale, type Locale } from "@autopass/cms/languages";
import type { HandoffPurpose, NoneReason, Question } from "@autopass/core/routing";
import type { IssuerGridProps, RoadStep } from "@autopass/ui";

type QuestionText = { title: string; hint?: string };
type IssuerLabels = Required<
  Pick<NonNullable<IssuerGridProps["labels"]>, "audiences" | "go" | "leaving">
> & {
  audience: Required<NonNullable<NonNullable<IssuerGridProps["labels"]>["audience"]>>;
};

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
    // Same words as the IssuerGrid defaults, spelled out so every language has every label.
    issuerLabels: {
      audiences: "Passer for",
      audience: {
        privatperson: "Privat",
        bedrift: "Bedrift",
        utenlandsk: "Utenlandsk",
        tunge: "Tunge kjøretøy",
      },
      go: (n: string) => `Gå til ${n}`,
      leaving: (d: string) => `Du forlater autopass.no og går til ${d}.`,
    } as IssuerLabels,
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

const es: FlowStrings = {
  back: "Atrás",
  changePostcode: (pc) => `Cambiar el código postal (${pc})`,
  next: "Siguiente",
  startOver: "Empezar de nuevo",
  privacy: "No guardamos sus respuestas. Solo se usan para encontrar la empresa correcta.",
  step: (c, t) => `Paso ${c} de ${t}`,
  done: (n) => `Paso ${n} de ${n} · Señal completa`,
  found: "Hemos encontrado la empresa correcta",
  chooseOne: "Elija una de las opciones.",
  unknown: "No lo sé",
  questions: {
    postcode: { title: "¿Dónde tiene su domicilio registrado?" },
    kommune: {
      title: "¿En qué municipio vive?",
      hint: "Su código postal abarca varios municipios.",
    },
    invoiceSender: {
      title: "¿Quién aparece en la parte superior de la factura?",
      hint: "Busque el logotipo o el nombre en el membrete.",
    },
    hasAgreement: {
      title: "¿Tiene contrato con un proveedor de servicios de peaje?",
      hint: "Por ejemplo Flyt, AutoSync o SkyttelPASS. El contrato da descuento y una sola factura.",
    },
    issuer: {
      title: "¿Con quién tiene el contrato?",
      hint: "El proveedor aparece en el contrato y en el dispositivo.",
    },
    station: {
      title: "¿De qué proyecto de peaje se trata?",
      hint: "La empresa propietaria de la estación de peaje es la que tramita el caso.",
    },
    fritakType: {
      title: "¿Qué tipo de exención es?",
      hint: "Las exenciones las tramitan distintas empresas, según el tipo.",
    },
    vehicleOrigin: { title: "¿Dónde está matriculado el vehículo?" },
  },
  summary: {
    title: "Sus respuestas",
    change: "Cambiar",
    labels: {
      postcode: "Código postal",
      kommune: "Municipio",
      invoiceSender: "Parte superior de la factura",
      hasAgreement: "Contrato con un proveedor",
      issuer: "Proveedor",
      station: "Proyecto de peaje",
      fritakType: "Exención",
      vehicleOrigin: "Vehículo matriculado",
    },
  },
  whyAsk: {
    title: "¿Por qué lo preguntamos?",
    questions: {
      postcode:
        "La empresa de peaje de la zona donde vive tramita las exenciones y las preguntas sobre residencia. El código postal indica qué empresa es.",
      kommune:
        "Algunos códigos postales abarcan varios municipios, y estos pueden pertenecer a distintas empresas de peaje.",
      invoiceSender:
        "Quien envía la factura es quien puede responder sobre ella. Con contrato es su proveedor; sin contrato, la empresa de peaje.",
      hasAgreement:
        "Con contrato, acuda a su proveedor. Sin contrato, acuda a la empresa de peaje propietaria de la estación de peaje.",
      issuer:
        "El proveedor con el que tiene contrato envía la factura y responde a las preguntas sobre ella.",
      station: "La empresa propietaria de la estación de peaje tramita el caso.",
      fritakType: "Distintas empresas tramitan distintas exenciones.",
      vehicleOrigin:
        "Los vehículos matriculados en el extranjero sin contrato reciben la factura de Epass24, no de una empresa de peaje noruega.",
    },
    outcome: "Solo preguntamos lo que decide qué empresa puede ayudarle.",
  },
  postcodeUnknown: "¿No sabe el código postal? Busque la empresa en el mapa",
  invoiceAside: {
    saveEyebrow: "Ahorre con contrato",
    saveFact: "Ahorre hasta un 20 %",
    saveText:
      "Con dispositivo y contrato, los turismos tienen un 20 % de descuento. Los vehículos de cero emisiones tienen entre un 30 y un 100 %, según el proyecto de peaje.",
    saveAction: "Consiga dispositivo y contrato",
    fraudTitle: "¿La factura parece extraña?",
    fraudText:
      "AutoPASS no envía SMS ni correos electrónicos con solicitudes de pago. Toda solicitud de pago con AutoPASS como remitente es un fraude.",
    fraudLink:
      "Fraude por SMS y correo electrónico (Statens vegvesen, la Administración Noruega de Carreteras)",
  },
  postcodeLead: {
    "finn-bps":
      "La empresa de peaje de la zona donde vive le ayuda con exenciones y preguntas sobre residencia.",
    fritak: "Esta exención se solicita a la empresa de peaje de la zona donde vive.",
    other: "Usamos el código postal para encontrar la empresa de peaje de la zona donde vive.",
  },
  postcodeLabel: "Código postal",
  postcodeDescription: "Cuatro cifras, por ejemplo 5003.",
  postcodeSubmit: "Ver quién puede ayudarle",
  postcodeErrors: {
    invalidPostcode: "El código postal debe tener cuatro cifras, por ejemplo 5003.",
    unknownPostcode: (pc) => `No encontramos el código postal ${pc}. Compruebe que es correcto.`,
    poBox: (pc) =>
      `${pc} es un código de apartado de correos. Escriba el código postal de donde vive.`,
  },
  options: {
    yes: "Sí",
    no: "No",
    norsk: "En Noruega",
    utenlandsk: "En el extranjero",
    unknownSender: "Lo averiguaremos con una pregunta más.",
    unknownFritak: "Buscaremos la empresa de peaje de la zona donde vive.",
  },
  senderGroups: {
    bps: "Empresa de peaje",
    issuer: "Proveedor (tiene contrato de dispositivo)",
    epass24: "Vehículo extranjero",
  },
  deadEnds: {
    svalbard: {
      title: "En Svalbard no hay peajes",
      body: "Su código postal está en Svalbard. Allí no hay estaciones de peaje, así que no necesita una empresa de peaje.",
    },
    unmappedKommune: {
      title: "No encontramos la empresa de peaje de su municipio",
      body: "Su municipio aún no está vinculado a ninguna empresa de peaje en nuestro sistema. Contacte con una de las empresas de peaje y le ayudarán.",
    },
    unknownActor: {
      title: "No encontramos la empresa",
      body: "No tenemos datos de contacto de esta empresa. Vuelva atrás e inténtelo de nuevo, o contacte con una de las empresas de peaje.",
    },
    noStations: {
      title: "Aún no tenemos la lista de proyectos",
      body: "Todavía no podemos encontrar aquí el proyecto de peaje. Contacte con la empresa de peaje propietaria de la estación de peaje y le ayudarán.",
    },
  },
  bpsListHeading: "Las empresas de peaje",
  tryAgain: "Pruebe con otro código postal",
  choose: {
    chooseIssuer: {
      title: "Elija un proveedor",
      lead: "El dispositivo y el contrato se consiguen a través de un proveedor. Elija el que le convenga.",
    },
    heavyVehicleTagRequired: {
      title: "Elija un proveedor para vehículos pesados",
      lead: "Los vehículos de más de 3,5 toneladas de uso profesional deben llevar dispositivo de peaje. Estos proveedores tienen dispositivos para vehículos pesados.",
    },
    heavyFilter:
      "¿Vehículo pesado de más de 3,5 toneladas? Mostrar solo proveedores para vehículos pesados",
    allIssuers: "Mostrar todos los proveedores",
    go: (name) => `Ir a ${name}`,
    how: "Cómo elegir",
    listHeading: "Proveedores AutoPASS autorizados",
    steps: [
      {
        title: "Elija un proveedor",
        body: "Todos son proveedores AutoPASS autorizados, y el dispositivo también funciona en otros países de Europa.",
      },
      {
        title: "Firme el contrato y reciba el dispositivo",
        body: "El contrato y el dispositivo se los da el proveedor que elija.",
      },
      {
        title: "Obtenga descuento y una sola factura",
        body: "Con contrato y dispositivo, los turismos tienen un 20 % de descuento. La factura la envía el proveedor.",
      },
    ],
    issuerLabels: {
      audiences: "Adecuado para",
      audience: {
        privatperson: "Particulares",
        bedrift: "Empresas",
        utenlandsk: "Extranjeros",
        tunge: "Vehículos pesados",
      },
      go: (n) => `Ir a ${n}`,
      leaving: (d) => `Sale de autopass.no y va a ${d}.`,
    },
  },
  card: {
    title: (name) => `${name} puede ayudarle`,
    eyebrowBps: "Su empresa de peaje",
    eyebrow: "Esta empresa puede ayudarle",
    why: (name) => `Por qué ${name}`,
    prepare: "Lo que necesita",
    wrongCompany: "¿Empresa equivocada?",
    reviewed: (date) => `Última revisión: ${date}`,
    leaving: (host) => `Sale de autopass.no y va a ${host}.`,
    share: "Compartir la tarjeta",
    print: "Imprimir",
    copied: "Se ha copiado el enlace a la tarjeta.",
    action: {
      fritak: (n) => `Solicite la exención a ${n}`,
      faktura: (n) => `Vea la factura en ${n}`,
      klage: (n) => `Presente una reclamación a ${n}`,
      kontakt: (n) => `Contacte con ${n}`,
      avtale: (n) => `Consiga dispositivo y contrato con ${n}`,
      registrering: (n) => `Registre el vehículo en ${n}`,
    },
    noAgreementTitle: "¿Aún no tiene contrato?",
    noAgreementBody:
      "La exención requiere un contrato con un proveedor AutoPASS autorizado. Con contrato también tiene descuento en los pasos.",
  },
  reasons: {
    bosted: (place) => `Tiene su domicilio registrado en ${place}.`,
    bostedWhy: "La empresa de peaje de la zona donde vive tramita el caso.",
    bostedCompany: (name) => `${name} es la empresa de peaje de la zona donde vive.`,
    postcodeOverride: (pc, name) => `El código postal ${pc} pertenece a ${name}.`,
    invoiceSender: (name) =>
      `${name} aparece en la parte superior de la factura. El remitente es quien puede responder sobre la factura y tramitar el caso.`,
    agreementIssuer: (name) =>
      `Tiene contrato con ${name}. El proveedor con el que tiene contrato envía la factura y tramita el caso.`,
    stationOwner: (station, name) =>
      `${station} pertenece a ${name}. La empresa propietaria de la estación de peaje tramita el caso.`,
    foreignNoAgreement:
      "El vehículo está matriculado en el extranjero y no tiene contrato. En ese caso, la factura la envía Epass24, que también atiende preguntas y reclamaciones.",
    kommune: (name) => `el municipio de ${name}`,
  },
};

const de: FlowStrings = {
  back: "Zurück",
  changePostcode: (pc) => `Postleitzahl ändern (${pc})`,
  next: "Weiter",
  startOver: "Neu beginnen",
  privacy:
    "Wir speichern Ihre Antworten nicht. Sie werden nur verwendet, um die richtige Gesellschaft zu finden.",
  step: (c, t) => `Schritt ${c} von ${t}`,
  done: (n) => `Schritt ${n} von ${n} · Volles Signal`,
  found: "Wir haben die richtige Gesellschaft gefunden",
  chooseOne: "Wählen Sie eine der Möglichkeiten.",
  unknown: "Weiß ich nicht",
  questions: {
    postcode: { title: "Wo sind Sie gemeldet?" },
    kommune: {
      title: "In welcher Kommune wohnen Sie?",
      hint: "Ihre Postleitzahl umfasst mehrere Kommunen.",
    },
    invoiceSender: {
      title: "Wer steht oben auf der Rechnung?",
      hint: "Achten Sie auf das Logo oder den Namen im Briefkopf.",
    },
    hasAgreement: {
      title: "Haben Sie einen Vertrag mit einem Mautdienstanbieter?",
      hint: "Zum Beispiel Flyt, AutoSync oder SkyttelPASS. Der Vertrag bringt Rabatt und eine gemeinsame Rechnung.",
    },
    issuer: {
      title: "Mit wem haben Sie den Vertrag?",
      hint: "Der Anbieter steht auf dem Vertrag und auf der Mautbox.",
    },
    station: {
      title: "Um welches Mautprojekt geht es?",
      hint: "Die Gesellschaft, der die Mautstation gehört, bearbeitet den Fall.",
    },
    fritakType: {
      title: "Um welche Befreiung geht es?",
      hint: "Je nach Art bearbeiten verschiedene Gesellschaften die Befreiung.",
    },
    vehicleOrigin: { title: "Wo ist das Fahrzeug zugelassen?" },
  },
  summary: {
    title: "Ihre Antworten",
    change: "Ändern",
    labels: {
      postcode: "Postleitzahl",
      kommune: "Kommune",
      invoiceSender: "Oben auf der Rechnung",
      hasAgreement: "Vertrag mit einem Anbieter",
      issuer: "Anbieter",
      station: "Mautprojekt",
      fritakType: "Befreiung",
      vehicleOrigin: "Fahrzeug zugelassen",
    },
  },
  whyAsk: {
    title: "Warum fragen wir?",
    questions: {
      postcode:
        "Die Mautgesellschaft an Ihrem Wohnort bearbeitet Befreiungen und Fragen zum Wohnsitz. Die Postleitzahl zeigt, welche Gesellschaft das ist.",
      kommune:
        "Manche Postleitzahlen umfassen mehrere Kommunen, und diese können zu verschiedenen Mautgesellschaften gehören.",
      invoiceSender:
        "Wer die Rechnung schickt, kann Fragen dazu beantworten. Mit Vertrag ist das Ihr Anbieter, ohne Vertrag die Mautgesellschaft.",
      hasAgreement:
        "Mit Vertrag wenden Sie sich an Ihren Anbieter. Ohne Vertrag wenden Sie sich an die Mautgesellschaft, der die Mautstation gehört.",
      issuer:
        "Der Anbieter, mit dem Sie einen Vertrag haben, schickt die Rechnung und beantwortet Fragen dazu.",
      station: "Die Gesellschaft, der die Mautstation gehört, bearbeitet den Fall.",
      fritakType: "Verschiedene Befreiungen werden von verschiedenen Gesellschaften bearbeitet.",
      vehicleOrigin:
        "Im Ausland zugelassene Fahrzeuge ohne Vertrag erhalten die Rechnung von Epass24, nicht von einer norwegischen Mautgesellschaft.",
    },
    outcome: "Wir fragen nur, was darüber entscheidet, welche Gesellschaft Ihnen helfen kann.",
  },
  postcodeUnknown: "Sie kennen die Postleitzahl nicht? Finden Sie die Gesellschaft auf der Karte",
  invoiceAside: {
    saveEyebrow: "Mit Vertrag sparen",
    saveFact: "Bis zu 20 % sparen",
    saveText:
      "Mit Mautbox und Vertrag erhalten Pkw 20 % Rabatt. Emissionsfreie Fahrzeuge erhalten 30–100 %, je nach Mautprojekt.",
    saveAction: "Mautbox und Vertrag besorgen",
    fraudTitle: "Sieht die Rechnung seltsam aus?",
    fraudText:
      "AutoPASS verschickt keine SMS oder E-Mails mit Zahlungsaufforderungen. Jede Zahlungsaufforderung mit AutoPASS als Absender ist Betrug.",
    fraudLink: "Betrug per SMS und E-Mail (Statens vegvesen, die norwegische Straßenverwaltung)",
  },
  postcodeLead: {
    "finn-bps":
      "Die Mautgesellschaft an Ihrem Wohnort hilft Ihnen bei Befreiungen und Fragen zum Wohnsitz.",
    fritak: "Diese Befreiung beantragen Sie bei der Mautgesellschaft an Ihrem Wohnort.",
    other: "Wir verwenden die Postleitzahl, um die Mautgesellschaft an Ihrem Wohnort zu finden.",
  },
  postcodeLabel: "Postleitzahl",
  postcodeDescription: "Vier Ziffern, zum Beispiel 5003.",
  postcodeSubmit: "Zeigen, wer Ihnen hilft",
  postcodeErrors: {
    invalidPostcode: "Die Postleitzahl muss aus vier Ziffern bestehen, zum Beispiel 5003.",
    unknownPostcode: (pc) =>
      `Wir haben die Postleitzahl ${pc} nicht gefunden. Prüfen Sie, ob sie stimmt.`,
    poBox: (pc) =>
      `${pc} ist eine Postleitzahl für Postfächer. Geben Sie die Postleitzahl Ihres Wohnorts ein.`,
  },
  options: {
    yes: "Ja",
    no: "Nein",
    norsk: "In Norwegen",
    utenlandsk: "Im Ausland",
    unknownSender: "Das finden wir mit einer weiteren Frage heraus.",
    unknownFritak: "Wir finden die Mautgesellschaft an Ihrem Wohnort.",
  },
  senderGroups: {
    bps: "Mautgesellschaft",
    issuer: "Anbieter (Sie haben einen Vertrag für eine Mautbox)",
    epass24: "Ausländisches Fahrzeug",
  },
  deadEnds: {
    svalbard: {
      title: "Auf Svalbard gibt es keine Maut",
      body: "Ihre Postleitzahl liegt auf Svalbard. Dort gibt es keine Mautstationen, Sie brauchen also keine Mautgesellschaft.",
    },
    unmappedKommune: {
      title: "Wir haben die Mautgesellschaft für Ihre Kommune nicht gefunden",
      body: "Ihre Kommune ist bei uns noch keiner Mautgesellschaft zugeordnet. Wenden Sie sich an eine der Mautgesellschaften, dort hilft man Ihnen weiter.",
    },
    unknownActor: {
      title: "Wir haben die Gesellschaft nicht gefunden",
      body: "Wir haben keine Kontaktdaten für diese Gesellschaft. Gehen Sie zurück und versuchen Sie es erneut, oder wenden Sie sich an eine der Mautgesellschaften.",
    },
    noStations: {
      title: "Wir haben noch keine Übersicht über die Projekte",
      body: "Wir können das Mautprojekt hier noch nicht für Sie finden. Wenden Sie sich an die Mautgesellschaft, der die Mautstation gehört, dort hilft man Ihnen.",
    },
  },
  bpsListHeading: "Die Mautgesellschaften",
  tryAgain: "Andere Postleitzahl versuchen",
  choose: {
    chooseIssuer: {
      title: "Anbieter wählen",
      lead: "Mautbox und Vertrag erhalten Sie bei einem Anbieter. Wählen Sie den, der zu Ihnen passt.",
    },
    heavyVehicleTagRequired: {
      title: "Anbieter für schwere Fahrzeuge wählen",
      lead: "Fahrzeuge über 3,5 Tonnen, die gewerblich genutzt werden, müssen eine Mautbox haben. Diese Anbieter haben Mautboxen für schwere Fahrzeuge.",
    },
    heavyFilter: "Schweres Fahrzeug über 3,5 Tonnen? Nur Anbieter für schwere Fahrzeuge zeigen",
    allIssuers: "Alle Anbieter zeigen",
    go: (name) => `Zu ${name}`,
    how: "So wählen Sie",
    listHeading: "Zugelassene AutoPASS-Anbieter",
    steps: [
      {
        title: "Anbieter wählen",
        body: "Alle sind zugelassene AutoPASS-Anbieter, und die Mautbox funktioniert auch anderswo in Europa.",
      },
      {
        title: "Vertrag schließen und Mautbox erhalten",
        body: "Vertrag und Mautbox erhalten Sie bei dem Anbieter, den Sie wählen.",
      },
      {
        title: "Rabatt und eine gemeinsame Rechnung erhalten",
        body: "Mit Vertrag und Mautbox erhalten Pkw 20 % Rabatt. Die Rechnung kommt vom Anbieter.",
      },
    ],
    issuerLabels: {
      audiences: "Geeignet für",
      audience: {
        privatperson: "Privat",
        bedrift: "Unternehmen",
        utenlandsk: "Ausland",
        tunge: "Schwere Fahrzeuge",
      },
      go: (n) => `Zu ${n}`,
      leaving: (d) => `Sie verlassen autopass.no und gehen zu ${d}.`,
    },
  },
  card: {
    title: (name) => `${name} kann Ihnen helfen`,
    eyebrowBps: "Ihre Mautgesellschaft",
    eyebrow: "Diese Gesellschaft kann Ihnen helfen",
    why: (name) => `Warum ${name}`,
    prepare: "Das brauchen Sie",
    wrongCompany: "Falsche Gesellschaft?",
    reviewed: (date) => `Zuletzt geprüft am ${date}`,
    leaving: (host) => `Sie verlassen autopass.no und gehen zu ${host}.`,
    share: "Karte teilen",
    print: "Drucken",
    copied: "Der Link zur Karte wurde kopiert.",
    action: {
      fritak: (n) => `Befreiung bei ${n} beantragen`,
      faktura: (n) => `Rechnung bei ${n} ansehen`,
      klage: (n) => `Einspruch bei ${n} einlegen`,
      kontakt: (n) => `${n} kontaktieren`,
      avtale: (n) => `Mautbox und Vertrag bei ${n} besorgen`,
      registrering: (n) => `Fahrzeug bei ${n} registrieren`,
    },
    noAgreementTitle: "Noch keinen Vertrag?",
    noAgreementBody:
      "Die Befreiung setzt einen Vertrag mit einem zugelassenen AutoPASS-Anbieter voraus. Mit Vertrag erhalten Sie außerdem Rabatt auf die Durchfahrten.",
  },
  reasons: {
    bosted: (place) => `Sie sind in ${place} gemeldet.`,
    bostedWhy: "Die Mautgesellschaft an Ihrem Wohnort bearbeitet den Fall.",
    bostedCompany: (name) => `${name} ist die Mautgesellschaft an Ihrem Wohnort.`,
    postcodeOverride: (pc, name) => `Die Postleitzahl ${pc} gehört zu ${name}.`,
    invoiceSender: (name) =>
      `${name} steht oben auf der Rechnung. Der Absender kann Fragen zur Rechnung beantworten und den Fall bearbeiten.`,
    agreementIssuer: (name) =>
      `Sie haben einen Vertrag mit ${name}. Ihr Anbieter schickt die Rechnung und bearbeitet den Fall.`,
    stationOwner: (station, name) =>
      `${station} gehört zu ${name}. Die Gesellschaft, der die Mautstation gehört, bearbeitet den Fall.`,
    foreignNoAgreement:
      "Das Fahrzeug ist im Ausland zugelassen und hat keinen Vertrag. Dann kommt die Rechnung von Epass24, wo Sie auch Fragen stellen und Einspruch einlegen können.",
    kommune: (name) => `der Kommune ${name}`,
  },
};

const pl: FlowStrings = {
  back: "Wstecz",
  changePostcode: (pc) => `Zmień kod pocztowy (${pc})`,
  next: "Dalej",
  startOver: "Zacznij od nowa",
  privacy: "Nie zapisujemy Twoich odpowiedzi. Służą tylko do znalezienia właściwej firmy.",
  step: (c, t) => `Krok ${c} z ${t}`,
  done: (n) => `Krok ${n} z ${n} · Pełny sygnał`,
  found: "Znaleźliśmy właściwą firmę",
  chooseOne: "Wybierz jedną z odpowiedzi.",
  unknown: "Nie wiem",
  questions: {
    postcode: { title: "Gdzie masz adres zameldowania?" },
    kommune: {
      title: "W której gminie mieszkasz?",
      hint: "Twój kod pocztowy obejmuje kilka gmin.",
    },
    invoiceSender: {
      title: "Kto jest wymieniony na górze faktury?",
      hint: "Poszukaj logo lub nazwy w nagłówku pisma.",
    },
    hasAgreement: {
      title: "Czy masz umowę z dostawcą transponderów?",
      hint: "Na przykład Flyt, AutoSync lub SkyttelPASS. Umowa daje zniżkę i jedną wspólną fakturę.",
    },
    issuer: {
      title: "Z kim masz umowę?",
      hint: "Nazwa dostawcy jest na umowie i na transponderze.",
    },
    station: {
      title: "Którego projektu opłat drogowych to dotyczy?",
      hint: "Sprawę rozpatruje firma, do której należy bramka.",
    },
    fritakType: {
      title: "Jakiego zwolnienia to dotyczy?",
      hint: "Zwolnienia rozpatrują różne firmy, zależnie od rodzaju.",
    },
    vehicleOrigin: { title: "Gdzie jest zarejestrowany pojazd?" },
  },
  summary: {
    title: "Twoje odpowiedzi",
    change: "Zmień",
    labels: {
      postcode: "Kod pocztowy",
      kommune: "Gmina",
      invoiceSender: "Na górze faktury",
      hasAgreement: "Umowa z dostawcą transponderów",
      issuer: "Dostawca",
      station: "Projekt opłat drogowych",
      fritakType: "Zwolnienie",
      vehicleOrigin: "Pojazd zarejestrowany",
    },
  },
  whyAsk: {
    title: "Dlaczego o to pytamy?",
    questions: {
      postcode:
        "Zwolnienia i sprawy dotyczące miejsca zamieszkania rozpatruje operator opłat drogowych w Twoim miejscu zamieszkania. Kod pocztowy pokazuje, który to operator.",
      kommune:
        "Niektóre kody pocztowe obejmują kilka gmin, a gminy mogą należeć do różnych operatorów opłat drogowych.",
      invoiceSender:
        "Na pytania o fakturę odpowiada ten, kto ją wysłał. Z umową jest to Twój dostawca, bez umowy – operator opłat drogowych.",
      hasAgreement:
        "Z umową zwracasz się do swojego dostawcy. Bez umowy – do operatora opłat drogowych, do którego należy bramka.",
      issuer: "Dostawca, z którym masz umowę, wysyła fakturę i odpowiada na pytania o nią.",
      station: "Sprawę rozpatruje firma, do której należy bramka.",
      fritakType: "Różne zwolnienia rozpatrują różne firmy.",
      vehicleOrigin:
        "Pojazdy zarejestrowane za granicą bez umowy dostają fakturę od Epass24, a nie od norweskiego operatora opłat drogowych.",
    },
    outcome: "Pytamy tylko o to, co decyduje, która firma może Ci pomóc.",
  },
  postcodeUnknown: "Nie znasz kodu pocztowego? Znajdź firmę na mapie",
  invoiceAside: {
    saveEyebrow: "Oszczędzaj z umową",
    saveFact: "Oszczędź do 20%",
    saveText:
      "Z transponderem i umową samochody osobowe mają 20% zniżki. Pojazdy zeroemisyjne mają 30–100%, zależnie od projektu opłat drogowych.",
    saveAction: "Zdobądź transponder i umowę",
    fraudTitle: "Faktura wygląda podejrzanie?",
    fraudText:
      "AutoPASS nie wysyła SMS-ów ani e-maili z wezwaniem do zapłaty. Każde wezwanie do zapłaty z nadawcą AutoPASS to oszustwo.",
    fraudLink: "Oszustwa przez SMS i e-mail (Statens vegvesen, norweski zarząd dróg)",
  },
  postcodeLead: {
    "finn-bps":
      "Operator opłat drogowych w Twoim miejscu zamieszkania pomoże Ci ze zwolnieniami i sprawami dotyczącymi miejsca zamieszkania.",
    fritak: "O to zwolnienie wnioskujesz u operatora opłat drogowych w Twoim miejscu zamieszkania.",
    other:
      "Na podstawie kodu pocztowego znajdziemy operatora opłat drogowych w Twoim miejscu zamieszkania.",
  },
  postcodeLabel: "Kod pocztowy",
  postcodeDescription: "Cztery cyfry, na przykład 5003.",
  postcodeSubmit: "Pokaż, kto może Ci pomóc",
  postcodeErrors: {
    invalidPostcode: "Kod pocztowy musi mieć cztery cyfry, na przykład 5003.",
    unknownPostcode: (pc) => `Nie znaleźliśmy kodu pocztowego ${pc}. Sprawdź, czy jest poprawny.`,
    poBox: (pc) =>
      `${pc} to kod skrytki pocztowej. Wpisz kod pocztowy miejsca, w którym mieszkasz.`,
  },
  options: {
    yes: "Tak",
    no: "Nie",
    norsk: "W Norwegii",
    utenlandsk: "Za granicą",
    unknownSender: "Ustalimy to jednym dodatkowym pytaniem.",
    unknownFritak: "Znajdziemy operatora opłat drogowych w Twoim miejscu zamieszkania.",
  },
  senderGroups: {
    bps: "Operator opłat drogowych",
    issuer: "Dostawca (masz umowę na transponder)",
    epass24: "Pojazd zagraniczny",
  },
  deadEnds: {
    svalbard: {
      title: "Na Svalbardzie nie ma opłat drogowych",
      body: "Twój kod pocztowy jest na Svalbardzie. Nie ma tam bramek, więc nie potrzebujesz operatora opłat drogowych.",
    },
    unmappedKommune: {
      title: "Nie znaleźliśmy operatora opłat drogowych dla Twojej gminy",
      body: "Twoja gmina nie jest jeszcze u nas przypisana do żadnego operatora. Skontaktuj się z jednym z operatorów opłat drogowych, a pomogą Ci dalej.",
    },
    unknownActor: {
      title: "Nie znaleźliśmy firmy",
      body: "Nie mamy danych kontaktowych tej firmy. Wróć i spróbuj ponownie albo skontaktuj się z jednym z operatorów opłat drogowych.",
    },
    noStations: {
      title: "Nie mamy jeszcze przeglądu projektów",
      body: "Nie możemy jeszcze znaleźć tu projektu opłat drogowych. Skontaktuj się z operatorem opłat drogowych, do którego należy bramka, a pomoże Ci.",
    },
  },
  bpsListHeading: "Operatorzy opłat drogowych",
  tryAgain: "Spróbuj innego kodu pocztowego",
  choose: {
    chooseIssuer: {
      title: "Wybierz dostawcę",
      lead: "Transponder i umowę dostajesz u dostawcy. Wybierz tego, który Ci odpowiada.",
    },
    heavyVehicleTagRequired: {
      title: "Wybierz dostawcę dla pojazdów ciężkich",
      lead: "Pojazdy powyżej 3,5 tony używane w działalności gospodarczej muszą mieć transponder. Ci dostawcy mają transpondery dla pojazdów ciężkich.",
    },
    heavyFilter: "Pojazd ciężki powyżej 3,5 tony? Pokaż tylko dostawców dla pojazdów ciężkich",
    allIssuers: "Pokaż wszystkich dostawców",
    go: (name) => `Przejdź do ${name}`,
    how: "Jak wybrać",
    listHeading: "Autoryzowani dostawcy AutoPASS",
    steps: [
      {
        title: "Wybierz dostawcę",
        body: "Wszyscy są autoryzowanymi dostawcami AutoPASS, a transponder działa też w innych krajach Europy.",
      },
      {
        title: "Zawrzyj umowę i odbierz transponder",
        body: "Umowę i transponder dostajesz u wybranego dostawcy.",
      },
      {
        title: "Zyskaj zniżkę i jedną fakturę",
        body: "Z umową i transponderem samochody osobowe mają 20% zniżki. Fakturę wysyła dostawca.",
      },
    ],
    issuerLabels: {
      audiences: "Dla kogo",
      audience: {
        privatperson: "Osoby prywatne",
        bedrift: "Firmy",
        utenlandsk: "Z zagranicy",
        tunge: "Pojazdy ciężkie",
      },
      go: (n) => `Przejdź do ${n}`,
      leaving: (d) => `Opuszczasz autopass.no i przechodzisz do ${d}.`,
    },
  },
  card: {
    title: (name) => `${name} może Ci pomóc`,
    eyebrowBps: "Twój operator opłat drogowych",
    eyebrow: "Ta firma może Ci pomóc",
    why: (name) => `Dlaczego ${name}`,
    prepare: "Czego potrzebujesz",
    wrongCompany: "Niewłaściwa firma?",
    reviewed: (date) => `Ostatnio sprawdzono ${date}`,
    leaving: (host) => `Opuszczasz autopass.no i przechodzisz do ${host}.`,
    share: "Udostępnij kartę",
    print: "Drukuj",
    copied: "Link do karty został skopiowany.",
    action: {
      fritak: (n) => `Złóż wniosek o zwolnienie w ${n}`,
      faktura: (n) => `Zobacz fakturę w ${n}`,
      klage: (n) => `Złóż reklamację w ${n}`,
      kontakt: (n) => `Skontaktuj się z ${n}`,
      avtale: (n) => `Zdobądź transponder i umowę w ${n}`,
      registrering: (n) => `Zarejestruj pojazd w ${n}`,
    },
    noAgreementTitle: "Nie masz jeszcze umowy?",
    noAgreementBody:
      "Zwolnienie wymaga umowy z autoryzowanym dostawcą AutoPASS. Z umową masz też zniżkę na przejazdy.",
  },
  reasons: {
    bosted: (place) => `Masz adres zameldowania w ${place}.`,
    bostedWhy: "Sprawę rozpatruje operator opłat drogowych w Twoim miejscu zamieszkania.",
    bostedCompany: (name) => `${name} to operator opłat drogowych w Twoim miejscu zamieszkania.`,
    postcodeOverride: (pc, name) => `Kod pocztowy ${pc} należy do ${name}.`,
    invoiceSender: (name) =>
      `${name} jest na górze faktury. Nadawca odpowiada na pytania o fakturę i rozpatruje sprawę.`,
    agreementIssuer: (name) =>
      `Masz umowę z ${name}. Twój dostawca wysyła fakturę i rozpatruje sprawę.`,
    stationOwner: (station, name) =>
      `${station} należy do ${name}. Sprawę rozpatruje firma, do której należy bramka.`,
    foreignNoAgreement:
      "Pojazd jest zarejestrowany za granicą i nie ma umowy. Wtedy fakturę wysyła Epass24, które przyjmuje też pytania i reklamacje.",
    kommune: (name) => `gminie ${name}`,
  },
};

/** Every locale has its own wizard strings: TypeScript requires all five and every key. */
export const FLOW_STRINGS: Record<Locale, FlowStrings> = { nb, en, es, de, pl };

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

/** Strings for the locale, and the language they are written in (nb for a non-locale). */
export function flowStrings(locale: string): { s: FlowStrings; lang: Locale } {
  const lang = isLocale(locale) ? locale : BASE_LANGUAGE;
  return { s: FLOW_STRINGS[lang], lang };
}
