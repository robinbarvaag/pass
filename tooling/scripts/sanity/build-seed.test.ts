import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildSeed, classifyLink, danglingRefs } from "./build-seed";

const CONTENT = path.resolve(import.meta.dirname, "../../../content/autopass-no");
const { docs, warnings } = buildSeed(CONTENT);
const byId = new Map(docs.map((d) => [d._id, d]));

describe("buildSeed", () => {
  it("builds the expected document set", () => {
    const count = (type: string) => docs.filter((d) => d._type === type).length;
    expect(count("actor")).toBe(15);
    expect(count("task")).toBe(10);
    // 10 source pages, 9 in English, 10 each in es, de and pl.
    expect(count("page")).toBe(49);
    expect(count("fritakType")).toBe(7);
    expect(count("rule")).toBe(14);
    expect(count("notice")).toBe(5);
    // One per translated page (10) and the fraud notice.
    expect(count("translation.metadata")).toBe(11);
    expect(count("glossaryTerm")).toBeGreaterThan(20);
    expect(
      ["home", "navigation", "settings", "notice-svindel-nb"].every((id) => byId.has(id)),
    ).toBe(true);
  });

  it("uses unique, public ids (no dots, no drafts)", () => {
    const ids = docs.map((d) => d._id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => !/^[a-z0-9-]+$/.test(id))).toEqual([]);
  });

  it("has no dangling references", () => {
    expect(danglingRefs(docs)).toEqual([]);
  });

  it("finds every scraped link in the page bodies", () => {
    expect(warnings.filter((w) => w.startsWith("Lenke"))).toEqual([]);
  });

  it("maps bps-nord to the engine id bpsnord", () => {
    expect(byId.get("actor-bpsnord")).toMatchObject({ actorId: "bpsnord", colorKey: "bpsnord" });
  });

  it("renames page slugs that would collide with task URLs", () => {
    expect(byId.get("page-nb-fritak")).toMatchObject({ slug: { current: "fritaksordninger" } });
    expect(byId.get("page-nb-klage")).toMatchObject({ slug: { current: "klagerett" } });
  });

  it("marks nynorsk pages so the frontend sets lang=nn", () => {
    expect(byId.get("page-nb-fritak")).toMatchObject({ language: "nb", textLang: "nn" });
    expect(byId.get("page-en-foreign-vehicles")).toMatchObject({ language: "en" });
  });

  it("routes all 15 forflytningshemmede projects to a BPS", () => {
    const hc = byId.get("fritaktype-forflytningshemmet") as unknown as {
      projects: { actor: { _ref: string } }[];
    };
    expect(hc.projects).toHaveLength(15);
    expect(hc.projects.every((p) => p.actor._ref !== "actor-unknown")).toBe(true);
  });

  describe("navigation", () => {
    type Link = {
      _key: string;
      route?: string;
      target?: { _ref: string; _weak?: boolean };
      label?: { language: string; value: string }[];
      description?: unknown[];
    };
    type Group = { _key: string; groupId: string; links: Link[] };
    const nav = byId.get("navigation") as unknown as { primary: Group[]; footer: Group[] };
    const allLinks = [...nav.primary, ...nav.footer].flatMap((g) => g.links);

    it("puts the calculator next to the prices, as an app route with a label and a description", () => {
      const prices = nav.primary.find((g) => g.groupId === "fritak-og-rabatter");
      const calc = prices?.links.find((l) => l.route === "bompengekalkulator");
      expect(calc).toMatchObject({ _key: "bompengekalkulator", _type: "navLink" });
      expect(calc).not.toHaveProperty("target");
      expect(calc?.label?.map((l) => l.language)).toEqual(["nb", "en", "es", "de", "pl"]);
      expect(calc?.label?.[0]?.value).toBe("Bompengekalkulator");
      expect(calc?.description).toHaveLength(5);
    });

    it("links the calculator and the region map from the footer too", () => {
      const om = nav.footer.find((g) => g.groupId === "om");
      expect(om?.links.map((l) => l.route ?? l.target?._ref)).toEqual([
        "page-nb-om-bompengeordningen",
        "bompengekalkulator",
        "bompengeselskap-kart",
      ]);
    });

    it("puts the region map next to «Finn bompengeselskap» in the menu", () => {
      const g = nav.primary.find((x) => x.groupId === "fritak-og-rabatter");
      const refs = g?.links.map((l) => l.route ?? l.target?._ref) ?? [];
      expect(refs.indexOf("bompengeselskap-kart")).toBe(refs.indexOf("task-finn-bps") + 1);
    });

    it("keeps the accessibility statement link apply-statement.ts patched in (weak ref, same keys)", () => {
      const site = nav.footer.find((g) => g._key === "om-nettstedet");
      expect(site?.links).toEqual([
        expect.objectContaining({
          _key: "tilgjengelighetserklaering",
          target: {
            _type: "reference",
            _ref: "page-nb-tilgjengelighetserklaering",
            _weak: true,
          },
        }),
      ]);
    });

    it("gives every link exactly one destination and unique keys per array", () => {
      for (const l of allLinks) {
        expect([l.target, l.route].filter(Boolean)).toHaveLength(1);
      }
      for (const g of [...nav.primary, ...nav.footer]) {
        const keys = g.links.map((l) => l._key);
        expect(new Set(keys).size).toBe(keys.length);
      }
    });
  });

  it("is deterministic", () => {
    expect(buildSeed(CONTENT).docs).toEqual(docs);
  });
});

describe("classifyLink", () => {
  it("turns old autopass.no pages into internal links", () => {
    expect(classifyLink("https://www.autopass.no/no/kunde/klage/")).toMatchObject({
      _type: "internalLink",
      reference: { _ref: "page-nb-klage" },
    });
  });

  it("turns company sites into handoffs with a purpose", () => {
    expect(classifyLink("https://www.epass24.com/appeal/")).toMatchObject({
      _type: "handoffLink",
      actor: { _ref: "actor-epass24" },
      purpose: "klage",
    });
    expect(classifyLink("https://brobizz.com/")).toMatchObject({ purpose: "avtale" });
    expect(classifyLink("https://ferde.no/")).toMatchObject({ purpose: "kontakt" });
  });

  it("leaves other links as plain links", () => {
    expect(classifyLink("https://lovdata.no/x")).toBeNull();
    expect(classifyLink("https://www.autopass.no/no/kunde/ferjer/")).toBeNull();
  });
});
