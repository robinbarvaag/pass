import { LOCALES } from "@autopass/cms/languages";
import type { AppliedRule, RuleCode } from "@autopass/toll-engine";
import { describe, expect, it } from "vitest";
import {
  REGION_MAP_STRINGS,
  regionMapStrings,
} from "@/app/(site)/[locale]/bompengeselskap-kart/strings";
import { SEARCH_STRINGS } from "@/app/(site)/[locale]/sok/strings";
import { ASSISTANT_LABELS, SEE_ANSWER } from "@/assistant/strings";
import { CALCULATOR_STRINGS, CHIP_CODES, calculatorStrings, chipText } from "@/calculator/strings";
import { FLOW_STRINGS, flowStrings } from "@/flows/strings";
import { UI_STRINGS } from "@/lib/i18n";
import { plPlural } from "@/lib/plural";

// Every interface string table has all five site languages and, in each, every key nb has
// (TypeScript enforces the same; this also catches optional keys and array lengths).

type Shape = string | Shape[] | { [key: string]: Shape };

/** The structure of a table: «string» / «function» leaves, arrays by length, objects by key. */
function shape(value: unknown): Shape {
  if (typeof value === "string") return value.trim() ? "string" : "empty string";
  if (typeof value === "function") return "function";
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, shape((value as Record<string, unknown>)[key])]),
    );
  }
  return typeof value;
}

/** Every string leaf, with its path. */
function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => leaves(v, `${path}[${i}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  }
  return [];
}

const TABLES: Record<string, Record<string, unknown>> = {
  "lib/i18n UI_STRINGS": UI_STRINGS,
  "flows FLOW_STRINGS": FLOW_STRINGS,
  "calculator CALCULATOR_STRINGS": CALCULATOR_STRINGS,
  "bompengeselskap-kart REGION_MAP_STRINGS": REGION_MAP_STRINGS,
  "sok SEARCH_STRINGS": SEARCH_STRINGS,
  "assistant ASSISTANT_LABELS": ASSISTANT_LABELS,
  "assistant SEE_ANSWER": SEE_ANSWER,
};

describe("interface string tables", () => {
  for (const [name, table] of Object.entries(TABLES)) {
    describe(name, () => {
      it("has exactly the five site languages", () => {
        expect(Object.keys(table).sort()).toEqual([...LOCALES].sort());
      });

      for (const locale of LOCALES) {
        it(`${locale} has every key nb has, and no empty strings`, () => {
          expect(shape(table[locale])).toEqual(shape(table.nb));
        });
      }

      it("es, de and pl are translated, not copies of nb", () => {
        const nb = new Map(leaves(table.nb));
        for (const locale of ["es", "de", "pl"]) {
          const own = leaves(table[locale]);
          const same = own.filter(([path, text]) => nb.get(path) === text);
          // Names, numbers and a few words («Telefon», «Menu») may be equal; most must not.
          expect(same.length, `${locale}: ${same.map(([p]) => p).join(", ")}`).toBeLessThan(
            Math.max(2, own.length * 0.15),
          );
        }
      });
    });
  }
});

const rule = (code: RuleCode, params: AppliedRule["params"] = {}): AppliedRule => ({
  code,
  chip: "bokmål",
  text: "bokmål",
  assumption: false,
  params,
});

const SAMPLE_PARAMS: Partial<Record<RuleCode, AppliedRule["params"]>> = {
  ZERO_EMISSION: { fuel: "el", share: 50, ore: 1900 },
  ZERO_EMISSION_TARIFF: { fuel: "hydrogen", ore: 1900 },
  AGREEMENT_DISCOUNT: { percent: 20, beforeOre: 4000, afterOre: 3200 },
};

describe("calculator rule texts", () => {
  it("words every chip and every «Slik regnet vi» rule in every language", () => {
    const codes = Object.keys(CALCULATOR_STRINGS.nb.ruleSummary) as RuleCode[];
    for (const locale of LOCALES) {
      const s = CALCULATOR_STRINGS[locale];
      expect(Object.keys(s.ruleSummary).sort()).toEqual([...codes].sort());
      expect(s.general).toHaveLength(CALCULATOR_STRINGS.nb.general.length);
      for (const code of CHIP_CODES) {
        const text = chipText(s, rule(code, SAMPLE_PARAMS[code]));
        expect(text, `${locale} ${code}`).toBeTruthy();
        expect(text, `${locale} ${code}`).not.toBe("bokmål");
      }
    }
  });

  it("gives the bokmål chips the engine's own words", () => {
    const nb = CALCULATOR_STRINGS.nb;
    expect(chipText(nb, rule("ZERO_EMISSION", SAMPLE_PARAMS.ZERO_EMISSION))).toBe("Elbil −50 %");
    expect(chipText(nb, rule("AGREEMENT_DISCOUNT", SAMPLE_PARAMS.AGREEMENT_DISCOUNT))).toBe(
      "20 % brikkerabatt",
    );
  });

  it("puts the fuel in the chip in each language", () => {
    const params = SAMPLE_PARAMS.ZERO_EMISSION_TARIFF;
    expect(chipText(CALCULATOR_STRINGS.de, rule("ZERO_EMISSION_TARIFF", params))).toBe(
      "Wasserstoffauto-Tarif",
    );
    expect(chipText(CALCULATOR_STRINGS.en, rule("ZERO_EMISSION_TARIFF", params))).toBe(
      "Hydrogen tariff",
    );
  });

  it("has no chip for a rule without one", () => {
    const { chip: _chip, ...withoutChip } = rule("ROUNDING");
    expect(chipText(CALCULATOR_STRINGS.pl, withoutChip)).toBe(undefined);
  });
});

describe("page strings never fall back for a site language", () => {
  it("returns the locale's own strings without a lang mark", () => {
    for (const locale of LOCALES) {
      expect(calculatorStrings(locale)).toEqual({ s: CALCULATOR_STRINGS[locale] });
      expect(regionMapStrings(locale)).toEqual({ s: REGION_MAP_STRINGS[locale] });
      expect(flowStrings(locale)).toEqual({ s: FLOW_STRINGS[locale], lang: locale });
    }
  });

  it("falls back to nb, marked, for anything that is not a locale", () => {
    expect(calculatorStrings("xx")).toEqual({ s: CALCULATOR_STRINGS.nb, lang: "nb" });
    expect(regionMapStrings("xx")).toEqual({ s: REGION_MAP_STRINGS.nb, lang: "nb" });
    expect(flowStrings("xx")).toEqual({ s: FLOW_STRINGS.nb, lang: "nb" });
  });
});

describe("plPlural", () => {
  it("uses the Polish forms for 1, 2–4 and 5+ (12–14 take the many form)", () => {
    const bramki = (n: number) => plPlural(n, "bramka", "bramki", "bramek");
    expect(bramki(1)).toBe("1 bramka");
    expect(bramki(3)).toBe("3 bramki");
    expect(bramki(5)).toBe("5 bramek");
    expect(bramki(12)).toBe("12 bramek");
    expect(bramki(22)).toBe("22 bramki");
    expect(bramki(0)).toBe("0 bramek");
  });
});
