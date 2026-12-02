// Builds every seed document from content/autopass-no. Pure: no network, no env.
// Ids are deterministic and hyphenated (a "." in an _id makes the document private).
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { LexoRank } from "lexorank";
import {
  type I18nContent,
  loadI18n,
  type PageTranslation,
  TARGET_LOCALES,
  type TargetLocale,
  type Translations,
} from "./i18n-content";
import { type Block, type ClassifyLink, hrefsIn, type Section, sectionsToBlocks } from "./markdown";
// statement.ts imports i18n from this file; both only call each other inside functions, so the
// import cycle is safe.
import { footerGroup } from "./statement";

export type SeedDoc = { _id: string; _type: string; [field: string]: unknown };

type Ref = { _type: "reference"; _ref: string; _key?: string };
type SourceValue = { value: string; source: string } | null;
type ActorJson = {
  id: string;
  name: string;
  kind: "bps" | "issuer" | "epass24" | "authority";
  url: SourceValue;
  phone: SourceValue;
  email: SourceValue;
  helpsWith: { text: string; source: string }[];
  /** Set by loadContent from the file's fetchedAt. */
  reviewedAt?: string;
};
type Contact = {
  name: string;
  role: string;
  url: string | null;
  phone: string | null;
  email: string | null;
};
type PageJson = {
  slug: string;
  url: string;
  fetchedAt: string;
  lastUpdated: string;
  language: "nb" | "nn" | "en";
  title: string;
  lead: string | null;
  siteNotice: string | null;
  sections: Section[];
  contacts: Contact[];
  links: { label: string; url: string }[];
  mapsTo: { tasks: string[]; audiences: string[]; agreement: string[] };
  structured?: Record<string, unknown>;
};

const I18N_TYPE = {
  string: "internationalizedArrayStringValue",
  text: "internationalizedArrayTextValue",
  url: "internationalizedArrayUrlValue",
} as const;

/** sanity-plugin-internationalized-array v5 item shape. */
export function i18n(kind: keyof typeof I18N_TYPE, value: string, lang = "nb") {
  return [{ _key: lang, _type: I18N_TYPE[kind], language: lang, value }];
}

/** nb plus every target language that has a value, in LANGS order. */
export function i18nAll(kind: keyof typeof I18N_TYPE, nb: string, translations: Translations = {}) {
  return [
    ...i18n(kind, nb),
    ...TARGET_LOCALES.flatMap((lang) => {
      const value = translations[lang];
      return value ? i18n(kind, value, lang) : [];
    }),
  ];
}

const ref = (id: string, key?: string): Ref => ({
  _type: "reference",
  _ref: id,
  ...(key ? { _key: key } : {}),
});

type ListText = { nb: string; translations?: Translations | undefined };

const listItems = (items: ListText[], prefix: string) =>
  items.map((item, n) => ({
    _key: `${prefix}${n}`,
    _type: "i18nListItem",
    text: i18nAll("text", item.nb, item.translations),
  }));

// --- ids -----------------------------------------------------------------------------------

export const actorIdOf = (jsonId: string) => (jsonId === "bps-nord" ? "bpsnord" : jsonId);

/** Page slugs that would collide with task URLs in the shared /<slug> namespace. */
const PAGE_SLUG_OVERRIDE: Record<string, string> = {
  fritak: "fritaksordninger",
  klage: "klagerett",
};

const pageLang = (p: PageJson) => (p.language === "en" ? "en" : "nb");
const pageId = (p: PageJson) => `page-${pageLang(p)}-${p.slug}`;
/** Same scheme as the Studio «Oversett» action (translationId): page-<lang>-<rest>. */
const translatedPageId = (p: PageJson, lang: TargetLocale) => `page-${lang}-${p.slug}`;
const metadataId = (rest: string) => `translation-metadata-${rest}`;

// --- link classification -------------------------------------------------------------------

const AUTOPASS_PATHS: Record<string, string> = {
  "/no/kunde/nyheter2/": "page-nb-betaling",
  "/no/kunde/kontakt-et-utstederselskap/": "page-nb-kontakt-et-utstederselskap",
  "/en/user/contact-a-toll-service-provider/": "page-nb-kontakt-et-utstederselskap",
  "/no/kunde/rabatt-med-brikke/": "page-nb-rabatt-med-brikke",
  "/no/kunde/fritak/": "page-nb-fritak",
  "/no/kunde/klage/": "page-nb-klage",
  "/no/kunde/takster-og-rabatter/": "page-nb-takster-og-rabatter",
  "/en/user/rates-and-discounts/": "page-nb-takster-og-rabatter",
  "/no/kunde/eierskifte-bil/": "page-nb-eierskifte-bil",
  "/no/kunde/obligatoriskbrikke/": "page-nb-obligatorisk-brikke",
  "/en/user/compulsory-tag/": "page-nb-obligatorisk-brikke",
  "/no/kunde/om-bompengeordningen/": "page-nb-om-bompengeordningen",
  "/en/user/foreign-vehicles-2/": "page-en-foreign-vehicles",
  "/no/kunde/kontakt-et-bompengeselskap/": "task-kontakt",
};

const HOST_ACTOR: Record<string, string> = {
  "flytpass.no": "flyt",
  "autosync.no": "autosync",
  "skyttelpass.no": "skyttelpass",
  "tolltag.skyttelpass.no": "skyttelpass",
  "tolltickets.com": "tolltickets",
  "oresundpay.com": "oresundpay",
  "brobizz.com": "brobizz",
  "ayvens.com": "ayvens",
  "bpsnord.no": "bpsnord",
  "ferde.no": "ferde",
  "fjellinjen.no": "fjellinjen",
  "vegfinans.no": "vegfinans",
  "vegamot.no": "vegamot",
  "epass24.com": "epass24",
};

