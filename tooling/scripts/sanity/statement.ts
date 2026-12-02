// The accessibility statement (K10): one page document per language, linked as translations, and
// a footer link in the navigation singleton. Pure: no network, no env. apply-statement.ts writes it.
//
// All five languages are written here. es, de and pl are machine translated and not yet reviewed
// («KI-oversatt, ikke kvalitetssikret»); the statement says so under known issues.
import { i18nAll, type SeedDoc } from "./build-seed";
import { ALL_LOCALES } from "./i18n-content";
import { type ClassifyLink, type Section, sectionsToBlocks } from "./markdown";

type StatementLang = (typeof ALL_LOCALES)[number];

export const STATEMENT_IDS = {
  nb: "page-nb-tilgjengelighetserklaering",
  en: "page-en-tilgjengelighetserklaering",
  es: "page-es-tilgjengelighetserklaering",
  de: "page-de-tilgjengelighetserklaering",
  pl: "page-pl-tilgjengelighetserklaering",
  // Same id scheme as the «Oversett» action's translationId(): page-<lang>-<rest>.
  metadata: "translation-metadata-tilgjengelighetserklaering",
} as const;

export const STATEMENT_REVIEWED_AT = "2026-12-02";

/** Documents the statement links to. They come from the seed and must exist before --apply. */
export const STATEMENT_DEPENDENCIES = ["task-kontakt", "page-nb-om-bompengeordningen"] as const;

const UUSTATUS = "https://www.uustatus.no";

const ref = (id: string) => ({ _type: "reference" as const, _ref: id });

/** `[label](ref:<id>)` becomes an internal link to that document; other hrefs are external. */
export const classifyStatementLink: ClassifyLink = (href) =>
  href.startsWith("ref:") ? { _type: "internalLink", reference: ref(href.slice(4)) } : null;

type StatementCopy = {
  language: StatementLang;
  title: string;
  slug: string;
  lead: string;
  sections: Section[];
};

// Structure follows Digdir's model statement on uustatus.no: who it applies to, legal basis,
// status, known issues, how it was tested, feedback, and the supervisory authority.
const NB: StatementCopy = {
  language: "nb",
  title: "Tilgjengelighetserklæring",
  slug: "tilgjengelighetserklaering",
  lead: "Her forteller vi hvor godt autopass.no oppfyller kravene til universell utforming, hva som ikke virker godt nok ennå, og hvordan du sier fra.",
  sections: [
    {
      heading: "Hvem erklæringen gjelder for",
      body: [
        "Erklæringen gjelder nettstedet autopass.no. Nettstedet drives av de regionale bompengeselskapene Fjellinjen, Vegfinans, Ferde, Vegamot og Bompengeselskap Nord. Les mer [om bompengeordningen](ref:page-nb-om-bompengeordningen).",
        "Denne versjonen av nettstedet er en prototype.",
      ].join("\n\n"),
    },
    {
      heading: "Krav i lov og forskrift",
      body: "Nettstedet skal oppfylle kravene i likestillings- og diskrimineringsloven og forskrift om universell utforming av informasjons- og kommunikasjonsteknologiske (IKT) løsninger. Forskriften viser til retningslinjene WCAG 2.1, nivå A og AA. Vi har satt WCAG 2.1 nivå AA som krav for hele nettstedet.",
    },
    {
      heading: "Status: delvis i samsvar",
      body: "Nettstedet er **delvis i samsvar** med kravene. Det betyr at det meste virker, men at vi kjenner til noen mangler. De står i listen under, og vi retter dem før nettstedet lanseres.",
    },
    {
      heading: "Dette virker ikke godt nok ennå",
      body: [
        "- Noe tekst mangler oversettelse. Da viser vi den norske teksten på de andre språkene i stedet.",
        "- Oversettelsene til spansk, tysk og polsk er ikke kvalitetssikret ennå. De kan inneholde feil eller uklare formuleringer.",
        "- Lange sammensatte ord kan bli delt midt i ordet på smale skjermer (320 piksler). Teksten er der, men den er tyngre å lese.",
        "- Noen lenker går til sider som bare finnes på norsk, for eksempel hos Statens vegvesen og Lovdata.",
      ].join("\n"),
    },
    {
      heading: "Slik har vi testet",
      body: [
        "- Automatisk testing med verktøyet axe, både av komponentene og av sidene.",
        "- Manuell testing med bare tastatur.",
        "- Visning i 320 piksler bredde, som tilsvarer 400 prosent forstørrelse.",
        "- Testing uten JavaScript. Sidene og veiviserne virker uten.",
        "",
        "Testingen er gjort av dem som har laget nettstedet. Nettstedet er ikke kontrollert av en uavhengig part ennå.",
      ].join("\n"),
    },
    {
      heading: "Si fra om noe ikke virker",
      body: "Får du ikke brukt noe på nettstedet, eller trenger du innholdet i en annen form? Si fra til bompengeselskapet ditt. Under [Hvem skal jeg kontakte?](ref:task-kontakt) finner du riktig selskap og hvordan du når dem.",
    },
    {
      heading: "Klage til tilsynet",
      body: `Får du ikke svar, eller er du ikke fornøyd med svaret? Da kan du melde fra til Tilsynet for universell utforming av ikt på [uustatus.no](${UUSTATUS}).`,
    },
  ],
};

