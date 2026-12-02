import path from "node:path";
import { describe, expect, it } from "vitest";
// The seed builder is the closest thing to real content we have. Imported across packages on
// purpose: test-only, and it keeps the fixtures from drifting from what Sanity actually holds.
import { buildSeed } from "../../../tooling/scripts/sanity/build-seed";
import {
  applyFieldTranslations,
  BUILTIN_KEEP,
  buildDocumentTranslation,
  extractDocumentUnits,
  extractFieldUnits,
  getAtPath,
  isI18nArray,
  type Unit,
  validateBatch,
} from "../src";
import { encodeBlock, isBlock } from "../src/portable-text";
import { protect } from "../src/protect";
import { unprotect } from "../src/tags";

const FIELD_TYPES = new Set([
  "task",
  "actor",
  "fritakType",
  "rule",
  "home",
  "navigation",
  "settings",
]);
const DOC_TYPES = new Set(["page", "notice"]);

const { docs } = buildSeed(path.resolve(import.meta.dirname, "../../../content/autopass-no"));
const fieldDocs = docs.filter((d) => FIELD_TYPES.has(d._type));
const nbDocs = docs.filter((d) => DOC_TYPES.has(d._type) && d.language === "nb");

/** A copy of the document with every i18n item in one language removed. */
function withoutLanguage<T>(doc: T, language: string): T {
  return JSON.parse(JSON.stringify(doc), (_k, v) =>
    Array.isArray(v) ? v.filter((i) => !(i && i.language === language)) : v,
  );
}

const identity = (units: Unit[]) => new Map(units.map((u) => [u.id, u.text]));

/** Uppercase everything except tags and protected text: a translation that changes all words. */
function shout(text: string): string {
  return text
    .split(/(<k\d+>[\s\S]*?<\/k\d+>|<\/?m\d+>)/)
    .map((part, i) => (i % 2 ? part : part.toUpperCase()))
    .join("");
}

/** Blocks compared by their encoded form, so span keys and span splits do not matter. */
function normalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalize);
  if (isBlock(value)) {
    const { children: _c, ...rest } = value;
    return { ...rest, encoded: encodeBlock(value) };
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, normalize(v)]));
  }
  return value;
}

describe("seed data", () => {
  it("has documents of both i18n kinds", () => {
    expect(fieldDocs.length).toBeGreaterThan(20);
    expect(nbDocs.length).toBeGreaterThan(5);
  });
});

describe("field-level round trip", () => {
  it.each(fieldDocs.map((d) => [d._id, d] as const))("%s", (_id, seeded) => {
    // The seed carries Polish now; start from the document without it, so every pl item is ours.
    const doc = withoutLanguage(seeded, "pl");
    const units = extractFieldUnits(doc, { target: "pl" });
    expect(
      validateBatch(
        units,
        [...identity(units)].map(([id, text]) => ({ id, text })),
      ).issues,
    ).toEqual(new Map());

    const { doc: translated, patches } = applyFieldTranslations(doc, units, identity(units), "pl");
    expect(patches.length).toBe(units.length);
    for (const unit of units) {
      const array = getAtPath(translated, unit.path);
      if (!isI18nArray(array)) throw new Error("not an i18n array");
      const nb = array.find((i) => i.language === "nb")?.value;
      const pl = array.find((i) => i.language === "pl");
      expect(pl?._type).toBe(array.find((i) => i.language === "nb")?._type);
      expect(pl?.value).toBe(unit.kind === "slug" ? nb : String(nb).trim());
    }
    // Nothing but the i18n arrays changed: removing the pl items gives the original back.
    expect(withoutLanguage(translated, "pl")).toEqual(doc);
  });

  it("never extracts url values, references or ids", () => {
    const all = fieldDocs.flatMap((d) => extractFieldUnits(d, { target: "en" }));
    for (const unit of all) {
      expect(unit.id).not.toMatch(/(^|\.)(url|_ref|_id|actorId|engineTask|colorKey)\b/);
      expect(unprotect(unit.text)).not.toMatch(/^https?:\/\//);
    }
  });

  it("onlyMissing skips values that are already translated", () => {
    const doc = fieldDocs.find((d) => d._type === "task");
    if (!doc) throw new Error("no task");
    const units = extractFieldUnits(doc, { target: "en" });
    const { doc: once } = applyFieldTranslations(doc, units, identity(units), "en");
    expect(extractFieldUnits(once, { target: "en", onlyMissing: true })).toEqual([]);
    expect(extractFieldUnits(once, { target: "en" })).toHaveLength(units.length);
  });

  it("updates an existing translation in place", () => {
    const doc = fieldDocs.find((d) => d._type === "task");
    if (!doc) throw new Error("no task");
    const units = extractFieldUnits(doc, { target: "en" });
    const { doc: once } = applyFieldTranslations(doc, units, identity(units), "en");
    const { patches } = applyFieldTranslations(once, units, identity(units), "en");
    expect(patches.every((p) => "set" in p)).toBe(true);
  });
});

describe("document-level round trip", () => {
  it.each(nbDocs.map((d) => [d._id, d] as const))("%s", (_id, doc) => {
    const units = extractDocumentUnits(doc);
    expect(units.length).toBeGreaterThan(0);
    const translated = buildDocumentTranslation(doc, units, identity(units), "nb");

    const { _id: _, textLang: _t, ...expected } = doc;
    expect(normalize(translated)).toEqual(normalize(expected));
  });

  it("keeps links on the right words when every word changes", () => {
    const doc = nbDocs.find((d) => JSON.stringify(d).includes("handoffLink"));
    if (!doc) throw new Error("no page with handoff links");
    const units = extractDocumentUnits(doc);
    // What the route does: protect, «translate», validate against the protected source, unprotect.
    const keep = [...BUILTIN_KEEP, "Flyt", "AutoSync"];
    const sent = units.map((u) => ({ ...u, text: protect(u.text, keep) }));
    const answers = sent.map((u) => ({ id: u.id, text: shout(u.text) }));
    const { issues } = validateBatch(sent, answers);
    expect([...issues.values()].flatMap((i) => i.errors)).toEqual([]);
    const fake = new Map(answers.map((a) => [a.id, unprotect(a.text)]));
    expect([...fake.values()].join(" ")).toContain("AutoSync");

    const translated = buildDocumentTranslation(doc, units, fake, "en");
    expect(translated.language).toBe("en");
    expect(translated._id).toBeUndefined();

    for (const unit of units.filter((u) => u.kind === "rich")) {
      const before = getAtPath(doc, unit.path);
      const after = getAtPath(translated, unit.path);
      if (!isBlock(before) || !isBlock(after)) throw new Error("not a block");
      expect(after.markDefs).toEqual(before.markDefs);
      expect(encodeBlock(after)?.text).toBe(fake.get(unit.id));
    }
  });

  it("never extracts references, urls or editor notes", () => {
    const all = nbDocs.flatMap((d) => extractDocumentUnits(d));
    for (const unit of all) {
      expect(unit.id).not.toMatch(/(^|\.)(source|_ref|href|url|phone|email|language)\b/);
    }
  });
});