const BPS = new Set(["fjellinjen", "vegfinans", "ferde", "vegamot", "bpsnord"]);

function handoffPurpose(actor: string, url: URL): string {
  if (actor === "epass24") {
    if (url.pathname.includes("appeal")) return "klage";
    if (url.pathname.includes("environmental-register")) return "registrering";
    return "kontakt";
  }
  return BPS.has(actor) ? "kontakt" : "avtale";
}

export const classifyLink: ClassifyLink = (href) => {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const host = url.host.replace(/^www\./, "");
  if (host === "autopass.no") {
    const target = AUTOPASS_PATHS[url.pathname];
    return target ? { _type: "internalLink", reference: ref(target) } : null;
  }
  const actor = HOST_ACTOR[host];
  if (actor) {
    return {
      _type: "handoffLink",
      actor: ref(`actor-${actor}`),
      purpose: handoffPurpose(actor, url),
      href,
    };
  }
  return null;
};

// --- content loading -----------------------------------------------------------------------

export function loadContent(dir: string) {
  const read = <T>(file: string): T => JSON.parse(readFileSync(path.join(dir, file), "utf8")) as T;
  const pages = readdirSync(dir)
    .filter((f) => f.endsWith(".json") && f !== "index.json" && f !== "actors.json")
    .sort()
    .map((f) => read<PageJson>(f));
  const { actors, fetchedAt } = read<{ actors: ActorJson[]; fetchedAt?: string }>("actors.json");
  // «Sist kontrollert» on Ditt kort: the day the actor facts were checked against autopass.no.
  return { pages, actors: actors.map((a) => (fetchedAt ? { ...a, reviewedAt: fetchedAt } : a)) };
}

// --- builders ------------------------------------------------------------------------------

function ranks(count: number): string[] {
  const out: string[] = [];
  let rank = LexoRank.middle();
  for (let i = 0; i < count; i++) {
    out.push(rank.toString());
    rank = rank.genNext().genNext();
  }
  return out;
}

const ISSUER_NOTES: Record<string, string> = {
  brobizz: "Utsteder brikker kun til forretningskunder.",
  ayvens:
    "Utsteder også på vegne av NF Fleet Norge AS. Gjelder kun biler som har leasingavtale og/eller administrasjonsavtale.",
};

/**
 * «Tilbyr avtale til» (audience tags on the issuer cards). Every issuer offers agreements
 * («Ta kontakt med ett av følgende utstederselskap for å tegne avtale»), so private and business
 * is the default. Exceptions only where the source says so: BroBizz serves business customers
 * only (kontakt-et-utstederselskap), and foreign drivers sign with SkyttelPASS for the mandatory
 * tag at the border (obligatorisk-brikke).
 */
const ISSUER_AUDIENCES: Record<string, string[]> = {
  brobizz: ["bedrift"],
  skyttelpass: ["privatperson", "bedrift", "utenlandsk"],
};

/**
 * foreign-vehicles.json: «register for an account on Epass24» and «Contact Epass24» both link to
 * customer-support; «File an appeal here» links to /appeal/.
 */
const EPASS24_HANDOFFS = [
  { purpose: "kontakt", url: "https://www.epass24.com/customer-support" },
  { purpose: "registrering", url: "https://www.epass24.com/customer-support" },
  { purpose: "klage", url: "https://www.epass24.com/appeal/" },
];

/**
 * «Dette trenger du» on Ditt kort, from fritak.json (autopass.no/no/kunde/fritak, nynorsk source
 * in bokmål). Every exemption needs an agreement; the residence-based one also needs the permit.
 * The keys pick the translations in i18n/fields.json (needs).
 */
const NEEDS_NB = {
  agreement: "Brukeravtale med en utsteder om bruk av brikke",
  parkingPermit: "Gyldig parkeringstillatelse fra kommunen, gyldig i minst to år",
  sameName: "Tillatelsen og avtalen må stå i samme navn",
} as const;
type NeedKey = keyof typeof NEEDS_NB;
const FRITAK_NEEDS: NeedKey[] = ["agreement"];
const FORFLYTNINGSHEMMET_NEEDS: NeedKey[] = ["parkingPermit", "agreement", "sameName"];

type HandoffSeed = { purpose: string; url: string; fritakId?: string; needs?: NeedKey[] };

/** BPS: contact, and the exemption application (the BPS where you live handles it). */
function bpsHandoffs(url: string): HandoffSeed[] {
  return [
    { purpose: "kontakt", url },
    { purpose: "fritak", url, fritakId: "forflytningshemmet", needs: FORFLYTNINGSHEMMET_NEEDS },
    { purpose: "fritak", url, needs: FRITAK_NEEDS },
  ];
}

/**
 * Issuers: «Ta kontakt med ett av følgende utstederselskap for å tegne avtale [...] eller hvis du
 * har spørsmål om avtalen din» (kontakt-et-utstederselskap). The source gives no deeper links, so
 * both point at the issuer's site. Faktura and klage fall back to kontakt in the card.
 */
function issuerHandoffs(url: string): HandoffSeed[] {
  return [
    { purpose: "avtale", url },
    { purpose: "kontakt", url },
  ];
}

