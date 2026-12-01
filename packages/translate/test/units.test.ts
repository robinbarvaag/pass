import { describe, expect, it } from "vitest";
import {
  buildGlossary,
  chunkUnits,
  languageName,
  type TranslateRequest,
  type TranslationProvider,
  toSlug,
  translateUnits,
  validateUnit,
  type WireUnit,
} from "../src";
import { decodeSpans, encodeBlock } from "../src/portable-text";
import { protect } from "../src/protect";
import { compareTags } from "../src/tags";

const rich = (text: string): WireUnit => ({ id: "x", kind: "rich", text });

describe("protect", () => {
  it("wraps names, urls, e-mail and phone numbers once", () => {
    const out = protect(
      "Kontakt AutoPASS Samvirke på post@autopass.no, ring 22 07 30 00 eller se https://www.vegvesen.no/fritak.",
      ["AutoPASS", "AutoPASS Samvirke"],
    );
    expect(out).toBe(
      "Kontakt <k0>AutoPASS Samvirke</k0> på <k1>post@autopass.no</k1>, ring <k2>22 07 30 00</k2> eller se <k3>https://www.vegvesen.no/fritak</k3>.",
    );
  });

  it("leaves mark tags and short numbers alone", () => {
    expect(protect("<m0>Betal</m0> innen 14 dager i 2026", [])).toBe(
      "<m0>Betal</m0> innen 14 dager i 2026",
    );
  });

  it("matches terms on word boundaries, case-sensitive", () => {
    expect(protect("AutoPASS-avtale og flyt i trafikken med Flyt", ["AutoPASS", "Flyt"])).toBe(
      "<k0>AutoPASS</k0>-avtale og flyt i trafikken med <k1>Flyt</k1>",
    );
  });
});

describe("compareTags", () => {
  const source = "Les <m0>vilkårene</m0> hos <k0>Ferde</k0>.";

  it("accepts moved tags", () => {
    expect(compareTags(source, "Bei <k0>Ferde</k0> die <m0>Bedingungen</m0> lesen.")).toEqual([]);
  });

  it("rejects missing, duplicated, nested and changed tags", () => {
    expect(compareTags(source, "Read the terms at <k0>Ferde</k0>.")).toContain(
      "<m0> skal forekomme én gang, fant 0",
    );
    expect(compareTags(source, "<m0>a</m0> <m0>b</m0> <k0>Ferde</k0>")).toContain(
      "<m0> skal forekomme én gang, fant 2",
    );
    expect(compareTags(source, "Read <m0>terms</m0> at <k0>Ferde AS</k0>.")).toContain(
      "Beskyttet tekst <k0> er endret: «Ferde AS»",
    );
    expect(compareTags("<m0>a</m0><m1>b</m1>", "<m0>a <m1>b</m1></m0>")).toContain(
      "<m1> ligger inne i <m0>",
    );
    expect(compareTags(source, "Read <m0>terms</m0> <m1>x</m1> <k0>Ferde</k0>")).toContain(
      "Ukjent tagg <m1>",
    );
  });
});

describe("portable text", () => {
  const block = {
    _type: "block" as const,
    _key: "b1",
    markDefs: [{ _key: "l1", _type: "link", href: "https://x.no" }],
    children: [
      { _type: "span", _key: "a", text: "Kontakt ", marks: [] },
      { _type: "span", _key: "b", text: "det ", marks: ["l1"] },
      { _type: "span", _key: "c", text: "utstederselskapet", marks: ["l1"] },
      { _type: "span", _key: "d", text: " ", marks: ["strong"] },
      { _type: "span", _key: "e", text: "du har ", marks: [] },
      { _type: "span", _key: "f", text: "avtale", marks: ["strong", "l1"] },
      { _type: "span", _key: "g", text: " med.", marks: [] },
    ],
  };

  it("merges spans with equal marks and drops marks on whitespace", () => {
    expect(encodeBlock(block)).toEqual({
      text: "Kontakt <m0>det utstederselskapet</m0> du har <m1>avtale</m1> med.",
      marks: [["l1"], ["strong", "l1"]],
    });
  });

  it("decodes tags back into spans with the original marks", () => {
    const spans = decodeSpans(
      "b1",
      "Contact <m0>the issuer</m0> you have an <m1>agreement</m1> with.",
      [["l1"], ["strong", "l1"]],
    );
    expect(spans.map((s) => [s.text, s.marks])).toEqual([
      ["Contact ", []],
      ["the issuer", ["l1"]],
      [" you have an ", []],
      ["agreement", ["strong", "l1"]],
      [" with.", []],
    ]);
    expect(new Set(spans.map((s) => s._key)).size).toBe(spans.length);
  });

  it("refuses source text that looks like a tag", () => {
    const bad = { ...block, children: [{ _type: "span", _key: "a", text: "<m0>", marks: [] }] };
    expect(() => encodeBlock(bad)).toThrow(/ligner en tagg/);
  });
});

describe("validateUnit", () => {
  it("warns on glossary misses and large length changes", () => {
    const glossary = buildGlossary({
      terms: [
        { source: "brikke", target: "tag" },
        { source: "rabatt", target: "discount" },
      ],
    });
    const result = validateUnit(
      rich("Du må ha en gyldig brikke fra et utstederselskap for å få rabatt."),
      "You need a valid chip.",
      glossary,
    );
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual(
      expect.arrayContaining([
        "Ordliste: «brikke» skal være «tag»",
        "Ordliste: «rabatt» skal være «discount»",
        expect.stringMatching(/^Lengden avviker/),
      ]),
    );
  });

  it("errors on empty text", () => {
    expect(validateUnit(rich("Hei"), "  ").errors).toContain("Tom oversettelse");
  });
});

