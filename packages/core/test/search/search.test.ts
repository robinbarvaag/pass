import { describe, expect, it } from "vitest";
import {
  classifyQuery,
  makeSnippet,
  normalizeQuery,
  queryTerms,
  rankDocuments,
  type SearchDocument,
} from "../../src/search";

describe("normalizeQuery", () => {
  it("trims, lowercases, strips punctuation and collapses spaces", () => {
    expect(normalizeQuery("  Hvordan   KLAGE på fakturaen?! ")).toBe("hvordan klage på fakturaen");
  });

  it("keeps æ, ø, å and other letters", () => {
    expect(normalizeQuery("Bømlo, Ålesund – Ærøy; Gebühr")).toBe("bømlo ålesund ærøy gebühr");
  });

  it("drops apostrophes without splitting the word", () => {
    expect(normalizeQuery("driver's licence")).toBe("drivers licence");
  });
});

describe("classifyQuery", () => {
  it.each([
    [undefined, "empty"],
    ["", "empty"],
    ["   ", "empty"],
    ["?!", "empty"],
  ])("%j is empty", (raw, kind) => {
    expect(classifyQuery(raw).kind).toBe(kind);
  });

  it.each(["5003", " 5003 ", "postnummer 5003", "Postnr. 0150"])("%s is a postcode", (raw) => {
    const result = classifyQuery(raw);
    expect(result.kind).toBe("postcode");
    expect(result).toEqual({ kind: "postcode", postcode: raw.match(/\d{4}/)?.[0] });
  });

  it.each([
    ["12345678901", "fodselsnummer"],
    ["010190 12345", "fodselsnummer"],
    ["faktura 01019012345", "fodselsnummer"],
    ["AB12345", "plate"],
    ["ab 1234", "plate"],
    ["faktura for EL-12345", "plate"],
    ["ola@example.no", "email"],
    ["912 34 567", "number"],
    ["+47 91234567", "number"],
    ["kid 1234567890123", "number"],
  ])("%s looks like personal data (%s)", (raw, reason) => {
    expect(classifyQuery(raw)).toEqual({ kind: "personal", reason });
  });

  it.each(["faktura", "e18", "rv 4", "fritak 2025", "bomstasjon 123", "12345"])(
    "%s is a text query",
    (raw) => {
      expect(classifyQuery(raw).kind).toBe("text");
    },
  );
});

describe("queryTerms", () => {
  it("drops stopwords but keeps a query of only stopwords", () => {
    expect(queryTerms("jeg har fått en faktura").map((t) => t.token)).toEqual(["faktura"]);
    expect(queryTerms("hva er det").map((t) => t.token)).toEqual(["hva", "er", "det"]);
  });

  it("adds stems and synonyms with lower weight", () => {
    const [term] = queryTerms("leiebilen");
    const words = new Map(term?.alternatives.map((a) => [a.word, a.factor]));
    expect(words.get("leiebilen")).toBe(1);
    expect(words.get("leiebil")).toBe(0.9);
    expect(words.get("utleiebil")).toBe(0.8);
  });
});

const docs: SearchDocument[] = [
  {
    id: "task-faktura",
    title: "Jeg har fått en faktura",
    synonyms: ["bompengeregning", "giro"],
    summary: "Finn ut hvem som sendte den.",
  },
  {
    id: "task-fritak",
    title: "Søk fritak",
    summary: "For forflytningshemmede og andre.",
  },
  {
    id: "page-betaling",
    title: "Betaling",
    summary: "Slik betaler du.",
    headings: ["Betal fakturaen"],
    body: "Du kan betale fakturaen i nettbanken.",
  },
  {
    id: "page-leiebil",
    title: "Utenlandske kjøretøy",
    body: "Har du leid en utleiebil i Norge, kommer fakturaen fra utleieselskapet.",
  },
  {
    id: "page-eierskifte",
    title: "Eierskifte på bil",
    body: "Når du har solgt bilen, følger ikke brikken med.",
  },
];

const ids = (query: string) => rankDocuments(query, docs).map((h) => h.doc.id);

describe("rankDocuments", () => {
  it("puts the title match before body matches", () => {
    expect(ids("faktura")[0]).toBe("task-faktura");
    expect(ids("faktura")).toEqual(
      expect.arrayContaining(["task-faktura", "page-betaling", "page-leiebil"]),
    );
  });

  it("ranks an exact phrase in the title above all-words matches", () => {
    const hits = rankDocuments("fått en faktura", docs);
    expect(hits[0]?.doc.id).toBe("task-faktura");
    expect(hits[0]?.match).toBe("phrase");
  });

  it("finds documents through editor synonyms", () => {
    expect(ids("giro")[0]).toBe("task-faktura");
  });

  it("finds documents through the built-in synonym groups", () => {
    expect(ids("leiebil")).toContain("page-leiebil");
    expect(ids("invoice")[0]).toBe("task-faktura");
  });

  it("matches prefixes and compounds", () => {
    expect(ids("forflytning")).toEqual(["task-fritak"]);
    expect(ids("eier")).toEqual(["page-eierskifte"]);
  });

  it("never matches a synonym inside another word", () => {
    const ferry: SearchDocument = { id: "ferje", title: "Ferje", body: "Kjøp ferjebillett." };
    expect(rankDocuments("invoice", [ferry])).toEqual([]);
    expect(rankDocuments("billett", [ferry]).map((h) => h.doc.id)).toEqual(["ferje"]);
  });

  it("ranks documents with every word above those with some", () => {
    const hits = rankDocuments("betale faktura nettbanken", docs);
    expect(hits[0]?.doc.id).toBe("page-betaling");
    expect(hits[0]?.match).toBe("all");
  });

  it("returns nothing for words that are not there", () => {
    expect(rankDocuments("flyreise", docs)).toEqual([]);
    expect(rankDocuments("", docs)).toEqual([]);
  });

  it("is deterministic and respects the limit", () => {
    const first = rankDocuments("faktura", docs);
    expect(rankDocuments("faktura", [...docs].reverse())).toEqual(first);
    expect(rankDocuments("faktura", docs, { limit: 1 })).toHaveLength(1);
  });
});

describe("makeSnippet", () => {
  const text = `${"Innledning om bompenger i Norge. ".repeat(8)}Fritak gis til forflytningshemmede som har parkeringskort. ${"Mer tekst om andre ting. ".repeat(8)}`;

  it("returns short text as it is", () => {
    expect(makeSnippet("  Kort   tekst ", "fritak")).toBe("Kort tekst");
  });

  it("cuts around the first match at word boundaries", () => {
    const snippet = makeSnippet(text, "fritak", { maxLength: 80 });
    expect(snippet.startsWith("…")).toBe(true);
    expect(snippet.endsWith("…")).toBe(true);
    expect(snippet).toContain("Fritak gis");
    expect(snippet.length).toBeLessThanOrEqual(82);
  });

  it("prefers a word that starts with the query over a synonym inside another word", () => {
    const long = `${"Ferjebillett og bompenger. ".repeat(6)}Fakturaen kommer i posten. ${"Mer tekst. ".repeat(10)}`;
    const snippet = makeSnippet(long, "invoice", { maxLength: 60 });
    expect(snippet).toContain("Fakturaen kommer");
  });

  it("falls back to the start without a match", () => {
    expect(makeSnippet(text, "flyreise", { maxLength: 40 }).startsWith("Innledning")).toBe(true);
  });
});
