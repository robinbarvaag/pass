import { describe, expect, it } from "vitest";
import { fallbackLang, localePath, notFoundText, noticeToneLabels, t } from "@/lib/i18n";

describe("fallbackLang", () => {
  it("is undefined where the interface strings are translated", () => {
    expect(fallbackLang("nb")).toBeUndefined();
    expect(fallbackLang("en")).toBeUndefined();
  });

  it("is nb where they fall back, and for anything that is not a locale", () => {
    for (const locale of ["es", "de", "pl", "xx", ""]) expect(fallbackLang(locale)).toBe("nb");
  });

  it("agrees with t(): a fallback locale gets the bokmål strings", () => {
    expect(t("de").menu).toBe(t("nb").menu);
    expect(t("en").menu).not.toBe(t("nb").menu);
  });
});

describe("localePath", () => {
  it("puts nb at the root, without a prefix", () => {
    expect(localePath("nb")).toBe("/");
    expect(localePath("nb", "faktura")).toBe("/faktura");
    expect(localePath("nb", "/faktura")).toBe("/faktura");
  });

  it("prefixes every other locale", () => {
    expect(localePath("en")).toBe("/en");
    expect(localePath("en", "invoice")).toBe("/en/invoice");
    expect(localePath("de", "//rechnung")).toBe("/de/rechnung");
  });
});

describe("texts written in every language", () => {
  it("gives notice tones and the 404 in the page language, nb otherwise", () => {
    expect(noticeToneLabels("de").warning).toBe("Warnung:");
    expect(noticeToneLabels("xx")).toEqual(noticeToneLabels("nb"));
    expect(notFoundText("pl").title).toBe("Nie znaleźliśmy strony");
    expect(notFoundText("nope")).toEqual(notFoundText("nb"));
  });
});
