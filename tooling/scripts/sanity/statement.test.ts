import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildSeed, danglingRefs } from "./build-seed";
import type { Block } from "./markdown";
import {
  buildStatementDocs,
  buildStatementPages,
  buildTranslationMetadata,
  FOOTER_GROUP_KEY,
  FOOTER_LINK_KEY,
  missingTranslationEntries,
  navigationPatchOps,
  planNavigationChange,
  STATEMENT_DEPENDENCIES,
  STATEMENT_IDS,
} from "./statement";

const CONTENT = path.resolve(import.meta.dirname, "../../../content/autopass-no");
const seed = buildSeed(CONTENT).docs;
const pages = buildStatementPages();
const [nb, en, es, de, pl] = pages;
const LANGS = ["nb", "en", "es", "de", "pl"] as const;

const bodyOf = (doc: unknown) => (doc as { body: Block[] }).body;
const textOf = (doc: unknown) =>
  bodyOf(doc)
    .flatMap((b) => b.children.map((c) => c.text))
    .join(" ");
const marksOf = (doc: unknown) => bodyOf(doc).flatMap((b) => b.markDefs);

describe("buildStatementPages", () => {
  it("builds a nb and an en page with public, unused ids and slugs", () => {
    expect(nb).toMatchObject({
      _id: "page-nb-tilgjengelighetserklaering",
      _type: "page",
      language: "nb",
      textLang: "nb",
      slug: { _type: "slug", current: "tilgjengelighetserklaering" },
      reviewedAt: "2026-12-02",
    });
    expect(en).toMatchObject({
      _id: "page-en-tilgjengelighetserklaering",
      language: "en",
      slug: { current: "accessibility-statement" },
      reviewedAt: "2026-12-02",
    });
    expect(en).not.toHaveProperty("textLang");
    expect([es, de, pl].map((p) => p?.language)).toEqual(["es", "de", "pl"]);
    expect([es, de, pl].map((p) => (p?.slug as { current: string } | undefined)?.current)).toEqual([
      "declaracion-de-accesibilidad",
      "erklaerung-zur-barrierefreiheit",
      "deklaracja-dostepnosci",
    ]);
    const ids = buildStatementDocs().map((d) => d._id);
    expect(ids.filter((id) => !/^[a-z0-9-]+$/.test(id))).toEqual([]);
    const seedIds = new Set(seed.map((d) => d._id));
    expect(ids.filter((id) => seedIds.has(id))).toEqual([]);
    // Slugs are unique per language: no seeded page or task uses a statement slug.
    for (const page of pages) {
      const lang = page.language;
      const slug = (page.slug as { current: string }).current;
      const taken = seed.filter(
        (d) =>
          (d._type === "page" &&
            d.language === lang &&
            (d.slug as { current: string }).current === slug) ||
          (d._type === "task" &&
            (d.slug as { language: string; value: string }[]).some(
              (s) => s.language === lang && s.value === slug,
            )),
      );
      expect(taken).toEqual([]);
    }
  });

  it("keeps titles and leads within the schema limits", () => {
    for (const page of pages) {
      expect(String(page.title).length).toBeLessThanOrEqual(70);
      expect(String(page.lead).length).toBeLessThanOrEqual(300);
    }
  });

  it("has the model statement's sections in every language, without repeated h2s", () => {
    expect(pages).toHaveLength(5);
    for (const page of pages) {
      const h2 = bodyOf(page).filter((b) => b.style === "h2");
      expect(h2).toHaveLength(7);
      const texts = h2.map((b) => b.children[0]?.text);
      expect(new Set(texts).size).toBe(texts.length);
      expect(bodyOf(page)[0]?.style).toBe("h2");
    }
    expect(textOf(nb)).toContain("delvis i samsvar");
    expect(textOf(nb)).toContain("WCAG 2.1");
    expect(textOf(en)).toContain("partially compliant");
    expect(textOf(es)).toContain("cumple parcialmente");
    expect(textOf(de)).toContain("teilweise konform");
    expect(textOf(pl)).toContain("częściowo zgodna");
  });

  it("says in every language that es, de and pl are machine translated and not reviewed", () => {
    expect(textOf(nb)).toMatch(/spansk, tysk og polsk er ikke kvalitetssikret/);
    expect(textOf(es)).toMatch(/con IA y todavía no se han revisado/);
    expect(textOf(de)).toMatch(/mit KI erstellt und noch nicht geprüft/);
    expect(textOf(pl)).toMatch(/przez SI i nie zostały jeszcze sprawdzone/);
  });

  it("lists the known issues as bullets", () => {
    for (const page of pages) {
      expect(bodyOf(page).filter((b) => b.listItem === "bullet").length).toBeGreaterThanOrEqual(8);
    }
  });

  it("links to the contact task internally and to uustatus.no externally", () => {
    for (const page of pages) {
      const marks = marksOf(page);
      expect(marks).toContainEqual(
        expect.objectContaining({
          _type: "internalLink",
          reference: { _type: "reference", _ref: "task-kontakt" },
        }),
      );
      expect(marks).toContainEqual(
        expect.objectContaining({ _type: "link", href: "https://www.uustatus.no" }),
      );
    }
  });

  it("invents no e-mail addresses or phone numbers", () => {
    for (const page of pages) {
      const text = JSON.stringify(page);
      expect(text).not.toMatch(/mailto:|tel:|@[a-z]+\./i);
      expect(text).not.toMatch(/\b\d{8}\b|\+47/);
    }
  });

  it("uses unique block and span keys, so a re-run is identical", () => {
    for (const page of pages) {
      const keys = bodyOf(page).map((b) => b._key);
      expect(new Set(keys).size).toBe(keys.length);
    }
    expect(buildStatementPages()).toEqual(pages);
  });

  it("only references documents the seed creates, and declares them as dependencies", () => {
    expect(danglingRefs([...seed, ...buildStatementDocs()])).toEqual([]);
    const refs = JSON.stringify(pages).match(/"_ref":"([^"]+)"/g) ?? [];
    const targets = new Set(refs.map((r) => r.slice(8, -1)));
    expect([...targets].sort()).toEqual([...STATEMENT_DEPENDENCIES].sort());
  });
});

