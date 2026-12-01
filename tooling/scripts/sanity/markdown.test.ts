import { describe, expect, it } from "vitest";
import { type ClassifyLink, parseInline, sectionsToBlocks } from "./markdown";

const plain: ClassifyLink = () => null;

describe("parseInline", () => {
  it("splits text, links and bold, including bold around a link", () => {
    expect(parseInline("**NB! Svindel.\n[Les mer](https://x.no/)**")).toEqual([
      { text: "NB! Svindel.\n", strong: true },
      { text: "Les mer", strong: true, href: "https://x.no/" },
    ]);
  });

  it("keeps text after a link", () => {
    expect(parseInline("[BroBizz](https://brobizz.com/) Utsteder kun til bedrift")).toEqual([
      { text: "BroBizz", strong: false, href: "https://brobizz.com/" },
      { text: " Utsteder kun til bedrift", strong: false },
    ]);
  });

  it("leaves a lone bracket as text", () => {
    expect(parseInline("a [b c")).toEqual([{ text: "a [b c", strong: false }]);
  });
});

describe("sectionsToBlocks", () => {
  it("makes h2 from headings, h3 from ###, and keeps hard breaks", () => {
    const blocks = sectionsToBlocks(
      [{ heading: "Betaling", body: "### Med brikke\n\nLinje en\nlinje to" }],
      plain,
    );
    expect(blocks.map((b) => [b._key, b.style, b.children.map((c) => c.text).join("")])).toEqual([
      ["s0h", "h2", "Betaling"],
      ["s0b0", "h3", "Med brikke"],
      ["s0b1", "normal", "Linje en\nlinje to"],
    ]);
  });

  it("handles nested bullets and indented continuation lines", () => {
    const blocks = sectionsToBlocks(
      [{ heading: null, body: "Fakta:\n- Topp\n  - Under\n  fortsetter her\n- Neste" }],
      plain,
    );
    expect(
      blocks.map((b) => [b.style, b.listItem ?? null, b.level ?? null, b.children[0]?.text]),
    ).toEqual([
      ["normal", null, null, "Fakta:"],
      ["normal", "bullet", 1, "Topp"],
      ["normal", "bullet", 2, "Under\nfortsetter her"],
      ["normal", "bullet", 1, "Neste"],
    ]);
  });

  it("classifies links into annotations with deterministic keys", () => {
    const classify: ClassifyLink = (href) =>
      href.includes("autopass.no")
        ? { _type: "internalLink", reference: { _type: "reference", _ref: "page-nb-klage" } }
        : null;
    const [b] = sectionsToBlocks(
      [
        {
          heading: null,
          body: "Se [klage](https://www.autopass.no/no/kunde/klage/) og [vegvesen](https://vegvesen.no/)",
        },
      ],
      classify,
    );
    expect(b?.markDefs).toEqual([
      {
        _key: "s0b0m0",
        _type: "internalLink",
        reference: { _type: "reference", _ref: "page-nb-klage" },
      },
      { _key: "s0b0m1", _type: "link", href: "https://vegvesen.no/" },
    ]);
    expect(b?.children.map((c) => c.marks)).toEqual([[], ["s0b0m0"], [], ["s0b0m1"]]);
  });

  it("is deterministic", () => {
    const input = [{ heading: "A", body: "- x\n- [y](https://y.no)" }];
    expect(sectionsToBlocks(input, plain)).toEqual(sectionsToBlocks(input, plain));
  });
});