function buildActors(
  actors: ActorJson[],
  langBySource: Map<string, string>,
  tr: I18nContent,
): SeedDoc[] {
  const needs = (keys: NeedKey[]) =>
    keys.map((key) => ({ nb: NEEDS_NB[key], translations: tr.fields.needs[key] }));
  return actors.map((a) => {
    const actorId = actorIdOf(a.id);
    const url = a.url?.value;
    const handoffs: HandoffSeed[] =
      a.kind === "epass24"
        ? EPASS24_HANDOFFS
        : url && a.kind === "bps"
          ? bpsHandoffs(url)
          : url && a.kind !== "authority"
            ? issuerHandoffs(url)
            : [];
    return {
      _id: `actor-${actorId}`,
      _type: "actor",
      name: a.name,
      kind: a.kind,
      actorId,
      colorKey: a.kind === "bps" ? actorId : "accent",
      ...(ISSUER_NOTES[actorId]
        ? { note: i18nAll("text", ISSUER_NOTES[actorId], tr.fields.actorNotes[actorId]) }
        : {}),
      ...(a.kind === "issuer"
        ? {
            customerTypes: ISSUER_AUDIENCES[actorId] ?? ["privatperson", "bedrift"],
            // Only SkyttelPASS is stated in the source. Unknown stays unset, not false.
            ...(actorId === "skyttelpass" ? { supportsHeavyVehicles: true } : {}),
          }
        : {}),
      ...(url ? { url, urlSource: a.url?.source } : {}),
      ...(a.phone ? { phone: a.phone.value } : {}),
      ...(a.email ? { email: a.email.value } : {}),
      ...(a.reviewedAt ? { reviewedAt: a.reviewedAt } : {}),
      handoffs: handoffs.map((h, n) => ({
        _key: `h${n}`,
        _type: "handoff",
        purpose: h.purpose,
        ...(h.fritakId ? { fritakType: ref(`fritaktype-${h.fritakId}`) } : {}),
        url: i18n("url", h.url),
        ...(h.needs ? { whatYouNeed: listItems(needs(h.needs), "n") } : {}),
      })),
      evidence: a.helpsWith.map((h, n) => ({
        _key: `evidence${n}`,
        _type: "evidenceItem",
        text: h.text,
        lang: langBySource.get(h.source) ?? "nb",
        source: h.source,
      })),
    };
  });
}

type TaskSeed = {
  key: string;
  engineTask?: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  audiences: string[];
};

// Authored copy (not from autopass.no). Titles use the user's own words (PLAN §6.2).
export const TASKS: TaskSeed[] = [
  {
    key: "finn-bps",
    engineTask: "finn-bps",
    slug: "finn-bompengeselskap",
    title: "Finn ditt bompengeselskap",
    description: "Skriv postnummeret ditt, så viser vi hvilket selskap som hjelper deg.",
    icon: "map-pin",
    audiences: ["privatperson", "fritak"],
  },
  {
    key: "fritak",
    engineTask: "fritak",
    slug: "fritak",
    title: "Søk fritak",
    description: "For forflytningshemmede, utrykning, kollektivtrafikk og andre.",
    icon: "wheelchair",
    audiences: ["fritak"],
  },
  {
    key: "faktura",
    engineTask: "faktura",
    slug: "faktura",
    title: "Jeg har fått en faktura",
    description: "Finn ut hvem som sendte den, og hva du kan gjøre.",
    icon: "receipt",
    audiences: ["privatperson", "bedrift"],
  },
  {
    key: "klage",
    engineTask: "klage",
    slug: "klage",
    title: "Klag på passering eller faktura",
    description: "Slik klager du, og hvem som behandler klagen.",
    icon: "scale",
    audiences: ["privatperson", "bedrift", "fritak"],
  },
  {
    key: "kontakt",
    engineTask: "kontakt",
    slug: "kontakt",
    title: "Hvem skal jeg kontakte?",
    description: "Vi finner riktig selskap ut fra hva saken gjelder.",
    icon: "chat",
    audiences: ["privatperson", "bedrift", "utenlandsk", "fritak"],
  },
  {
    key: "brikke",
    engineTask: "brikke",
    slug: "brikke-og-avtale",
    title: "Skaff brikke og avtale",
    description: "Få rabatt og faktura samlet hos én utsteder.",
    icon: "tag",
    audiences: ["privatperson", "bedrift"],
  },
  {
    key: "eierskifte",
    slug: "kjopt-eller-solgt-bil",
    title: "Har kjøpt eller solgt bil",
    description: "Hva du må gjøre med brikken og avtalen.",
    icon: "car",
    audiences: ["privatperson", "bedrift"],
  },
  {
    key: "utenlandsk",
    slug: "utenlandsk-bilist",
    title: "Utenlandsk bilist",
    description: "Kjøretøy registrert i utlandet: avtale eller Epass24.",
    icon: "globe",
    audiences: ["utenlandsk"],
  },
  {
    key: "tunge",
    slug: "tunge-kjoretoy",
    title: "Tunge kjøretøy over 3,5 tonn",
    description: "Bombrikke er påbudt for næringskjøretøy.",
    icon: "truck",
    audiences: ["bedrift", "utenlandsk"],
  },
  {
    key: "priser",
    slug: "priser",
    title: "Priser og rabatter",
    description: "Takstgrupper, brikkerabatt og nullutslipp.",
    icon: "coins",
    audiences: ["privatperson", "bedrift", "utenlandsk"],
  },
];

// Most common first (P2): the first two are the home page's top tasks (TaskGrid featured={2}).
const HOME_TASKS = [
  "faktura",
  "finn-bps",
  "fritak",
  "klage",
  "kontakt",
  "brikke",
  "eierskifte",
  "utenlandsk",
];

