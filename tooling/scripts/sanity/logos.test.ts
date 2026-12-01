import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildSeed } from "./build-seed";
import { BPS_LOGO_IDS, loadLogoFiles, withLogos } from "./logos";

const CONTENT = path.resolve(import.meta.dirname, "../../../content/autopass-no");
const BRAND = path.resolve(import.meta.dirname, "../../../docs/concept/brand/bps");
const { docs } = buildSeed(CONTENT);

const assetIds = new Map(BPS_LOGO_IDS.map((id) => [id, `image-${id}-200x80-png`]));

describe("loadLogoFiles", () => {
  const files = loadLogoFiles(BRAND);

  it("finds one PNG per BPS, tied to the seeded actor document", () => {
    expect(files.map((f) => f.actorId)).toEqual([...BPS_LOGO_IDS]);
    const ids = new Set(docs.map((d) => d._id));
    expect(files.every((f) => ids.has(f.docId))).toBe(true);
  });

  it("hashes each file with sha1 so uploads can be deduplicated", () => {
    expect(files.every((f) => /^[0-9a-f]{40}$/.test(f.sha1))).toBe(true);
    expect(new Set(files.map((f) => f.sha1)).size).toBe(files.length);
    expect(loadLogoFiles(BRAND).map((f) => f.sha1)).toEqual(files.map((f) => f.sha1));
  });
});

describe("withLogos", () => {
  const out = withLogos(docs, assetIds);
  const byId = new Map(out.map((d) => [d._id, d]));

  it("sets an image reference and the company name as alt text on the five BPS", () => {
    expect(byId.get("actor-ferde")).toMatchObject({
      logo: {
        _type: "image",
        asset: { _type: "reference", _ref: "image-ferde-200x80-png" },
        alt: "Ferde",
      },
    });
    expect(byId.get("actor-bpsnord")).toMatchObject({
      logo: { asset: { _ref: "image-bpsnord-200x80-png" }, alt: "Bompengeselskap Nord" },
    });
    expect(out.filter((d) => "logo" in d).map((d) => d._id)).toEqual(
      docs
        .filter((d) => d._type === "actor" && BPS_LOGO_IDS.includes(d.actorId as never))
        .map((d) => d._id),
    );
  });

  it("leaves issuers, other documents and the input untouched", () => {
    expect(byId.get("actor-flyt")).not.toHaveProperty("logo");
    expect(byId.get("home")).toBe(docs.find((d) => d._id === "home"));
    expect(docs.some((d) => "logo" in d)).toBe(false);
  });

  it("is deterministic and idempotent", () => {
    expect(withLogos(docs, assetIds)).toEqual(out);
    expect(withLogos(out, assetIds)).toEqual(out);
  });

  it("skips actors without an uploaded asset", () => {
    const partial = withLogos(docs, new Map([["ferde", "image-x-1x1-png"]]));
    expect(partial.filter((d) => "logo" in d).map((d) => d._id)).toEqual(["actor-ferde"]);
  });
});
