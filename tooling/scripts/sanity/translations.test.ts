// The seed's translations (content/autopass-no/i18n): every task reachable in every language,
// slugs valid and unique per language, and the field-i18n texts the site renders filled in.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildSeed, danglingRefs, glossaryIdPart, type SeedDoc, TASKS } from "./build-seed";
import { ALL_LOCALES, loadI18n } from "./i18n-content";
import { buildStatementPages } from "./statement";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const CONTENT = path.join(ROOT, "content/autopass-no");
const { docs, warnings } = buildSeed(CONTENT);
const byId = new Map(docs.map((d) => [d._id, d]));
const ofType = (type: string) => docs.filter((d) => d._type === type);

type I18nItem = { _key: string; _type: string; language: string; value: string };
const langsOf = (value: unknown) => ((value ?? []) as I18nItem[]).map((v) => v.language);
const valueIn = (value: unknown, lang: string) =>
  ((value ?? []) as I18nItem[]).find((v) => v.language === lang)?.value;

// The slug rules from packages/cms/src/schema/slug.ts. That file imports sanity, so the scripts
// cannot import it; the constants are read from its source instead, so the two cannot drift.
const SLUG_SOURCE = readFileSync(path.join(ROOT, "packages/cms/src/schema/slug.ts"), "utf8");
const SLUG_PATTERN = new RegExp(/SLUG_PATTERN = \/(.+)\/;/.exec(SLUG_SOURCE)?.[1] ?? "^$");
const RESERVED = new Set([
  ...ALL_LOCALES,
  ...[
    ...(/RESERVED_SLUGS = new Set<string>\(\[([\s\S]*?)\]\)/.exec(SLUG_SOURCE)?.[1] ?? "").matchAll(
      /"([^"]+)"/g,
    ),
  ].map((m) => m[1] as string),
]);

/** Every URL in the shared /<lang>/<slug> namespace: tasks, seeded pages and the statement. */
function slugsByLang() {
  const out = new Map<string, { slug: string; id: string }[]>();
  const add = (lang: string, slug: string, id: string) =>
    out.set(lang, [...(out.get(lang) ?? []), { slug, id }]);
  for (const task of ofType("task")) {
    for (const item of task.slug as I18nItem[]) add(item.language, item.value, task._id);
  }
  for (const page of [...ofType("page"), ...buildStatementPages()]) {
    add(String(page.language), (page.slug as { current: string }).current, page._id);
  }
  return out;
}

describe("task translations", () => {
  it("covers every task in tasks.json and nothing else", () => {
    expect(Object.keys(loadI18n(CONTENT).tasks).sort()).toEqual(TASKS.map((t) => t.key).sort());
  });

  it("gives every task a slug, title, description and synonyms in all five languages", () => {
    for (const task of ofType("task")) {
      for (const field of ["slug", "title", "description", "synonyms"]) {
        expect({ id: task._id, field, langs: langsOf(task[field]) }).toEqual({
          id: task._id,
          field,
          langs: [...ALL_LOCALES],
        });
      }
    }
  });

  it("uses the internationalized-array item shape with the language as _key", () => {
    for (const task of ofType("task")) {
      for (const item of task.slug as I18nItem[]) {
        expect(item).toEqual({
          _key: item.language,
          _type: "internationalizedArrayStringValue",
          language: item.language,
          value: expect.any(String),
        });
      }
    }
  });

  it("keeps titles and tile texts within the schema limits", () => {
    for (const task of ofType("task")) {
      for (const item of task.title as I18nItem[])
        expect(item.value.length).toBeLessThanOrEqual(60);
      for (const item of task.description as I18nItem[])
        expect(item.value.length).toBeLessThanOrEqual(140);
    }
  });

  it("has valid, short, ASCII slugs that the site does not reserve", () => {
    for (const [lang, entries] of slugsByLang()) {
      for (const { slug, id } of entries) {
        expect({ lang, id, slug, valid: SLUG_PATTERN.test(slug) }).toMatchObject({ valid: true });
        expect({ lang, id, slug, reserved: RESERVED.has(slug) }).toMatchObject({ reserved: false });
        expect(slug.length).toBeLessThanOrEqual(40);
      }
    }
    // The regex was read from slug.ts, not defaulted.
    expect(SLUG_PATTERN.test("invoice")).toBe(true);
    expect(SLUG_PATTERN.test("Rechnung")).toBe(false);
    expect(RESERVED.has("studio")).toBe(true);
  });

  it("has unique slugs per language across tasks and pages", () => {
    for (const [lang, entries] of slugsByLang()) {
      const slugs = entries.map((e) => e.slug);
      const dupes = slugs.filter((s, i) => slugs.indexOf(s) !== i);
      expect({ lang, dupes }).toEqual({ lang, dupes: [] });
    }
  });

  it("gives every wizard a translated slug, so /en/invoice and /de/rechnung exist", () => {
    const slug = (id: string, lang: string) => valueIn(byId.get(id)?.slug, lang);
    expect(slug("task-faktura", "en")).toBe("invoice");
    expect(slug("task-faktura", "de")).toBe("rechnung");
    expect(slug("task-faktura", "es")).toBe("factura");
    expect(slug("task-faktura", "pl")).toBe("faktura");
    // Its own value per language (pl «faktura» happens to equal nb), never a fallback.
    for (const task of ofType("task").filter((t) => t.engineTask)) {
      for (const lang of ALL_LOCALES) expect(slug(task._id, lang)).toMatch(SLUG_PATTERN);
    }
  });
});