describe("toSlug", () => {
  it.each([
    ["Fritak for bompenger", "fritak-for-bompenger"],
    ["Øresund og Blåbær", "oresund-og-blabaer"],
    ["Exención de peaje", "exencion-de-peaje"],
    ["Mautbefreiung für Großfahrzeuge", "mautbefreiung-fur-grossfahrzeuge"],
    ["Zwolnienie z opłat – Łódź", "zwolnienie-z-oplat-lodz"],
    ["kontakt-et-utstederselskap", "kontakt-et-utstederselskap"],
  ])("%s → %s", (input, expected) => {
    expect(toSlug(input)).toBe(expected);
  });
});

describe("chunkUnits", () => {
  it("splits on the character budget without splitting units", () => {
    const units = Array.from({ length: 5 }, (_, i) => ({ ...rich("x".repeat(40)), id: `u${i}` }));
    expect(chunkUnits(units, 100).map((c) => c.length)).toEqual([2, 2, 1]);
  });
});

describe("translateUnits", () => {
  const units: WireUnit[] = [
    { id: "title", kind: "plain", text: "Betal AutoPASS-faktura" },
    { id: "body", kind: "rich", text: "Les <m0>vilkårene</m0>." },
  ];

  const glossary = buildGlossary();

  function provider(
    replies: Record<string, string>[],
  ): TranslationProvider & { calls: string[][]; sent: string[] } {
    const calls: string[][] = [];
    const sent: string[] = [];
    return {
      name: "fake",
      calls,
      sent,
      async translate(request: TranslateRequest) {
        calls.push(request.units.map((u) => u.id));
        sent.push(...request.units.map((u) => u.text));
        const reply = replies[calls.length - 1] ?? {};
        return {
          model: "fake-1",
          units: request.units.flatMap((u) =>
            reply[u.id] === undefined ? [] : [{ id: u.id, text: reply[u.id] as string }],
          ),
          usage: { inputTokens: 10, outputTokens: 5, cacheReadTokens: 0, cacheWriteTokens: 0 },
        };
      },
    };
  }

  it("retries only the units that failed validation", async () => {
    const fake = provider([
      { title: "Pay the <k0>AutoPASS</k0> invoice", body: "Read the terms." },
      { body: "Read the <m0>terms</m0>." },
    ]);
    const result = await translateUnits(fake, { target: "en", units }, { glossary });
    expect(fake.calls).toEqual([["title", "body"], ["body"]]);
    expect(fake.sent[0]).toContain("Betal <k0>AutoPASS</k0>-faktura");
    // Protection is removed before the result leaves the route; mark tags stay.
    expect(result.translations).toEqual({
      title: "Pay the AutoPASS invoice",
      body: "Read the <m0>terms</m0>.",
    });
    expect(result.issues).toEqual({});
    expect(result.usage.inputTokens).toBe(20);
  });

  it("reports units that still fail instead of returning them", async () => {
    const fake = provider([{ title: "Pay the invoice" }, { title: "Pay the invoice" }]);
    const result = await translateUnits(fake, { target: "en", units }, { glossary });
    expect(result.translations).toEqual({});
    expect(result.issues.title?.errors[0]).toMatch(/AutoPASS/);
    expect(result.issues.body?.errors).toEqual(["Mangler i svaret"]);
  });
});

describe("translateUnits input checks", () => {
  it("rejects source text that already contains our tags, without calling the model", async () => {
    let called = false;
    const fake: TranslationProvider = {
      name: "fake",
      async translate() {
        called = true;
        throw new Error("should not be called");
      },
    };
    const result = await translateUnits(
      fake,
      { target: "en", units: [{ id: "t", kind: "plain", text: "Se <m0>her</m0>" }] },
      { glossary: buildGlossary() },
    );
    expect(called).toBe(false);
    expect(result.issues.t?.errors[0]).toMatch(/ligner en tagg/);
  });
});

describe("buildGlossary", () => {
  it("merges built-in names, actor names and Sanity terms; drops blanks", () => {
    const glossary = buildGlossary({
      keep: ["Ferde", " ", null, "Ferde"],
      terms: [
        { source: "brikke", target: "tag", note: "never chip" },
        { source: "bomstasjon", target: "" },
        { source: "Vegamot", keep: true },
        { source: "  ", target: "x" },
      ],
      languageNote: "  Address the reader as Sie. ",
    });
    expect(glossary.keep).toEqual([
      "AutoPASS Samvirke",
      "AutoPASS",
      "autopass.no",
      "Ferde",
      "Vegamot",
    ]);
    expect(glossary.terms).toEqual([{ source: "brikke", target: "tag", note: "never chip" }]);
    expect(glossary.languageNote).toBe("Address the reader as Sie.");
  });
});

describe("languageName", () => {
  it.each([
    ["en", "English"],
    ["pl", "Polish"],
    ["uk", "Ukrainian"],
    ["lt", "Lithuanian"],
  ])("%s → %s", (code, name) => {
    expect(languageName(code)).toBe(name);
  });
});
