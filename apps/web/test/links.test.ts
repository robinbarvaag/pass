import { describe, expect, it } from "vitest";
import { chromeLang, langMark, langOf } from "@/lib/lang";
import { anchorSlug, hrefFor, resolveLink, withAnchor } from "@/lib/links";

describe("hrefFor", () => {
  it("links nb targets at the root and others under their prefix", () => {
    expect(hrefFor({ _type: "task", slug: "faktura", language: "nb" })).toBe("/faktura");
    expect(hrefFor({ _type: "page", slug: "invoice", language: "en" })).toBe("/en/invoice");
  });

  it("treats an unknown language as nb and a missing slug as no link", () => {
    expect(hrefFor({ slug: "faktura", language: 42 })).toBe("/faktura");
    expect(hrefFor({ slug: null, language: "en" })).toBeNull();
    expect(hrefFor(null)).toBeNull();
    expect(hrefFor(undefined)).toBeNull();
  });
});

describe("withAnchor", () => {
  it("adds a heading's text as an anchor id", () => {
    expect(withAnchor("/fritak", "Søk om fritak")).toBe("/fritak#sok-om-fritak");
    expect(withAnchor("/en/x", "Bærum & Ås")).toBe("/en/x#baerum-as");
  });

  it("leaves the href alone without an anchor, and falls back to home without an href", () => {
    expect(withAnchor("/fritak", null)).toBe("/fritak");
    expect(withAnchor("/fritak", "  ")).toBe("/fritak");
    expect(withAnchor(null, "Søk")).toBe("/");
  });

  it("slugs the way rich-text headings get their ids", () => {
    expect(anchorSlug("Hva koster det?")).toBe("hva-koster-det");
    expect(anchorSlug("Ålesund – Øst")).toBe("alesund-ost");
  });
});

describe("resolveLink", () => {
  const task = {
    _type: "task",
    slug: "faktura",
    language: "nb",
    title: "Faktura og betaling",
    titleLang: "nb",
  };

  it("uses the link's own label and its language", () => {
    expect(resolveLink({ label: "Invoices", labelLang: "en", target: task })).toEqual({
      href: "/faktura",
      label: "Invoices",
      labelLang: "en",
    });
  });

  it("falls back to the target's title, in the target's language", () => {
    expect(resolveLink({ label: null, labelLang: "nb", target: task })).toEqual({
      href: "/faktura",
      label: "Faktura og betaling",
      labelLang: "nb",
    });
  });

  it("links an en target under /en", () => {
    const page = { _type: "page", slug: "tolls", language: "en", title: "Tolls", titleLang: "en" };
    expect(resolveLink({ target: page })).toMatchObject({ href: "/en/tolls", labelLang: "en" });
  });

  it("prefers an external URL and keeps the description with its language", () => {
    expect(
      resolveLink({
        externalUrl: "https://example.org",
        label: "Ekstern",
        labelLang: "nb",
        description: "Beskrivelse",
        descriptionLang: "nb",
      }),
    ).toEqual({
      href: "https://example.org",
      label: "Ekstern",
      labelLang: "nb",
      description: "Beskrivelse",
      descriptionLang: "nb",
    });
  });

  it("drops links without a href or a label", () => {
    expect(resolveLink({ label: "Ingen mål" })).toBeNull();
    expect(resolveLink({ externalUrl: "https://example.org" })).toBeNull();
  });

  it("links an app route (navLink.route) in the visitor's language", () => {
    expect(
      resolveLink({ route: "bompengekalkulator", routeLang: "nb", label: "Bompengekalkulator" }),
    ).toMatchObject({ href: "/bompengekalkulator", label: "Bompengekalkulator" });
    expect(
      resolveLink({ route: "bompengekalkulator", routeLang: "en", label: "Toll calculator" }),
    ).toMatchObject({ href: "/en/bompengekalkulator" });
    // Preview stega on the value must not end up in the URL.
    const stega = `sok${"​‌‍﻿".repeat(8)}`;
    expect(resolveLink({ route: stega, routeLang: "de", label: "Suche" })).toMatchObject({
      href: "/de/sok",
    });
  });

  it("ignores a route that is not a plain path", () => {
    expect(resolveLink({ route: "https://evil.example", routeLang: "nb", label: "X" })).toBeNull();
    expect(resolveLink({ route: "//evil.example", routeLang: "nb", label: "X" })).toBeNull();
  });
});

describe("lang helpers", () => {
  it("reads a language tag and strips stega", () => {
    // Preview adds invisible stega characters to strings; a lang value must not keep them.
    const stega = `nb${"​‌‍﻿".repeat(8)}`;
    expect(langOf(stega)).toBe("nb");
    expect(langOf("en")).toBe("en");
    expect(langOf("nb-NO")).toBe("nb-NO");
    expect(langOf(null)).toBeUndefined();
    expect(langOf("not a language")).toBeUndefined();
    expect(langOf(7)).toBeUndefined();
  });

  it("gives the chrome's own language: the locale, or nb for a non-locale", () => {
    for (const locale of ["nb", "en", "es", "de", "pl"]) expect(chromeLang(locale)).toBe(locale);
    expect(chromeLang("xx")).toBe("nb");
  });

  it("marks only texts whose language differs from the text around them", () => {
    expect(langMark("nb", chromeLang("en"))).toBe("nb");
    expect(langMark("en", chromeLang("en"))).toBeUndefined();
    // Sanity text that has not been translated yet still names its language in a de chrome.
    expect(langMark("nb", chromeLang("de"))).toBe("nb");
    expect(langMark("de", chromeLang("de"))).toBeUndefined();
    expect(langMark("nb", chromeLang("pl"))).toBe("nb");
    expect(langMark(undefined, "en")).toBeUndefined();
  });
});