const EN: StatementCopy = {
  language: "en",
  title: "Accessibility statement",
  slug: "accessibility-statement",
  lead: "How well autopass.no meets the requirements for universal design, what does not work well enough yet, and how to tell us.",
  sections: [
    {
      heading: "Who this statement applies to",
      body: [
        "This statement applies to the website autopass.no. The website is run by the regional toll companies Fjellinjen, Vegfinans, Ferde, Vegamot and Bompengeselskap Nord. Read more [about the toll system](ref:page-nb-om-bompengeordningen).",
        "This version of the website is a prototype.",
      ].join("\n\n"),
    },
    {
      heading: "Legal requirements",
      body: "The website must meet the requirements of the Norwegian Equality and Anti-Discrimination Act and the Regulations on universal design of information and communication technology (ICT) solutions. The regulations refer to the WCAG 2.1 guidelines, levels A and AA. We have set WCAG 2.1 level AA as the requirement for the whole website.",
    },
    {
      heading: "Status: partially compliant",
      body: "The website is **partially compliant** with the requirements. Most things work, but we know of some issues. They are listed below, and we will fix them before the website launches.",
    },
    {
      heading: "What does not work well enough yet",
      body: [
        "- Some text has not been translated yet. Where that is the case, we show the Norwegian text instead.",
        "- The Spanish, German and Polish translations have not been quality-checked yet. They may contain errors or unclear wording.",
        "- Long Norwegian compound words can break in the middle of the word on narrow screens (320 pixels). The text is all there, but it is harder to read.",
        "- Some links go to pages that are only available in Norwegian, for example at Statens vegvesen and Lovdata.",
      ].join("\n"),
    },
    {
      heading: "How we tested",
      body: [
        "- Automatic testing with the axe tool, of both the components and the pages.",
        "- Manual testing using only a keyboard.",
        "- Viewing at 320 pixels wide, which equals 400 percent zoom.",
        "- Testing without JavaScript. The pages and the step-by-step guides work without it.",
        "",
        "The testing was done by the people who built the website. The website has not been checked by an independent party yet.",
      ].join("\n"),
    },
    {
      heading: "Tell us if something does not work",
      body: "If you cannot use something on the website, or need the content in a different format, tell your toll company. [Who should I contact?](ref:task-kontakt) finds the right company and shows how to reach them.",
    },
    {
      heading: "Complaints to the supervisory authority",
      body: `If you get no answer, or are not satisfied with the answer, you can report it to the Norwegian Authority for Universal Design of ICT (Tilsynet for universell utforming av ikt) at [uustatus.no](${UUSTATUS}).`,
    },
  ],
};