describe("field translations", () => {
  const allLangs = (value: unknown) => expect(langsOf(value)).toEqual([...ALL_LOCALES]);

  it("translates the home page, settings and menu", () => {
    const home = byId.get("home") as SeedDoc;
    allLangs(home.heading);
    allLangs(home.intro);
    const settings = byId.get("settings") as SeedDoc;
    for (const field of ["officialLine", "fraudLinkLabel", "privacyLine"])
      allLangs(settings[field]);
    type Group = {
      groupId: string;
      label: unknown;
      links: { label?: unknown; description?: unknown }[];
    };
    const nav = byId.get("navigation") as unknown as { primary: Group[]; footer: Group[] };
    for (const group of [...nav.primary, ...nav.footer]) {
      allLangs(group.label);
      for (const link of group.links) {
        if (link.label) allLangs(link.label);
        if (link.description) allLangs(link.description);
      }
    }
  });

  it("translates actor notes and «Dette trenger du»", () => {
    for (const actor of ofType("actor")) {
      if (actor.note) allLangs(actor.note);
      for (const handoff of actor.handoffs as { whatYouNeed?: { text: unknown }[] }[]) {
        for (const item of handoff.whatYouNeed ?? []) allLangs(item.text);
      }
    }
  });

  it("translates fritak types and rules", () => {
    for (const f of ofType("fritakType")) {
      allLangs(f.title);
      for (const item of (f.eligibility ?? []) as { text: unknown }[]) allLangs(item.text);
    }
    for (const rule of ofType("rule")) {
      allLangs(rule.title);
      allLangs(rule.text);
    }
  });

  it("keeps the English source text of the lookup-fee rule", () => {
    const rule = byId.get("rule-oppslagsgebyr");
    expect(valueIn(rule?.title, "en")).toBe("Lookup fee for foreign vehicles");
    expect(valueIn(rule?.text, "en")).toContain("Austria: EUR 14.00");
    expect(valueIn(rule?.text, "de")).toContain("Österreich: 14,00 EUR");
  });
});

