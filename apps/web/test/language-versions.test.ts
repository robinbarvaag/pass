import { describe, expect, it } from "vitest";
import { buildLanguageVersions, languageHrefs, visiblePath } from "@/lib/language-versions";

const data = {
  pages: [
    {
      slug: "tilgjengelighetserklaering",
      lang: "nb",
      versions: [
        { lang: "nb", slug: "tilgjengelighetserklaering" },
        { lang: "en", slug: "accessibility-statement" },
        // Translation not published yet: no slug.
        { lang: "pl", slug: null },
      ],
    },
    {
      slug: "accessibility-statement",
      lang: "en",
      versions: [
        { lang: "nb", slug: "tilgjengelighetserklaering" },
        { lang: "en", slug: "accessibility-statement" },
      ],
    },
    { slug: "betaling", lang: "nb", versions: null },
  ],
  tasks: [
    {
      slugs: [
        { lang: "nb", slug: "faktura" },
        { lang: "en", slug: "invoice" },
      ],
    },
  ],
};

describe("visiblePath", () => {
  it("maps the server's rewritten bokmål path to the URL the visitor sees", () => {
    expect(visiblePath("/nb/faktura")).toBe("/faktura");
    expect(visiblePath("/nb")).toBe("/");
    expect(visiblePath("/faktura/")).toBe("/faktura");
    expect(visiblePath("/en/invoice")).toBe("/en/invoice");
    expect(visiblePath(null)).toBe("/");
  });
});

describe("languageHrefs", () => {
  const versions = buildLanguageVersions(data);

  it("keeps a translated page in every language it exists in", () => {
    const hrefs = languageHrefs(versions, "/nb/tilgjengelighetserklaering");
    expect(hrefs.nb).toBe("/tilgjengelighetserklaering");
    expect(hrefs.en).toBe("/en/accessibility-statement");
    // Unpublished or missing translations fall back to that language's home page.
    expect(hrefs.pl).toBe("/pl");
    expect(languageHrefs(versions, "/en/accessibility-statement").nb).toBe(
      "/tilgjengelighetserklaering",
    );
  });

  it("follows a task's slug per language", () => {
    expect(languageHrefs(versions, "/faktura").en).toBe("/en/invoice");
    expect(languageHrefs(versions, "/en/invoice").nb).toBe("/faktura");
    expect(languageHrefs(versions, "/en/invoice").de).toBe("/de");
  });

  it("links home pages and search to each other", () => {
    expect(languageHrefs(versions, "/pl")).toEqual({
      nb: "/",
      en: "/en",
      es: "/es",
      de: "/de",
      pl: "/pl",
    });
    expect(languageHrefs(versions, "/sok").pl).toBe("/pl/sok");
  });

  it("sends an untranslated or unknown page to each home page", () => {
    expect(languageHrefs(versions, "/betaling")).toMatchObject({ nb: "/betaling", en: "/en" });
    expect(languageHrefs(versions, "/finnes-ikke")).toMatchObject({ nb: "/", en: "/en" });
  });
});