// es, de and pl: machine translated from nb («KI-oversatt, ikke kvalitetssikret»).
const ES: StatementCopy = {
  language: "es",
  title: "Declaración de accesibilidad",
  slug: "declaracion-de-accesibilidad",
  lead: "Le explicamos en qué medida autopass.no cumple los requisitos de diseño universal, qué no funciona todavía lo bastante bien y cómo puede comunicárnoslo.",
  sections: [
    {
      heading: "A quién se aplica esta declaración",
      body: [
        "Esta declaración se aplica al sitio web autopass.no. El sitio web lo gestionan las empresas de peaje regionales Fjellinjen, Vegfinans, Ferde, Vegamot y Bompengeselskap Nord. Más información [sobre el sistema de peajes](ref:page-nb-om-bompengeordningen).",
        "Esta versión del sitio web es un prototipo.",
      ].join("\n\n"),
    },
    {
      heading: "Requisitos legales",
      body: "El sitio web debe cumplir los requisitos de la Ley noruega de igualdad y contra la discriminación y del Reglamento sobre diseño universal de soluciones de tecnologías de la información y la comunicación (TIC). El reglamento remite a las pautas WCAG 2.1, niveles A y AA. Hemos fijado WCAG 2.1 nivel AA como requisito para todo el sitio web.",
    },
    {
      heading: "Estado: cumplimiento parcial",
      body: "El sitio web **cumple parcialmente** los requisitos. Esto significa que casi todo funciona, pero conocemos algunas deficiencias. Las enumeramos a continuación y las corregiremos antes de publicar el sitio web.",
    },
    {
      heading: "Lo que todavía no funciona lo bastante bien",
      body: [
        "- Algunos textos aún no están traducidos. En ese caso mostramos el texto en noruego.",
        "- Las traducciones al español, alemán y polaco se han hecho con IA y todavía no se han revisado. Pueden contener errores o frases poco claras.",
        "- Las palabras compuestas noruegas largas pueden partirse por la mitad en pantallas estrechas (320 píxeles). El texto está completo, pero cuesta más leerlo.",
        "- Algunos enlaces llevan a páginas que solo están en noruego, por ejemplo de Statens vegvesen y Lovdata.",
      ].join("\n"),
    },
    {
      heading: "Cómo lo hemos comprobado",
      body: [
        "- Pruebas automáticas con la herramienta axe, tanto de los componentes como de las páginas.",
        "- Pruebas manuales usando solo el teclado.",
        "- Visualización con 320 píxeles de ancho, que equivale a un zoom del 400 %.",
        "- Pruebas sin JavaScript. Las páginas y los asistentes paso a paso funcionan sin él.",
        "",
        "Las pruebas las han hecho las personas que han creado el sitio web. Ninguna entidad independiente ha revisado todavía el sitio web.",
      ].join("\n"),
    },
    {
      heading: "Avísenos si algo no funciona",
      body: "Si no puede usar alguna parte del sitio web o necesita el contenido en otro formato, comuníqueselo a su empresa de peaje. En [¿A quién debo contactar?](ref:task-kontakt) encontrará la empresa adecuada y cómo ponerse en contacto con ella.",
    },
    {
      heading: "Reclamación ante la autoridad de supervisión",
      body: `Si no recibe respuesta o no está satisfecho con ella, puede comunicarlo a la Autoridad Noruega de Diseño Universal de las TIC (Tilsynet for universell utforming av ikt) en [uustatus.no](${UUSTATUS}).`,
    },
  ],
};

