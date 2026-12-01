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
    expect(count("page")).toBe(10);
    expect(count("fritakType")).toBe(7);
    expect(count("rule")).toBe(14);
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
