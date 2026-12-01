// BPS logos for the actor cards (S3 «Ditt kort»). Pure apart from reading the PNG files: the
// upload itself happens in seed-sanity.ts, which passes the asset ids back in.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { SeedDoc } from "./build-seed";

/** Engine ids of the five toll companies, in the order the files are uploaded. */
export const BPS_LOGO_IDS = ["fjellinjen", "vegfinans", "ferde", "vegamot", "bpsnord"] as const;

export type LogoFile = {
  actorId: string;
  /** Sanity document id of the actor the logo belongs to. */
  docId: string;
  filename: string;
  data: Buffer;
  /** Hex sha1 of the file. Sanity stores the same value as sanity.imageAsset.sha1hash. */
  sha1: string;
};

/** Reads docs/concept/brand/bps/<actorId>.png for every BPS. Throws if one is missing. */
export function loadLogoFiles(brandDir: string): LogoFile[] {
  return BPS_LOGO_IDS.map((actorId) => {
    const filename = `${actorId}.png`;
    const data = readFileSync(path.join(brandDir, filename));
    return {
      actorId,
      docId: `actor-${actorId}`,
      filename,
      data,
      sha1: createHash("sha1").update(data).digest("hex"),
    };
  });
}

export type ActorLogo = {
  _type: "image";
  asset: { _type: "reference"; _ref: string };
  alt: string;
};

/**
 * Returns the docs with `logo` set on every actor that has an uploaded asset. The alt text is the
 * company name, as the schema asks. Other documents are returned unchanged.
 */
export function withLogos(docs: SeedDoc[], assetIdByActor: ReadonlyMap<string, string>): SeedDoc[] {
  return docs.map((doc) => {
    if (doc._type !== "actor" || typeof doc.actorId !== "string") return doc;
    const assetId = assetIdByActor.get(doc.actorId);
    if (!assetId) return doc;
    const logo: ActorLogo = {
      _type: "image",
      asset: { _type: "reference", _ref: assetId },
      alt: typeof doc.name === "string" ? doc.name : doc.actorId,
    };
    return { ...doc, logo };
  });
}