const DE: StatementCopy = {
  language: "de",
  title: "Erklärung zur Barrierefreiheit",
  slug: "erklaerung-zur-barrierefreiheit",
  lead: "Hier erfahren Sie, wie gut autopass.no die Anforderungen an barrierefreies Design erfüllt, was noch nicht gut genug funktioniert und wie Sie uns Bescheid geben.",
  sections: [
    {
      heading: "Für wen diese Erklärung gilt",
      body: [
        "Diese Erklärung gilt für die Website autopass.no. Die Website wird von den regionalen Mautgesellschaften Fjellinjen, Vegfinans, Ferde, Vegamot und Bompengeselskap Nord betrieben. Mehr [über das Mautsystem](ref:page-nb-om-bompengeordningen).",
        "Diese Version der Website ist ein Prototyp.",
      ].join("\n\n"),
    },
    {
      heading: "Gesetzliche Anforderungen",
      body: "Die Website muss die Anforderungen des norwegischen Gleichstellungs- und Antidiskriminierungsgesetzes und der Verordnung über die barrierefreie Gestaltung von Informations- und Kommunikationstechnologie (IKT) erfüllen. Die Verordnung verweist auf die Richtlinien WCAG 2.1, Stufen A und AA. Wir haben WCAG 2.1 Stufe AA als Anforderung für die gesamte Website festgelegt.",
    },
    {
      heading: "Status: teilweise konform",
      body: "Die Website ist **teilweise konform** mit den Anforderungen. Das heißt: Das meiste funktioniert, aber wir kennen einige Mängel. Sie stehen in der Liste unten, und wir beheben sie, bevor die Website online geht.",
    },
    {
      heading: "Was noch nicht gut genug funktioniert",
      body: [
        "- Einige Texte sind noch nicht übersetzt. Dann zeigen wir stattdessen den norwegischen Text.",
        "- Die Übersetzungen ins Spanische, Deutsche und Polnische wurden mit KI erstellt und noch nicht geprüft. Sie können Fehler oder unklare Formulierungen enthalten.",
        "- Lange norwegische zusammengesetzte Wörter können auf schmalen Bildschirmen (320 Pixel) mitten im Wort umbrechen. Der Text ist vollständig, aber schwerer zu lesen.",
        "- Einige Links führen zu Seiten, die es nur auf Norwegisch gibt, zum Beispiel bei Statens vegvesen und Lovdata.",
      ].join("\n"),
    },
    {
      heading: "So haben wir getestet",
      body: [
        "- Automatische Tests mit dem Werkzeug axe, sowohl der Komponenten als auch der Seiten.",
        "- Manuelle Tests nur mit der Tastatur.",
        "- Anzeige mit 320 Pixel Breite, das entspricht 400 Prozent Vergrößerung.",
        "- Tests ohne JavaScript. Die Seiten und die Schritt-für-Schritt-Anleitungen funktionieren ohne.",
        "",
        "Getestet haben die Personen, die die Website gebaut haben. Eine unabhängige Stelle hat die Website noch nicht geprüft.",
      ].join("\n"),
    },
    {
      heading: "Sagen Sie uns, wenn etwas nicht funktioniert",
      body: "Wenn Sie etwas auf der Website nicht nutzen können oder den Inhalt in einer anderen Form brauchen, wenden Sie sich an Ihre Mautgesellschaft. Unter [An wen wende ich mich?](ref:task-kontakt) finden Sie die richtige Gesellschaft und wie Sie sie erreichen.",
    },
    {
      heading: "Beschwerde bei der Aufsichtsbehörde",
      body: `Wenn Sie keine Antwort bekommen oder mit der Antwort nicht zufrieden sind, können Sie sich an die norwegische Aufsichtsbehörde für barrierefreie IKT (Tilsynet for universell utforming av ikt) unter [uustatus.no](${UUSTATUS}) wenden.`,
    },
  ],
};

