import { describe, expect, it } from "vitest";
import { fallbackLang, localePath, notFoundText, noticeToneLabels, t } from "@/lib/i18n";

describe("fallbackLang", () => {
  it("is undefined for every site language: each has its own interface strings", () => {
    for (const locale of ["nb", "en", "es", "de", "pl"]) {
      expect(fallbackLang(locale)).toBeUndefined();
    }
  });

  it("is nb for anything that is not a locale", () => {
    for (const locale of ["xx", "", "nn", "EN"]) expect(fallbackLang(locale)).toBe("nb");
  });

  it("agrees with t(): every locale gets its own strings, a non-locale gets bokmål", () => {
    expect(t("nb").menu).toBe("Meny");
    expect(t("en").menu).toBe("Menu");
    expect(t("es").menu).toBe("Menú");
    expect(t("de").menu).toBe("Menü");
    expect(t("pl").skip).toBe("Przejdź do treści głównej");
    expect(t("xx")).toBe(t("nb"));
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
