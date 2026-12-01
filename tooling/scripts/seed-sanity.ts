// Seeds content/autopass-no into Sanity.
//
//   bun run seed:sanity            dry run: builds and validates, writes nothing
//   bun run seed:sanity --apply    uploads the BPS logos (deduplicated by sha1) and writes all
//                                  documents in one transaction (createOrReplace)
//   bun run seed:sanity --apply --reset-drafts   also deletes drafts that would hide the seed
//
// Reads SANITY_API_WRITE_TOKEN and the project id/dataset from the environment. Bun loads
// .env.local from the repo root; the script never reads the file itself.
import path from "node:path";
import { parseArgs } from "node:util";
import { createClient } from "@sanity/client";
import { buildSeed, danglingRefs } from "./sanity/build-seed";
import { loadLogoFiles, withLogos } from "./sanity/logos";

const { values } = parseArgs({
  options: {
    apply: { type: "boolean", default: false },
    "reset-drafts": { type: "boolean", default: false },
  },
});

const contentDir = path.resolve(import.meta.dirname, "../../content/autopass-no");
const brandDir = path.resolve(import.meta.dirname, "../../docs/concept/brand/bps");
const { docs, warnings } = buildSeed(contentDir);
const logoFiles = loadLogoFiles(brandDir);
const dangling = danglingRefs(docs);

const byType = new Map<string, number>();
for (const d of docs) byType.set(d._type, (byType.get(d._type) ?? 0) + 1);
console.log(`Bygget ${docs.length} dokumenter:`);
for (const [type, n] of [...byType].sort()) console.log(`  ${type}: ${n}`);
console.log(`  logoer: ${logoFiles.map((f) => f.filename).join(", ")}`);
for (const w of warnings) console.warn(`Advarsel: ${w}`);
if (dangling.length) {
  console.error("Referanser uten mål:");
  for (const d of dangling) console.error(`  ${d}`);
  process.exit(1);
}

if (!values.apply) {
  console.log("\nTørrkjøring. Kjør med --apply for å skrive til Sanity.");
  process.exit(0);
}

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? process.env.SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? process.env.SANITY_DATASET;
const token = process.env.SANITY_API_WRITE_TOKEN;
const missing = [
  !projectId && "SANITY_PROJECT_ID",
  !dataset && "SANITY_DATASET",
  !token && "SANITY_API_WRITE_TOKEN",
].filter(Boolean);
if (missing.length) {
  console.error(`Mangler miljøvariabler: ${missing.join(", ")}`);
  process.exit(1);
}

const client = createClient({
  projectId: projectId as string,
  dataset: dataset as string,
  token: token as string,
  apiVersion: "2026-11-01",
  useCdn: false,
});

// Logos first: the actor documents are replaced as a whole, so the logo must be part of them.
// The same file always has the same sha1, so a re-run reuses the asset instead of uploading.
const assetIdByActor = new Map<string, string>();
for (const file of logoFiles) {
  const existing = await client.fetch<string | null>(
    `*[_type == "sanity.imageAsset" && sha1hash == $sha1][0]._id`,
    { sha1: file.sha1 },
  );
  const assetId =
    existing ??
    (
      await client.assets.upload("image", file.data, {
        filename: file.filename,
        tag: "autopass.seed",
      })
    )._id;
  console.log(`${existing ? "Fant" : "Lastet opp"} logo ${file.filename} → ${assetId}`);
  assetIdByActor.set(file.actorId, assetId);
}

const tx = client.transaction();
for (const doc of withLogos(docs, assetIdByActor)) {
  tx.createOrReplace(doc);
  if (values["reset-drafts"]) tx.delete(`drafts.${doc._id}`);
}
const result = await tx.commit({ visibility: "async", tag: "autopass.seed" });
console.log(`\nSkrev ${result.results.length} endringer til datasettet «${dataset}».`);