const PL: StatementCopy = {
  language: "pl",
  title: "Deklaracja dostępności",
  slug: "deklaracja-dostepnosci",
  lead: "Wyjaśniamy, w jakim stopniu autopass.no spełnia wymagania projektowania uniwersalnego, co jeszcze nie działa wystarczająco dobrze i jak to zgłosić.",
  sections: [
    {
      heading: "Kogo dotyczy deklaracja",
      body: [
        "Deklaracja dotyczy strony internetowej autopass.no. Stronę prowadzą regionalni operatorzy opłat drogowych Fjellinjen, Vegfinans, Ferde, Vegamot i Bompengeselskap Nord. Przeczytaj więcej [o systemie opłat drogowych](ref:page-nb-om-bompengeordningen).",
        "Ta wersja strony jest prototypem.",
      ].join("\n\n"),
    },
    {
      heading: "Wymagania prawne",
      body: "Strona musi spełniać wymagania norweskiej ustawy o równości i przeciwdziałaniu dyskryminacji oraz rozporządzenia o projektowaniu uniwersalnym rozwiązań technologii informacyjno-komunikacyjnych (ICT). Rozporządzenie odwołuje się do wytycznych WCAG 2.1, poziom A i AA. Przyjęliśmy WCAG 2.1 na poziomie AA jako wymaganie dla całej strony.",
    },
    {
      heading: "Status: częściowo zgodna",
      body: "Strona jest **częściowo zgodna** z wymaganiami. Oznacza to, że prawie wszystko działa, ale znamy kilka niedociągnięć. Wymieniamy je poniżej i naprawimy je przed uruchomieniem strony.",
    },
    {
      heading: "Co jeszcze nie działa wystarczająco dobrze",
      body: [
        "- Część tekstów nie jest jeszcze przetłumaczona. W takim przypadku pokazujemy tekst po norwesku.",
        "- Tłumaczenia na hiszpański, niemiecki i polski zostały przygotowane przez SI i nie zostały jeszcze sprawdzone. Mogą zawierać błędy lub niejasne sformułowania.",
        "- Długie norweskie wyrazy złożone mogą być dzielone w środku wyrazu na wąskich ekranach (320 pikseli). Tekst jest kompletny, ale trudniej go czytać.",
        "- Niektóre linki prowadzą do stron dostępnych tylko po norwesku, na przykład Statens vegvesen i Lovdata.",
      ].join("\n"),
    },
    {
      heading: "Jak testowaliśmy",
      body: [
        "- Testy automatyczne narzędziem axe, zarówno komponentów, jak i stron.",
        "- Testy ręczne wyłącznie z użyciem klawiatury.",
        "- Wyświetlanie przy szerokości 320 pikseli, co odpowiada powiększeniu 400 procent.",
        "- Testy bez JavaScriptu. Strony i przewodniki krok po kroku działają bez niego.",
        "",
        "Testy przeprowadziły osoby, które zbudowały stronę. Strona nie została jeszcze sprawdzona przez niezależny podmiot.",
      ].join("\n"),
    },
    {
      heading: "Zgłoś, jeśli coś nie działa",
      body: "Jeśli nie możesz skorzystać z jakiejś części strony albo potrzebujesz treści w innej formie, zgłoś to swojemu operatorowi opłat drogowych. W sekcji [Z kim się skontaktować?](ref:task-kontakt) znajdziesz właściwą firmę i sposób kontaktu.",
    },
    {
      heading: "Skarga do organu nadzoru",
      body: `Jeśli nie otrzymasz odpowiedzi lub odpowiedź cię nie satysfakcjonuje, możesz zgłosić to do norweskiego Urzędu ds. Projektowania Uniwersalnego ICT (Tilsynet for universell utforming av ikt) na stronie [uustatus.no](${UUSTATUS}).`,
    },
  ],
};

export const STATEMENT_COPY = { nb: NB, en: EN, es: ES, de: DE, pl: PL } as const;

function pageDoc(copy: StatementCopy): SeedDoc {
  return {
    _id: STATEMENT_IDS[copy.language],
    _type: "page",
    language: copy.language,
    ...(copy.language === "nb" ? { textLang: "nb" } : {}),
    title: copy.title,
    slug: { _type: "slug", current: copy.slug },
    lead: copy.lead,
    body: sectionsToBlocks(copy.sections, classifyStatementLink),
    reviewedAt: STATEMENT_REVIEWED_AT,
  };
}

/** The statement pages, one per language (nb first). */
export function buildStatementPages(): SeedDoc[] {
  return ALL_LOCALES.map((lang) => pageDoc(STATEMENT_COPY[lang]));
}

