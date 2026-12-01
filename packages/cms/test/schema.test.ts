import { describe, expect, it } from "vitest";
import { DOC_I18N_TYPES, FIELD_I18N_TYPES, filledLangs, pickLang } from "../src/languages";
import { documentTypes, schemaTypes } from "../src/schema";
import { HIDDEN_TYPES, PLACED_TYPES } from "../src/structure";
import { TASK_ICONS } from "../src/vocab";

type Field = { name: string; title?: string; description?: string; fields?: Field[] };
type TypeDef = { name: string; type: string; title?: string; fields?: Field[] };

describe("schema", () => {
  it("gives every document type a place in the Studio structure", () => {
    const unplaced = documentTypes
      .map((t) => t.name)
      .filter((name) => !PLACED_TYPES.has(name) && !HIDDEN_TYPES.has(name));
    expect(unplaced).toEqual([]);
  });

  it("has unique type names", () => {
    const names = schemaTypes.map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("gives every type and visible field a Norwegian title", () => {
    const missing: string[] = [];
    for (const type of schemaTypes as unknown as TypeDef[]) {
      if (!type.title) missing.push(type.name);
      for (const field of type.fields ?? []) {
        if (!field.title && field.name !== "language" && field.name !== "orderRank") {
          missing.push(`${type.name}.${field.name}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("assigns every document type exactly one i18n strategy", () => {
    const both = DOC_I18N_TYPES.filter((t) => (FIELD_I18N_TYPES as readonly string[]).includes(t));
    expect(both).toEqual([]);
    const all = new Set<string>([...DOC_I18N_TYPES, ...FIELD_I18N_TYPES]);
    expect(documentTypes.map((t) => t.name).filter((n) => !all.has(n))).toEqual([]);
  });

  it("only offers task icons the UI icon set can draw", () => {
    const ui = [
      "receipt",
      "tag",
      "wheelchair",
      "toll",
      "map-pin",
      "globe",
      "scale",
      "chat",
      "car",
      "truck",
      "coins",
    ];
    expect(TASK_ICONS.map((i) => i.value).filter((v) => !ui.includes(v))).toEqual([]);
  });
});

describe("languages", () => {
  const value = [
    { _key: "a", language: "nb", value: "Faktura" },
    { _key: "b", language: "en", value: "" },
  ];

  it("picks a language and falls back to nb", () => {
    expect(pickLang(value, "en")).toBe("");
    expect(pickLang(value, "de")).toBe("Faktura");
    expect(pickLang(undefined)).toBeUndefined();
  });

  it("counts only filled languages", () => {
    expect(filledLangs(value)).toEqual(["nb"]);
  });
});
