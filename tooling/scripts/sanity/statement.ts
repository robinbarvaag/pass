// The accessibility statement (K10): one page document per language, linked as translations, and
// a footer link in the navigation singleton. Pure: no network, no env. apply-statement.ts writes it.
//
// Only nb and en are written here. es, de and pl are made with the Studio «Oversett» action, which
// finds the translation.metadata document below and adds the new language to it.
import { i18n, type SeedDoc } from "./build-seed";
import { type ClassifyLink, type Section, sectionsToBlocks } from "./markdown";

export const STATEMENT_IDS = {
  nb: "page-nb-tilgjengelighetserklaering",
  en: "page-en-tilgjengelighetserklaering",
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
  language: "nb" | "en";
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
        "- Erklæringen finnes foreløpig bare på bokmål og engelsk.",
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
        "This statement applies to the website autopass.no. The website is run by the regional toll road companies Fjellinjen, Vegfinans, Ferde, Vegamot and Bompengeselskap Nord.",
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
        "- This statement is only available in Norwegian and English so far.",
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
      body: "If you cannot use something on the website, or need the content in a different format, tell your toll road company. [Who should I contact?](ref:task-kontakt) finds the right company and shows how to reach them.",
    },
    {
      heading: "Complaints to the supervisory authority",
      body: `If you get no answer, or are not satisfied with the answer, you can report it to the Norwegian Authority for Universal Design of ICT (Tilsynet for universell utforming av ikt) at [uustatus.no](${UUSTATUS}).`,
    },
  ],
};

export const STATEMENT_COPY = { nb: NB, en: EN } as const;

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

/** The nb and en statement pages. */
export function buildStatementPages(): SeedDoc[] {
  return [pageDoc(NB), pageDoc(EN)];
}

/**
 * Links the pages as translations, in the shape @sanity/document-internationalization writes once
 * both documents are published (strong references; keys are the language for a stable re-run).
 */
export function buildTranslationMetadata(): SeedDoc {
  return {
    _id: STATEMENT_IDS.metadata,
    _type: "translation.metadata",
    schemaTypes: ["page"],
    translations: (["nb", "en"] as const).map((language) => ({
      _key: language,
      _type: "internationalizedArrayReferenceValue",
      language,
      value: ref(STATEMENT_IDS[language]),
    })),
  };
}

/** Every document apply-statement.ts creates (createIfNotExists), pages before metadata. */
export function buildStatementDocs(): SeedDoc[] {
  return [...buildStatementPages(), buildTranslationMetadata()];
}

// --- footer link ---------------------------------------------------------------------------

export const FOOTER_GROUP_KEY = "om-nettstedet";
export const FOOTER_LINK_KEY = "tilgjengelighetserklaering";

const bilingual = (kind: "string", nb: string, en: string) => [
  ...i18n(kind, nb),
  ...i18n(kind, en, "en"),
];

export function footerLink() {
  return {
    _key: FOOTER_LINK_KEY,
    _type: "navLink",
    target: ref(STATEMENT_IDS.nb),
    label: bilingual("string", "Tilgjengelighetserklæring", "Accessibility statement"),
  };
}

export function footerGroup() {
  return {
    _key: FOOTER_GROUP_KEY,
    _type: "navGroup",
    groupId: FOOTER_GROUP_KEY,
    label: bilingual("string", "Om nettstedet", "About this website"),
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