describe("buildTranslationMetadata", () => {
  it("links all five languages the way the document-internationalization plugin does", () => {
    expect(buildTranslationMetadata()).toEqual({
      _id: STATEMENT_IDS.metadata,
      _type: "translation.metadata",
      schemaTypes: ["page"],
      translations: LANGS.map((language) => ({
        _key: language,
        _type: "internationalizedArrayReferenceValue",
        language,
        value: { _type: "reference", _ref: STATEMENT_IDS[language] },
      })),
    });
  });

  it("comes after the pages it references", () => {
    expect(buildStatementDocs().map((d) => d._type)).toEqual([
      ...LANGS.map(() => "page"),
      "translation.metadata",
    ]);
  });
});

describe("missingTranslationEntries", () => {
  it("adds es, de and pl to metadata an older run wrote with nb and en", () => {
    const older = { translations: [{ _key: "nb", language: "nb" }, { language: "en" }] };
    expect(missingTranslationEntries(older).map((t) => t._key)).toEqual(["es", "de", "pl"]);
    expect(missingTranslationEntries(older)[0]).toEqual({
      _key: "es",
      _type: "internationalizedArrayReferenceValue",
      language: "es",
      value: { _type: "reference", _ref: STATEMENT_IDS.es },
    });
  });

  it("adds nothing when every language is linked, whatever the keys", () => {
    const full = { translations: LANGS.map((language, n) => ({ _key: `k${n}`, language })) };
    expect(missingTranslationEntries(full)).toEqual([]);
    expect(missingTranslationEntries(null)).toHaveLength(5);
  });
});

describe("planNavigationChange", () => {
  type Nav = NonNullable<Parameters<typeof planNavigationChange>[0]>;
  const seedNav = seed.find((d) => d._id === "navigation") as Nav;

  it("has nothing to add to the seeded navigation, so seed --apply keeps the link", () => {
    expect(planNavigationChange(seedNav)).toBeNull();
  });

  it("adds a new «Om nettstedet» group after the existing footer groups", () => {
    // A navigation written before the seed carried the statement link.
    const older = {
      ...seedNav,
      footer: (seedNav.footer ?? []).filter((g) => g._key !== FOOTER_GROUP_KEY),
    };
    const change = planNavigationChange(older);
    expect(change).toMatchObject({
      kind: "add-group",
      group: {
        _key: FOOTER_GROUP_KEY,
        _type: "navGroup",
        groupId: "om-nettstedet",
        label: [
          { language: "nb", value: "Om nettstedet" },
          { language: "en", value: "About this website" },
          { language: "es", value: "Sobre este sitio web" },
          { language: "de", value: "Über diese Website" },
          { language: "pl", value: "O tej stronie" },
        ],
        links: [
          {
            _key: FOOTER_LINK_KEY,
            _type: "navLink",
            target: { _type: "reference", _ref: STATEMENT_IDS.nb },
            label: [
              { language: "nb", value: "Tilgjengelighetserklæring" },
              { language: "en", value: "Accessibility statement" },
              { language: "es", value: "Declaración de accesibilidad" },
              { language: "de", value: "Erklärung zur Barrierefreiheit" },
              { language: "pl", value: "Deklaracja dostępności" },
            ],
          },
        ],
      },
    });
    expect(change && navigationPatchOps(change)).toEqual({
      setIfMissing: { footer: [] },
      insert: { after: "footer[-1]", items: [expect.objectContaining({ _key: FOOTER_GROUP_KEY })] },
    });
  });

  it("adds only the link when an editor kept the group but removed the link", () => {
    const change = planNavigationChange({ footer: [{ _key: FOOTER_GROUP_KEY, links: [] }] });
    expect(change).toMatchObject({ kind: "add-link", groupKey: FOOTER_GROUP_KEY });
    expect(change && navigationPatchOps(change)).toEqual({
      setIfMissing: { 'footer[_key=="om-nettstedet"].links': [] },
      insert: {
        after: 'footer[_key=="om-nettstedet"].links[-1]',
        items: [expect.objectContaining({ _key: FOOTER_LINK_KEY })],
      },
    });
  });

  it("does nothing when the link is already in any footer group (idempotent)", () => {
    expect(
      planNavigationChange({ footer: [{ _key: "f0", links: [{ _key: FOOTER_LINK_KEY }] }] }),
    ).toBeNull();
  });

  it("handles a navigation document without a footer", () => {
    expect(planNavigationChange({})).toMatchObject({ kind: "add-group" });
    expect(planNavigationChange(null)).toMatchObject({ kind: "add-group" });
  });
});