describe("document translations", () => {
  type Metadata = { translations: { _key: string; language: string; value: { _ref: string } }[] };
  const metadataFor = (id: string) =>
    ofType("translation.metadata").find((m) =>
      (m as unknown as Metadata).translations.some((t) => t.value._ref === id),
    ) as unknown as Metadata | undefined;
  const versionsOf = (id: string) =>
    Object.fromEntries(
      (metadataFor(id)?.translations ?? []).map((t) => [t.language, t.value._ref]),
    );

  it("has no warnings: translated pages keep the source's links and contacts", () => {
    expect(warnings).toEqual([]);
  });

  it("gives every page in the menu and footer an English version", () => {
    const nav = byId.get("navigation") as unknown as {
      primary: { links: { target?: { _ref: string; _weak?: boolean } }[] }[];
      footer: { links: { target?: { _ref: string; _weak?: boolean } }[] }[];
    };
    const targets = [...nav.primary, ...nav.footer]
      .flatMap((g) => g.links)
      .flatMap((l) => (l.target && !l.target._weak ? [l.target._ref] : []))
      .filter((id) => id.startsWith("page-"));
    expect(targets.length).toBeGreaterThan(5);
    for (const id of targets) {
      const en = id.startsWith("page-en-") ? id : versionsOf(id).en;
      expect({ id, en: en && byId.has(en) }).toEqual({ id, en: true });
    }
  });

  it("has es, de and pl versions of the most important pages", () => {
    for (const id of [
      "page-nb-om-bompengeordningen",
      "page-nb-fritak",
      "page-nb-klage",
      "page-en-foreign-vehicles",
    ]) {
      expect(Object.keys(versionsOf(id)).sort()).toEqual(
        expect.arrayContaining(["de", "en", "es", "pl"]),
      );
    }
  });

  it("has every nb reference page in every language", () => {
    const nbPages = ofType("page").filter((p) => p._id.startsWith("page-nb-"));
    expect(nbPages.length).toBeGreaterThanOrEqual(9);
    for (const page of nbPages) {
      const versions = versionsOf(page._id);
      expect({ id: page._id, langs: Object.keys(versions).sort() }).toEqual({
        id: page._id,
        langs: [...ALL_LOCALES].sort(),
      });
      for (const [lang, id] of Object.entries(versions)) {
        expect({ id, lang: byId.get(id)?.language }).toEqual({ id, lang });
      }
    }
  });

  it("links each language version once, with the language as key and existing targets", () => {
    for (const m of ofType("translation.metadata") as unknown as (SeedDoc & Metadata)[]) {
      const langs = m.translations.map((t) => t.language);
      expect(new Set(langs).size).toBe(langs.length);
      for (const t of m.translations) {
        expect(t._key).toBe(t.language);
        expect(byId.get(t.value._ref)?.language).toBe(t.language);
      }
    }
    expect(danglingRefs(docs)).toEqual([]);
  });

  it("copies tasks and contacts so «Les mer» and the contact cards work in every language", () => {
    const nb = byId.get("page-nb-klage") as SeedDoc;
    const de = byId.get("page-de-klage") as SeedDoc;
    expect(de.tasks).toEqual(nb.tasks);
    const keys = (doc: SeedDoc) => (doc.contacts as { _key: string }[]).map((c) => c._key);
    expect(keys(de)).toEqual(keys(nb));
    expect((de.contacts as { role: string }[])[0]?.role).toMatch(/Beschwerden/);
  });

  it("keeps titles, leads and contact texts within the schema limits", () => {
    for (const page of ofType("page")) {
      expect(String(page.title).length).toBeLessThanOrEqual(70);
      expect(String(page.lead ?? "").length).toBeLessThanOrEqual(300);
      for (const c of page.contacts as { role: string }[]) {
        expect({ id: page._id, length: c.role.length <= 300 }).toEqual({
          id: page._id,
          length: true,
        });
      }
    }
  });

  it("marks every translated page as a machine-made draft", () => {
    const translated = ofType("page").filter((p) => !isSourcePage(p));
    expect(translated).toHaveLength(39);
    for (const page of translated) {
      expect((page.source as { editorNote?: string }).editorNote).toMatch(/KI-oversatt/);
    }
  });

  it("has the fraud notice in all five languages", () => {
    const notices = ofType("notice").map((n) => n.language);
    expect(notices.sort()).toEqual([...ALL_LOCALES].sort());
    expect(Object.keys(versionsOf("notice-svindel-nb")).sort()).toEqual([...ALL_LOCALES].sort());
  });
});

/** A page built from content/autopass-no/*.json itself, not from i18n/pages. */
function isSourcePage(page: SeedDoc) {
  return page._id === "page-en-foreign-vehicles" || page._id.startsWith("page-nb-");
}

describe("glossary", () => {
  const glossary = loadI18n(CONTENT).glossary;
  const md = readFileSync(path.join(ROOT, "docs/oversettelse/ordliste.md"), "utf8");
  const tableRows = (heading: string) => {
    const section = md.split(/^## /m).find((s) => s.startsWith(heading)) ?? "";
    return section
      .split("\n")
      .filter((line) => line.startsWith("| ") && !line.startsWith("|---"))
      .slice(1)
      .map((line) =>
        line
          .slice(1, -1)
          .split("|")
          .map((cell) => cell.trim()),
      );
  };

  it("seeds one glossaryTerm per entry, with every language unless it is a name", () => {
    const terms = ofType("glossaryTerm");
    expect(terms).toHaveLength(glossary.length);
    for (const entry of glossary) {
      const doc = byId.get(`glossary-${glossaryIdPart(entry.nb)}`);
      expect(doc?.keep).toBe(entry.keep === true);
      expect(langsOf(doc?.term)).toEqual(entry.keep ? ["nb"] : [...ALL_LOCALES]);
    }
  });

  it("matches docs/oversettelse/ordliste.md", () => {
    const terms = glossary
      .filter((e) => !e.keep)
      .map((e) => [e.nb, e.en, e.es, e.de, e.pl].map((v) => v ?? ""));
    expect(tableRows("Termer").map((row) => row.slice(0, 5))).toEqual(terms);
    expect(tableRows("Oversettes ikke").map((row) => row[0])).toEqual(
      glossary.filter((e) => e.keep).map((e) => e.nb),
    );
  });

  it("lists the task slugs in ordliste.md as the seed builds them", () => {
    const rows = tableRows("URL-deler for oppgavene");
    expect(rows).toHaveLength(TASKS.length);
    const seeded = ofType("task").map((t) =>
      ALL_LOCALES.map((lang) => valueIn(t.slug, lang)).join(" "),
    );
    expect(rows.map((row) => row.slice(1).join(" ")).sort()).toEqual(seeded.sort());
  });
});