/** Words people search with in bokmål (task.synonyms, one per line). Other languages: i18n/tasks.json. */
const NB_SYNONYMS: Record<string, string[]> = {
  "finn-bps": [
    "bompengeselskap",
    "postnummer",
    "hvor bor jeg",
    "bomselskap",
    "Fjellinjen",
    "Ferde",
    "Vegfinans",
    "Vegamot",
    "Bompengeselskap Nord",
  ],
  fritak: [
    "fritak",
    "gratis passering",
    "forflytningshemmet",
    "parkeringstillatelse",
    "HC-kort",
    "utrykning",
    "buss",
  ],
  faktura: ["faktura", "regning", "bompengeregning", "giro", "betale", "hvem sendte fakturaen"],
  klage: ["klage", "klagerett", "feil faktura", "feil", "bestride"],
  kontakt: ["kontakt", "kundeservice", "telefon", "e-post", "hjelp", "spørsmål"],
  brikke: [
    "brikke",
    "bombrikke",
    "AutoPASS-brikke",
    "avtale",
    "brukeravtale",
    "rabatt",
    "utsteder",
  ],
  eierskifte: ["eierskifte", "solgt bil", "kjøpt bil", "ny eier", "si opp avtale", "flytte brikke"],
  utenlandsk: [
    "utenlandsk kjøretøy",
    "utenlandske skilter",
    "turist",
    "Epass24",
    "utlandet",
    "oppslagsgebyr",
  ],
  tunge: [
    "tungt kjøretøy",
    "lastebil",
    "vogntog",
    "næringskjøretøy",
    "obligatorisk brikke",
    "3500 kg",
  ],
  priser: ["pris", "takst", "kostnad", "rabatt", "elbil", "nullutslipp", "takstgruppe"],
};

function buildTasks(tr: I18nContent): SeedDoc[] {
  const order = ranks(TASKS.length);
  return TASKS.map((task, n) => {
    const t = tr.tasks[task.key] ?? {};
    const pick = (field: "slug" | "title" | "description"): Translations =>
      Object.fromEntries(TARGET_LOCALES.flatMap((l) => (t[l] ? [[l, t[l][field]]] : [])));
    const synonyms: Translations = Object.fromEntries(
      TARGET_LOCALES.flatMap((l) => (t[l]?.synonyms.length ? [[l, t[l].synonyms.join("\n")]] : [])),
    );
    const nbSynonyms = NB_SYNONYMS[task.key] ?? [];
    return {
      _id: `task-${task.key}`,
      _type: "task",
      title: i18nAll("string", task.title, pick("title")),
      description: i18nAll("text", task.description, pick("description")),
      slug: i18nAll("string", task.slug, pick("slug")),
      ...(nbSynonyms.length ? { synonyms: i18nAll("text", nbSynonyms.join("\n"), synonyms) } : {}),
      icon: task.icon,
      audiences: task.audiences,
      ...(task.engineTask ? { engineTask: task.engineTask } : {}),
      orderRank: order[n],
    };
  });
}

const ACTOR_BY_NAME = new Map<string, string>();

function contactCard(contact: Contact, n: number) {
  const lower = contact.name.toLowerCase();
  const actor = ACTOR_BY_NAME.get(lower);
  const role = contact.role;
  const resolver = /du har avtale med/i.test(contact.name)
    ? "agreementIssuer"
    : /fått fakturaen/i.test(contact.name)
      ? "invoiceSender"
      : /eier bomstasjonen|eig bomstasjonen/i.test(contact.name)
        ? "stationOwner"
        : undefined;
  const group = actor
    ? undefined
    : /bompengeselskap/i.test(lower) && !/utsteder/i.test(lower)
      ? "bps"
      : /utsted|utferd|toll service provider/i.test(lower)
        ? "issuer"
        : undefined;
  const actorUrl = actor ? ACTOR_URL.get(actor) : undefined;
  return {
    _key: `c${n}`,
    _type: "contactCard",
    ...(actor ? { actor: ref(`actor-${actor}`) } : { name: contact.name }),
    ...(group ? { group } : {}),
    ...(resolver ? { resolver } : {}),
    role,
    // Old autopass.no pages are internal on the new site; the resolver/group already routes there.
    ...(contact.url &&
    contact.url !== actorUrl &&
    classifyLink(contact.url)?._type !== "internalLink"
      ? { url: contact.url }
      : {}),
    ...(contact.phone ? { phone: contact.phone } : {}),
    ...(contact.email ? { email: contact.email } : {}),
  };
}

const ACTOR_URL = new Map<string, string>();

/** Editor note on every machine-translated page (PLAN: «KI-oversatt, ikke kvalitetssikret»). */
export const MACHINE_TRANSLATION_NOTE =
  "KI-oversatt fra kildesiden, ikke kvalitetssikret. Må leses av en fagperson før lansering.";

