// Builds every seed document from content/autopass-no. Pure: no network, no env.
// Ids are deterministic and hyphenated (a "." in an _id makes the document private).
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { LexoRank } from "lexorank";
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

const ref = (id: string, key?: string): Ref => ({
  _type: "reference",
  _ref: id,
  ...(key ? { _key: key } : {}),
});

const listItems = (texts: string[], prefix: string) =>
  texts.map((text, n) => ({
    _key: `${prefix}${n}`,
    _type: "i18nListItem",
    text: i18n("text", text),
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
 */
const FRITAK_NEEDS = ["Brukeravtale med en utsteder om bruk av brikke"];
const FORFLYTNINGSHEMMET_NEEDS = [
  "Gyldig parkeringstillatelse fra kommunen, gyldig i minst to år",
  "Brukeravtale med en utsteder om bruk av brikke",
  "Tillatelsen og avtalen må stå i samme navn",
];

type HandoffSeed = { purpose: string; url: string; fritakId?: string; needs?: string[] };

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

function buildActors(actors: ActorJson[], langBySource: Map<string, string>): SeedDoc[] {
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
      ...(ISSUER_NOTES[actorId] ? { note: i18n("text", ISSUER_NOTES[actorId]) } : {}),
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
        ...(h.needs ? { whatYouNeed: listItems(h.needs, "n") } : {}),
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

function buildTasks(): SeedDoc[] {
  const order = ranks(TASKS.length);
  return TASKS.map((task, n) => ({
    _id: `task-${task.key}`,
    _type: "task",
    title: i18n("string", task.title),
    description: i18n("text", task.description),
    slug: i18n("string", task.slug),
    icon: task.icon,
    audiences: task.audiences,
    ...(task.engineTask ? { engineTask: task.engineTask } : {}),
    orderRank: order[n],
  }));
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

function buildPages(pages: PageJson[]): { docs: SeedDoc[]; missingLinks: string[] } {
  const missingLinks: string[] = [];
  const docs = pages.map((p) => {
    const body: Block[] = sectionsToBlocks(p.sections, classifyLink);
    const found = new Set(p.sections.flatMap((s) => hrefsIn(s.body)));
    for (const link of p.links)
      if (!found.has(link.url)) missingLinks.push(`${p.slug}: ${link.url}`);
    return {
      _id: pageId(p),
      _type: "page",
      language: pageLang(p),
      ...(pageLang(p) === "nb" ? { textLang: p.language } : {}),
      title: p.title,
      slug: { _type: "slug", current: PAGE_SLUG_OVERRIDE[p.slug] ?? p.slug },
      ...(p.lead ? { lead: p.lead } : {}),
      body,
      tasks: p.mapsTo.tasks.map((t, n) => ref(`task-${t}`, `t${n}`)),
      audiences: p.mapsTo.audiences,
      agreement: p.mapsTo.agreement,
      contacts: p.contacts.map(contactCard),
      source: {
        _type: "sourceInfo",
        url: p.url,
        fetchedAt: p.fetchedAt,
        lastUpdated: p.lastUpdated,
        ...(typeof p.structured?.noteNorwegianPage === "string"
          ? { editorNote: p.structured.noteNorwegianPage }
          : {}),
      },
    };
  });
  return { docs, missingLinks };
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

function buildFritak(fritak: PageJson, actorIdByName: Map<string, string>): SeedDoc[] {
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
    return {
      _id: `fritaktype-${f.id}`,
      _type: "fritakType",
      fritakId: f.id,
      title: i18n("string", f.title),
      basis: hc ? "bosted" : "prosjekt",
      // Not confirmed by the toll companies yet, even where the engine has a rule.
      basisVerified: false,
      requiresAgreement: true,
      ...(hc ? { eligibility: listItems(s.forflyttingshemmaRequirements, "e") } : {}),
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

function buildRules(byslug: Map<string, PageJson>): SeedDoc[] {
  const get = (slug: string) => {
    const page = byslug.get(slug);
    if (!page) throw new Error(`Mangler side ${slug}`);
    return page;
  };
  const takster = get("takster-og-rabatter");
  const tr = takster.structured as {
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
      text: tr.rules[0] ?? "",
      page: takster,
      tasks: ["priser", "brikke"],
    },
    {
      id: "nullutslipp-rabatt",
      kind: "rabatt",
      title: "Rabatt for nullutslippskjøretøy",
      text: tr.rules[1] ?? "",
      page: takster,
      tasks: ["priser"],
    },
    {
      id: "miljodifferensierte-takster",
      kind: "takst",
      title: "Miljødifferensierte takster",
      text: tr.rules[2] ?? "",
      page: takster,
      tasks: ["priser"],
    },
    {
      id: "utenlandsk-hoyeste-takst",
      kind: "takst",
      title: "Utenlandske kjøretøy uten registrert euroklasse",
      text: tr.rules[3] ?? "",
      page: takster,
      tasks: ["priser", "utenlandsk"],
    },
    ...tr.takstgrupper.map(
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
  return rules.map((r) => ({
    _id: `rule-${r.id}`,
    _type: "rule",
    kind: r.kind,
    title:
      r.lang && r.lang !== "nb"
        ? [...i18n("string", NB_TITLE[r.id] ?? r.title), ...i18n("string", r.title, r.lang)]
        : i18n("string", r.title),
    text:
      r.lang && r.lang !== "nb"
        ? [...i18n("text", NB_TEXT[r.id] ?? r.text), ...i18n("text", r.text, r.lang)]
        : i18n("text", r.text),
    source: r.page.url,
    sourcePage: ref(pageId(r.page)),
    tasks: r.tasks.map((t, n) => ref(`task-${t}`, `t${n}`)),
    ...(r.validFrom ? { validFrom: r.validFrom } : {}),
  }));
}

function buildNotice(pages: PageJson[]): { doc: SeedDoc; consistent: boolean } {
  const notices = [...new Set(pages.flatMap((p) => (p.siteNotice ? [p.siteNotice] : [])))];
  const text = notices[0] ?? "";
  const blocks = sectionsToBlocks([{ heading: null, body: text }], () => null).map((b) => ({
    ...b,
    _key: b._key.replace(/^s0b/, "n"),
  }));
  return {
    doc: {
      _id: "notice-svindel-nb",
      _type: "notice",
      language: "nb",
      title: "Svindelvarsel",
      tone: "danger",
      placement: "global",
      body: blocks.map((b) => ({ ...b, style: "normal" })),
    },
    consistent: notices.length <= 1,
  };
}

type NavLinkSeed = { _key: string; _type: "navLink"; [field: string]: unknown };

const link = (key: string, target: string): NavLinkSeed => ({
  _key: key,
  _type: "navLink",
  target: ref(target),
});

const bilingual = (kind: "string" | "text", nb: string, en: string) => [
  ...i18n(kind, nb),
  ...i18n(kind, en, "en"),
];

/** The calculator is an app page, not a document: navLink.route, with its own label (K40). */
export const CALCULATOR_NAV_KEY = "bompengekalkulator";
const calculatorLink = (key: string, withDescription: boolean): NavLinkSeed => ({
  _key: key,
  _type: "navLink",
  route: "bompengekalkulator",
  label: bilingual("string", "Bompengekalkulator", "Toll calculator"),
  ...(withDescription
    ? {
        description: bilingual(
          "text",
          "Se hva turen koster, med og uten brikke og avtale.",
          "See what a trip costs, with and without a tag and agreement.",
        ),
      }
    : {}),
});

/** The region map (K31) is an app page too: «Finn bompengeselskap på kart». */
export const REGION_MAP_NAV_KEY = "bompengeselskap-kart";
const regionMapLink = (key: string, withDescription: boolean): NavLinkSeed => ({
  _key: key,
  _type: "navLink",
  route: "bompengeselskap-kart",
  label: bilingual("string", "Bompengeselskap på kart", "Toll companies on a map"),
  ...(withDescription
    ? {
        description: bilingual(
          "text",
          "Se hvilket bompengeselskap som hører til hver kommune.",
          "See which toll road company covers each municipality.",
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

/** A menu group; a string is a document id, an object a ready navLink with its own _key. */
const group = (key: string, groupId: string, label: string, targets: (string | NavLinkSeed)[]) => ({
  _key: key,
  _type: "navGroup",
  groupId,
  label: i18n("string", label),
  links: targets.map((t, n) => (typeof t === "string" ? link(`${key}l${n}`, t) : t)),
});

function buildSingletons(): SeedDoc[] {
  return [
    {
      _id: "home",
      _type: "home",
      heading: i18n("string", "Hva skal du gjøre?"),
      intro: i18n(
        "text",
        "Velg det som passer best. Vi finner riktig bompengeselskap eller utsteder for deg.",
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
          regionMapLink(REGION_MAP_NAV_KEY, true),
          "page-nb-fritak",
          "page-nb-takster-og-rabatter",
          // «Hva koster turen?» next to the prices (PLAN §6.2), with a line on what it gives.
          calculatorLink(CALCULATOR_NAV_KEY, true),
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
          calculatorLink(`f0-${CALCULATOR_NAV_KEY}`, false),
          regionMapLink(`f0-${REGION_MAP_NAV_KEY}`, false),
        ]),
        statementFooterGroup(),
      ],
    },
    {
      _id: "settings",
      _type: "settings",
      siteName: "autopass.no",
      officialLine: i18n(
        "string",
        "Offisiell informasjon om bompenger fra de regionale bompengeselskapene",
      ),
      fraudLinkLabel: i18n("string", "Slik kjenner du igjen svindel"),
      fraudLinkHref: "https://www.vegvesen.no/om-oss/kontakt-oss/nettsvindel/",
      privacyLine: i18n("string", "Vi bruker ikke informasjonskapsler og sporer deg ikke."),
    },
  ];
}

// --- entry ---------------------------------------------------------------------------------

export type SeedResult = { docs: SeedDoc[]; warnings: string[] };

export function buildSeed(contentDir: string): SeedResult {
  const { pages, actors } = loadContent(contentDir);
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

  const { docs: pageDocs, missingLinks } = buildPages(pages);
  for (const m of missingLinks) warnings.push(`Lenke ikke funnet i brødtekst: ${m}`);
  const notice = buildNotice(pages);
  if (!notice.consistent) warnings.push("Sidene har ulike svindelvarsler; bruker det første.");

  const docs = [
    ...buildActors(actors, langBySource),
    ...buildTasks(),
    ...pageDocs,
    ...buildFritak(fritak, ACTOR_BY_NAME),
    ...buildRules(bySlug),
    notice.doc,
    ...buildSingletons(),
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
