import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  classifyPath,
  NOT_FOUND_SEGMENT,
  pageKey,
  ROUTE_SEGMENTS,
  slugParams,
} from "@/lib/known-pages";

const LOCALE_DIR = fileURLToPath(new URL("../src/app/(site)/[locale]", import.meta.url));

describe("ROUTE_SEGMENTS", () => {
  it("lists every fixed route folder under [locale], so the proxy never 404s one", () => {
    const folders = readdirSync(LOCALE_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith("[") && !d.name.startsWith("_"))
      .map((d) => d.name)
      .sort();
    expect([...ROUTE_SEGMENTS].sort()).toEqual(folders);
    expect(folders).toContain(NOT_FOUND_SEGMENT);
  });
});

describe("classifyPath", () => {
  it("passes the front page and fixed routes", () => {
    expect(classifyPath("nb", [])).toEqual({ kind: "route" });
    expect(classifyPath("en", [""])).toEqual({ kind: "route" });
    expect(classifyPath("en", ["sok"])).toEqual({ kind: "route" });
    expect(classifyPath("nb", ["bompengekalkulator"])).toEqual({ kind: "route" });
  });

  it("checks a single segment as a slug in that locale", () => {
    expect(classifyPath("en", ["finnes-ikke"])).toEqual({ kind: "slug", key: "en/finnes-ikke" });
    expect(classifyPath("nb", ["faktura"])).toEqual({ kind: "slug", key: "nb/faktura" });
  });

  it("decodes percent-encoded letters", () => {
    expect(classifyPath("de", ["geb%C3%BChren"])).toEqual({ kind: "slug", key: "de/gebühren" });
  });

  it("treats deeper paths and broken encoding as unknown", () => {
    expect(classifyPath("en", ["a", "b"])).toEqual({ kind: "unknown" });
    expect(classifyPath("nb", ["%E0%A4%A"])).toEqual({ kind: "unknown" });
  });
});

describe("slugParams", () => {
  it("lists page slugs and every language's task slug", () => {
    const params = slugParams({
      pages: [
        { slug: "faktura", lang: "nb" },
        { slug: "invoice", lang: "en" },
        { slug: "uten-sprak", lang: null },
      ],
      tasks: [
        {
          slugs: [
            { slug: "fritak", lang: "nb" },
            { slug: "exemption", lang: "en" },
            { slug: null, lang: "de" },
          ],
        },
        { slugs: null },
      ],
    });
    expect(params.map((p) => pageKey(p.locale, p.slug))).toEqual([
      "nb/faktura",
      "en/invoice",
      "nb/fritak",
      "en/exemption",
    ]);
  });

  it("is empty without data", () => {
    expect(slugParams(null)).toEqual([]);
  });
});