function buildPages(
  pages: PageJson[],
  tr: I18nContent,
): { docs: SeedDoc[]; missingLinks: string[]; warnings: string[] } {
  const missingLinks: string[] = [];
  const warnings: string[] = [];
  const docs: SeedDoc[] = [];
  for (const p of pages) {
    const body: Block[] = sectionsToBlocks(p.sections, classifyLink);
    const found = new Set(p.sections.flatMap((s) => hrefsIn(s.body)));
    for (const link of p.links)
      if (!found.has(link.url)) missingLinks.push(`${p.slug}: ${link.url}`);
    const contacts = p.contacts.map(contactCard);
    const shared = {
      _type: "page",
      tasks: p.mapsTo.tasks.map((t, n) => ref(`task-${t}`, `t${n}`)),
      audiences: p.mapsTo.audiences,
      agreement: p.mapsTo.agreement,
    };
    const source = {
      _type: "sourceInfo",
      url: p.url,
      fetchedAt: p.fetchedAt,
      lastUpdated: p.lastUpdated,
    };
    docs.push({
      _id: pageId(p),
      ...shared,
      language: pageLang(p),
      ...(pageLang(p) === "nb" ? { textLang: p.language } : {}),
      title: p.title,
      slug: { _type: "slug", current: PAGE_SLUG_OVERRIDE[p.slug] ?? p.slug },
      ...(p.lead ? { lead: p.lead } : {}),
      body,
      contacts,
      source: {
        ...source,
        ...(typeof p.structured?.noteNorwegianPage === "string"
          ? { editorNote: p.structured.noteNorwegianPage }
          : {}),
      },
    });

    const translations = tr.pages.get(p.slug) ?? {};
    const langs = TARGET_LOCALES.filter((l) => l !== pageLang(p) && translations[l]);
    for (const lang of langs) {
      const t = translations[lang] as PageTranslation;
      const where = `i18n/pages/${lang}/${p.slug}.json`;
      // The same links as the source, so internal links and handoffs work in every language.
      const sourceHrefs = [...found].sort();
      const hrefs = [...new Set(t.sections.flatMap((s) => hrefsIn(s.body)))].sort();
      if (JSON.stringify(hrefs) !== JSON.stringify(sourceHrefs)) {
        warnings.push(`${where}: lenkene er ikke de samme som i kildesiden`);
      }
      if (t.contacts.length !== contacts.length) {
        warnings.push(
          `${where}: ${t.contacts.length} kontakter, kildesiden har ${contacts.length}`,
        );
      }
      docs.push({
        _id: translatedPageId(p, lang),
        ...shared,
        language: lang,
        title: t.title,
        slug: { _type: "slug", current: t.slug },
        ...(t.lead ? { lead: t.lead } : {}),
        body: sectionsToBlocks(t.sections, classifyLink),
        contacts: contacts.map((card, n) => {
          const c = t.contacts[n];
          if (!c) return card;
          return { ...card, role: c.role, ...(c.name && "name" in card ? { name: c.name } : {}) };
        }),
        source: { ...source, editorNote: MACHINE_TRANSLATION_NOTE },
      });
    }
    if (langs.length) {
      docs.push(
        translationMetadata(p.slug, "page", [
          [pageLang(p), pageId(p)],
          ...langs.map((l): [string, string] => [l, translatedPageId(p, l)]),
        ]),
      );
    }
  }
  return { docs, missingLinks, warnings };
}

/**
 * Links the language versions of a document, in the shape @sanity/document-internationalization
 * writes once they are published (strong references; keys are the language, so a re-run is equal).
 */
function translationMetadata(
  rest: string,
  schemaType: "page" | "notice",
  versions: [string, string][],
): SeedDoc {
  return {
    _id: metadataId(rest),
    _type: "translation.metadata",
    schemaTypes: [schemaType],
    translations: versions.map(([language, id]) => ({
      _key: language,
      _type: "internationalizedArrayReferenceValue",
      language,
      value: ref(id),
    })),
  };
}

const FRITAK_TITLES = [
  { id: "utrykning", title: "Utrykningskjøretøy i tjeneste" },
  { id: "buss", title: "Kollektivtransport i rute" },
  { id: "nato-ovelse", title: "NATO-kjøretøy i øvelse" },
  { id: "nato-jwc", title: "Kjøretøy eid av NATO JWC på Jåttå" },
  { id: "diplomat", title: "Diplomatkjøretøy i Oslopakke 3" },
  { id: "forflytningshemmet", title: "Forflytningshemmede" },
  { id: "landbruk", title: "Landbrukskjøretøy" },
];

function buildFritak(
  fritak: PageJson,
  actorIdByName: Map<string, string>,
  tr: I18nContent,
): SeedDoc[] {
  const s = fritak.structured as {
    fritakTypes: string[];
    forflyttingshemmaByProject: { project: string; bps: string }[];
    forflyttingshemmaRequirements: string[];
  };
  const order = ranks(FRITAK_TITLES.length);
  return FRITAK_TITLES.map((f, n) => {
    const hc = f.id === "forflytningshemmet";
    const projects = hc
      ? s.forflyttingshemmaByProject.map((p, i) => ({
          _key: `p${i}`,
          _type: "fritakProject",
          name: p.project,
          actor: ref(`actor-${actorIdByName.get(p.bps.toLowerCase()) ?? "unknown"}`),
        }))
      : f.id === "diplomat"
        ? [
            {
              _key: "p0",
              _type: "fritakProject",
              name: "Oslopakke 3",
              actor: ref("actor-fjellinjen"),
            },
          ]
        : [];
    const t = tr.fields.fritak[f.id];
    const eligibility = s.forflyttingshemmaRequirements.map((nb, i) => ({
      nb,
      translations: t?.eligibility?.[i],
    }));
    return {
      _id: `fritaktype-${f.id}`,
      _type: "fritakType",
      fritakId: f.id,
      title: i18nAll("string", f.title, t?.title),
      basis: hc ? "bosted" : "prosjekt",
      // Not confirmed by the toll companies yet, even where the engine has a rule.
      basisVerified: false,
      requiresAgreement: true,
      ...(hc ? { eligibility: listItems(eligibility, "e") } : {}),
      projects,
      sourceText: s.fritakTypes[n] ?? "",
      orderRank: order[n],
    };
  });
}