/** One entry in translation.metadata.translations (key = language, for a stable re-run). */
export function translationEntry(language: StatementLang) {
  return {
    _key: language,
    _type: "internationalizedArrayReferenceValue",
    language,
    value: ref(STATEMENT_IDS[language]),
  };
}

/**
 * Links the pages as translations, in the shape @sanity/document-internationalization writes once
 * the documents are published (strong references; keys are the language for a stable re-run).
 */
export function buildTranslationMetadata(): SeedDoc {
  return {
    _id: STATEMENT_IDS.metadata,
    _type: "translation.metadata",
    schemaTypes: ["page"],
    translations: ALL_LOCALES.map(translationEntry),
  };
}

/** Every document apply-statement.ts creates (createIfNotExists), pages before metadata. */
export function buildStatementDocs(): SeedDoc[] {
  return [...buildStatementPages(), buildTranslationMetadata()];
}

type MetadataState = { translations?: { _key?: string; language?: string }[] | null } | null;

/**
 * The language entries an existing translation.metadata lacks (an older run wrote nb and en only).
 * apply-statement.ts appends them; a language already linked, under any key, is left alone.
 */
export function missingTranslationEntries(metadata: MetadataState) {
  const linked = new Set((metadata?.translations ?? []).map((t) => t.language));
  return ALL_LOCALES.filter((lang) => !linked.has(lang)).map(translationEntry);
}

// --- footer link ---------------------------------------------------------------------------

export const FOOTER_GROUP_KEY = "om-nettstedet";
export const FOOTER_LINK_KEY = "tilgjengelighetserklaering";

export function footerLink() {
  return {
    _key: FOOTER_LINK_KEY,
    _type: "navLink",
    target: ref(STATEMENT_IDS.nb),
    label: i18nAll("string", NB.title, { en: EN.title, es: ES.title, de: DE.title, pl: PL.title }),
  };
}

export function footerGroup() {
  return {
    _key: FOOTER_GROUP_KEY,
    _type: "navGroup",
    groupId: FOOTER_GROUP_KEY,
    label: i18nAll("string", "Om nettstedet", {
      en: "About this website",
      es: "Sobre este sitio web",
      de: "Über diese Website",
      pl: "O tej stronie",
    }),
    links: [footerLink()],
  };
}

type FooterState = { footer?: { _key?: string; links?: { _key?: string }[] | null }[] | null };

export type NavigationChange =
  | { kind: "add-group"; group: ReturnType<typeof footerGroup> }
  | { kind: "add-link"; groupKey: string; link: ReturnType<typeof footerLink> };

/**
 * What the navigation document needs so the footer has the statement link. null when the link is
 * already there (found by _key, wherever an editor has moved it). Never replaces the document.
 */
export function planNavigationChange(nav: FooterState | null | undefined): NavigationChange | null {
  const groups = nav?.footer ?? [];
  if (groups.some((g) => g.links?.some((l) => l._key === FOOTER_LINK_KEY))) return null;
  const existing = groups.find((g) => g._key === FOOTER_GROUP_KEY);
  return existing
    ? { kind: "add-link", groupKey: FOOTER_GROUP_KEY, link: footerLink() }
    : { kind: "add-group", group: footerGroup() };
}

export type NavigationPatchOps = {
  setIfMissing: Record<string, never[]>;
  insert: { after: string; items: Record<string, unknown>[] };
};

/** The change as Sanity patch operations: setIfMissing on the array, then append to it. */
export function navigationPatchOps(change: NavigationChange): NavigationPatchOps {
  if (change.kind === "add-group") {
    return {
      setIfMissing: { footer: [] },
      insert: { after: "footer[-1]", items: [change.group] },
    };
  }
  const links = `footer[_key=="${change.groupKey}"].links`;
  return {
    setIfMissing: { [links]: [] },
    insert: { after: `${links}[-1]`, items: [change.link] },
  };
}