const COUNTRY_NB: Record<string, string> = {
  Austria: "Østerrike",
  Germany: "Tyskland",
  Poland: "Polen",
  Spain: "Spania",
};

type RuleSeed = {
  id: string;
  kind: string;
  title: string;
  text: string;
  page: PageJson;
  tasks: string[];
  lang?: string;
  validFrom?: string;
};

function buildRules(byslug: Map<string, PageJson>, tr: I18nContent): SeedDoc[] {
  const get = (slug: string) => {
    const page = byslug.get(slug);
    if (!page) throw new Error(`Mangler side ${slug}`);
    return page;
  };
  const takster = get("takster-og-rabatter");
  const ts = takster.structured as {
    rules: string[];
    takstgrupper: { group: string; text: string[] }[];
  };
  const eier = get("eierskifte-bil");
  const er = eier.structured as { rules: string[] };
  const oblig = get("obligatorisk-brikke");
  const ob = oblig.structured as { rules: string[] };
  const fritak = get("fritak");
  const fr = fritak.structured as { notCharged: string[] };
  const foreign = get("foreign-vehicles");
  const fo = foreign.structured as {
    lookupFeesFrom: string;
    lookupFees: { country: string; fee: string }[];
  };

  const rules: RuleSeed[] = [
    {
      id: "brikkerabatt-20",
      kind: "rabatt",
      title: "20 prosent brikkerabatt",
      text: ts.rules[0] ?? "",
      page: takster,
      tasks: ["priser", "brikke"],
    },
    {
      id: "nullutslipp-rabatt",
      kind: "rabatt",
      title: "Rabatt for nullutslippskjøretøy",
      text: ts.rules[1] ?? "",
      page: takster,
      tasks: ["priser"],
    },
    {
      id: "miljodifferensierte-takster",
      kind: "takst",
      title: "Miljødifferensierte takster",
      text: ts.rules[2] ?? "",
      page: takster,
      tasks: ["priser"],
    },
    {
      id: "utenlandsk-hoyeste-takst",
      kind: "takst",
      title: "Utenlandske kjøretøy uten registrert euroklasse",
      text: ts.rules[3] ?? "",
      page: takster,
      tasks: ["priser", "utenlandsk"],
    },
    ...ts.takstgrupper.map(
      (g, n): RuleSeed => ({
        id: `takstgruppe-${n + 1}`,
        kind: "takst",
        title: g.group,
        text: g.text.join(" "),
        page: takster,
        tasks: ["priser", "tunge"],
      }),
    ),
    {
      id: "oppsigelse-registrering",
      kind: "frist",
      title: "Oppsigelse tar én til fem virkedager",
      text: er.rules[0] ?? "",
      page: eier,
      tasks: ["eierskifte"],
    },
    {
      id: "eierskifte-ansvar",
      kind: "plikt",
      title: "Selger er ansvarlig til eierskiftet er registrert",
      text: er.rules[1] ?? "",
      page: eier,
      tasks: ["eierskifte"],
    },
    {
      id: "obligatorisk-brikke",
      kind: "plikt",
      title: "Påbudt brikke over 3500 kg i næring",
      text: ob.rules[0] ?? "",
      page: oblig,
      tasks: ["tunge"],
    },
    {
      id: "obligatorisk-brikke-unntak",
      kind: "fakta",
      title: "Unntak fra brikkepåbudet",
      text: ob.rules[1] ?? "",
      page: oblig,
      tasks: ["tunge"],
    },
    {
      id: "obligatorisk-brikke-gebyr",
      kind: "gebyr",
      title: "Gebyr ved feil brikke eller ugyldig avtale",
      text: ob.rules[2] ?? "",
      page: oblig,
      tasks: ["tunge"],
    },
    {
      id: "ikke-belastet-gaende-syklende",
      kind: "fakta",
      title: "Gående, syklende og passasjerer betaler ikke",
      text: fr.notCharged[0] ?? "",
      page: fritak,
      tasks: ["fritak"],
    },
    {
      id: "mc-moped-ikke-belastet",
      kind: "fakta",
      title: "Motorsykkel og moped betaler ikke",
      text: fr.notCharged[1] ?? "",
      page: fritak,
      tasks: ["fritak"],
    },
    {
      id: "oppslagsgebyr",
      kind: "gebyr",
      title: "Lookup fee for foreign vehicles",
      text: fo.lookupFees.map((f) => `${f.country}: ${f.fee}`).join("\n"),
      page: foreign,
      tasks: ["utenlandsk"],
      lang: "en",
      validFrom: fo.lookupFeesFrom,
    },
  ];

  // nb is always required. The English-only lookup-fee rule gets an authored nb title.
  const NB_TEXT: Record<string, string> = {
    oppslagsgebyr: fo.lookupFees
      .map((f) => `${COUNTRY_NB[f.country] ?? f.country}: ${f.fee.replace(".", ",")}`)
      .join("\n"),
  };
  const NB_TITLE: Record<string, string> = {
    oppslagsgebyr: "Oppslagsgebyr for utenlandske kjøretøy",
  };
  return rules.map((r) => {
    const t = tr.fields.rules[r.id];
    // A rule written in a source language other than nb keeps the source text for that language.
    const own = (field: "title" | "text", value: string): Translations =>
      r.lang && r.lang !== "nb" ? { ...t?.[field], [r.lang]: value } : { ...t?.[field] };
    return {
      _id: `rule-${r.id}`,
      _type: "rule",
      kind: r.kind,
      title: i18nAll("string", NB_TITLE[r.id] ?? r.title, own("title", r.title)),
      text: i18nAll("text", NB_TEXT[r.id] ?? r.text, own("text", r.text)),
      source: r.page.url,
      sourcePage: ref(pageId(r.page)),
      tasks: r.tasks.map((task, n) => ref(`task-${task}`, `t${n}`)),
      ...(r.validFrom ? { validFrom: r.validFrom } : {}),
    };
  });
}

function noticeBlocks(markdown: string) {
  return sectionsToBlocks([{ heading: null, body: markdown }], () => null).map((b) => ({
    ...b,
    _key: b._key.replace(/^s0b/, "n"),
    style: "normal" as const,
  }));
}

/** The fraud notice in nb and every language it is translated into, linked as translations. */
function buildNotice(pages: PageJson[], tr: I18nContent): { docs: SeedDoc[]; consistent: boolean } {
  const notices = [...new Set(pages.flatMap((p) => (p.siteNotice ? [p.siteNotice] : [])))];
  const text = notices[0] ?? "";
  const shared = { _type: "notice", tone: "danger", placement: "global" };
  const nb: SeedDoc = {
    _id: "notice-svindel-nb",
    ...shared,
    language: "nb",
    title: "Svindelvarsel",
    body: noticeBlocks(text),
  };
  const { title, body } = tr.fields.notice;
  const langs = TARGET_LOCALES.filter((l) => body[l]);
  const translated: SeedDoc[] = langs.map((lang) => ({
    _id: `notice-svindel-${lang}`,
    ...shared,
    language: lang,
    title: title[lang] ?? "Svindelvarsel",
    body: noticeBlocks(body[lang] ?? ""),
  }));
  return {
    docs: [
      nb,
      ...translated,
      ...(langs.length
        ? [
            translationMetadata("svindel", "notice", [
              ["nb", nb._id],
              ...translated.map((d): [string, string] => [String(d.language), d._id]),
            ]),
          ]
        : []),
    ],
    consistent: notices.length <= 1,
  };
}

type NavLinkSeed = { _key: string; _type: "navLink"; [field: string]: unknown };

const link = (key: string, target: string): NavLinkSeed => ({
  _key: key,
  _type: "navLink",
  target: ref(target),
});

/** The calculator is an app page, not a document: navLink.route, with its own label (K40). */
export const CALCULATOR_NAV_KEY = "bompengekalkulator";
const calculatorLink = (key: string, withDescription: boolean, tr: I18nContent): NavLinkSeed => ({
  _key: key,
  _type: "navLink",
  route: "bompengekalkulator",
  label: i18nAll("string", "Bompengekalkulator", tr.fields.calculator.label),
  ...(withDescription
    ? {
        description: i18nAll(
          "text",
          "Se hva turen koster, med og uten brikke og avtale.",
          tr.fields.calculator.description,
        ),
      }
    : {}),
});

/** The region map (K31) is an app page too: «Finn bompengeselskap på kart». */
export const REGION_MAP_NAV_KEY = "bompengeselskap-kart";
const regionMapLink = (key: string, withDescription: boolean, tr: I18nContent): NavLinkSeed => ({
  _key: key,
  _type: "navLink",
  route: "bompengeselskap-kart",
  label: i18nAll("string", "Bompengeselskap på kart", tr.fields.regionMap.label),
  ...(withDescription
    ? {
        description: i18nAll(
          "text",
          "Se hvilket bompengeselskap som hører til hver kommune.",
          tr.fields.regionMap.description,
        ),
      }
    : {}),
});

/**
 * The accessibility statement's footer group, as apply-statement.ts patched it in (same _keys,
 * so a seed --apply keeps it). The pages come from that script, not the seed, so the reference is
 * weak: the seed still applies to a dataset where the statement is not written yet.
 */
const statementFooterGroup = () => {
  const groupFromScript = footerGroup();
  return {
    ...groupFromScript,
    links: groupFromScript.links.map((l) => ({ ...l, target: { ...l.target, _weak: true } })),
  };
};

function buildSingletons(tr: I18nContent): SeedDoc[] {
  /** A menu group; a string is a document id, an object a ready navLink with its own _key. */
  const group = (
    key: string,
    groupId: string,
    label: string,
    targets: (string | NavLinkSeed)[],
  ) => ({
    _key: key,
    _type: "navGroup",
    groupId,
    label: i18nAll("string", label, tr.fields.navGroups[groupId]),
    links: targets.map((t, n) => (typeof t === "string" ? link(`${key}l${n}`, t) : t)),
  });
  const { home, settings } = tr.fields;
  return [
    {
      _id: "home",
      _type: "home",
      heading: i18nAll("string", "Hva skal du gjøre?", home.heading),
      intro: i18nAll(
        "text",
        "Velg det som passer best. Vi finner riktig bompengeselskap eller utsteder for deg.",
        home.intro,
      ),
      tasks: HOME_TASKS.map((t, n) => ref(`task-${t}`, `t${n}`)),
    },
    {
      _id: "navigation",
      _type: "navigation",
      primary: [
        group("g0", "faktura-og-betaling", "Faktura og betaling", [
          "task-faktura",
          "page-nb-betaling",
        ]),
        group("g1", "brikke-og-avtale", "Brikke og avtale", [
          "task-brikke",
          "page-nb-kontakt-et-utstederselskap",
          "page-nb-rabatt-med-brikke",
          "page-nb-obligatorisk-brikke",
          "page-nb-eierskifte-bil",
        ]),
        group("g2", "fritak-og-rabatter", "Fritak og rabatter", [
          "task-fritak",
          "task-finn-bps",
          regionMapLink(REGION_MAP_NAV_KEY, true, tr),
          "page-nb-fritak",
          "page-nb-takster-og-rabatter",
          // «Hva koster turen?» next to the prices (PLAN §6.2), with a line on what it gives.
          calculatorLink(CALCULATOR_NAV_KEY, true, tr),
        ]),
        group("g3", "klage", "Klage", ["task-klage", "page-nb-klage"]),
        group("g4", "utenlandsk-bilist", "Utenlandsk bilist", [
          "task-utenlandsk",
          "page-en-foreign-vehicles",
        ]),
      ],
      toolbar: [link("tb0", "task-kontakt")],
      footer: [
        // PLAN §6.2 puts the prices under «Om ordningen»; the calculator is their tool.
        group("f0", "om", "Om ordningen", [
          "page-nb-om-bompengeordningen",
          calculatorLink(`f0-${CALCULATOR_NAV_KEY}`, false, tr),
          regionMapLink(`f0-${REGION_MAP_NAV_KEY}`, false, tr),
        ]),
        statementFooterGroup(),
      ],
    },
    {
      _id: "settings",
      _type: "settings",
      siteName: "autopass.no",
      officialLine: i18nAll(
        "string",
        "Offisiell informasjon om bompenger fra de regionale bompengeselskapene",
        settings.officialLine,
      ),
      fraudLinkLabel: i18nAll("string", "Slik kjenner du igjen svindel", settings.fraudLinkLabel),
      fraudLinkHref: "https://www.vegvesen.no/om-oss/kontakt-oss/nettsvindel/",
      privacyLine: i18nAll(
        "string",
        "Vi bruker ikke informasjonskapsler og sporer deg ikke.",
        settings.privacyLine,
      ),
    },
  ];
}

/** ASCII id part from a glossary term: «bompengeselskap» → «bompengeselskap», «Ø» → «o». */
export function glossaryIdPart(term: string): string {
  return term
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .replace(/å/g, "a")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The translation glossary (glossaryTerm, field i18n): nb is the term, the rest approved targets. */
function buildGlossary(tr: I18nContent): SeedDoc[] {
  return tr.glossary.map((entry) => ({
    _id: `glossary-${glossaryIdPart(entry.nb)}`,
    _type: "glossaryTerm",
    term: entry.keep ? i18n("string", entry.nb) : i18nAll("string", entry.nb, entry),
    keep: entry.keep === true,
    ...(entry.note ? { note: entry.note } : {}),
  }));
}

// --- entry ---------------------------------------------------------------------------------

export type SeedResult = { docs: SeedDoc[]; warnings: string[] };

export function buildSeed(contentDir: string): SeedResult {
  const { pages, actors } = loadContent(contentDir);
  const tr = loadI18n(contentDir);
  const warnings: string[] = [];

  ACTOR_BY_NAME.clear();
  ACTOR_URL.clear();
  for (const a of actors) {
    const id = actorIdOf(a.id);
    ACTOR_BY_NAME.set(a.name.toLowerCase(), id);
    if (a.url) ACTOR_URL.set(id, a.url.value);
  }
  // Source spells the company «Ayvens Norge AS» in contacts and «Ayvens» elsewhere.
  ACTOR_BY_NAME.set("ayvens", "ayvens");

  const langBySource = new Map(pages.map((p) => [p.url, p.language]));
  const bySlug = new Map(pages.map((p) => [p.slug, p]));
  const fritak = bySlug.get("fritak");
  if (!fritak) throw new Error("Mangler fritak.json");

  for (const slug of tr.pages.keys()) {
    if (!bySlug.has(slug)) warnings.push(`Oversettelse uten kildeside: i18n/pages/*/${slug}.json`);
  }
  const { docs: pageDocs, missingLinks, warnings: pageWarnings } = buildPages(pages, tr);
  for (const m of missingLinks) warnings.push(`Lenke ikke funnet i brødtekst: ${m}`);
  warnings.push(...pageWarnings);
  const notice = buildNotice(pages, tr);
  if (!notice.consistent) warnings.push("Sidene har ulike svindelvarsler; bruker det første.");

  const docs = [
    ...buildActors(actors, langBySource, tr),
    ...buildTasks(tr),
    ...pageDocs,
    ...buildFritak(fritak, ACTOR_BY_NAME, tr),
    ...buildRules(bySlug, tr),
    ...notice.docs,
    ...buildSingletons(tr),
    ...buildGlossary(tr),
  ];
  return { docs, warnings };
}

/** Every strong reference must point at a document in the seed (one transaction). */
export function danglingRefs(docs: SeedDoc[]): string[] {
  const ids = new Set(docs.map((d) => d._id));
  const out: string[] = [];
  const walk = (value: unknown, where: string) => {
    if (Array.isArray(value)) {
      for (const [i, v] of value.entries()) walk(v, `${where}[${i}]`);
    } else if (value && typeof value === "object") {
      const obj = value as Record<string, unknown>;
      // A weak reference may point outside the seed (the statement pages from apply-statement.ts).
      const strong = obj._weak !== true;
      if (
        obj._type === "reference" &&
        strong &&
        typeof obj._ref === "string" &&
        !ids.has(obj._ref)
      ) {
        out.push(`${where} → ${obj._ref}`);
      }
      for (const [k, v] of Object.entries(obj)) walk(v, `${where}.${k}`);
    }
  };
  for (const d of docs) walk(d, d._id);
  return out;
}
