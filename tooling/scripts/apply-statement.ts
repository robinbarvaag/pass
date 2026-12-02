// Writes the accessibility statement (K10) and its footer link to Sanity without touching anything
// editors may have changed.
//
//   bun run --cwd tooling/scripts statement:apply                      dry run: shows what it would write
//   bun run --cwd tooling/scripts statement:apply --apply              writes it
//   bun run --cwd tooling/scripts statement:apply --apply --replace    also replaces existing statement
//                                                                      pages with the copy in code
//
// The page documents and the translation metadata are created with createIfNotExists, so existing
// documents (and translations made in Studio) are left alone. A language the metadata does not
// link yet (an older run wrote nb and en only) is appended to it. The navigation singleton only
// gets setIfMissing + insert; a footer link that is already there (found by _key) is not added
// again. Running it twice writes nothing the second time.
//
// --replace is for when the copy in code has changed: it overwrites the statement pages
// (createOrReplace), so edits made in Studio are lost. The dry run lists which pages differ.
//
// Reads SANITY_API_WRITE_TOKEN and the project id/dataset from the environment. The package
// script passes the repo root .env.local to Bun with --env-file; the script never reads the file.
import { isDeepStrictEqual, parseArgs } from "node:util";
import { createClient, type SanityClient } from "@sanity/client";
import {
  buildStatementDocs,
  FOOTER_LINK_KEY,
  missingTranslationEntries,
  type NavigationChange,
  navigationPatchOps,
  planNavigationChange,
  STATEMENT_DEPENDENCIES,
  STATEMENT_IDS,
} from "./sanity/statement";

const { values } = parseArgs({
  options: {
    apply: { type: "boolean", default: false },
    replace: { type: "boolean", default: false },
  },
});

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

const client: SanityClient = createClient({
  projectId: projectId as string,
  dataset: dataset as string,
  token: token as string,
  apiVersion: "2026-11-01",
  useCdn: false,
  perspective: "raw",
});

type FooterDoc = {
  _id: string;
  footer?: { _key?: string; links?: { _key?: string }[] | null }[] | null;
};
type ExistingDoc = { _id: string; [field: string]: unknown };

const docs = buildStatementDocs();
const ids = docs.map((d) => d._id);
const [existing, dependencies, navs] = await Promise.all([
  client.fetch<ExistingDoc[]>(`*[_id in $ids]`, { ids }),
  client.fetch<string[]>(`*[_id in $ids]._id`, { ids: [...STATEMENT_DEPENDENCIES] }),
  // The published singleton and any unpublished draft, so publishing the draft keeps the link.
  client.fetch<FooterDoc[]>(`*[_id in ["navigation", "drafts.navigation"]]{_id, footer}`),
]);
const existingById = new Map(existing.map((d) => [d._id, d]));

const lacking = STATEMENT_DEPENDENCIES.filter((id) => !dependencies.includes(id));
if (lacking.length) {
  console.error(`Erklæringen lenker til dokumenter som mangler: ${lacking.join(", ")}`);
  process.exit(1);
}
if (!navs.some((n) => n._id === "navigation")) {
  console.error("Fant ikke navigation-dokumentet. Kjør seed først.");
  process.exit(1);
}

/** The fields the code writes, compared with what is stored (system fields ignored). */
const differs = (doc: (typeof docs)[number]) => {
  const stored = existingById.get(doc._id);
  if (!stored) return false;
  return Object.entries(doc).some(([field, value]) => !isDeepStrictEqual(stored[field], value));
};

const pages = docs.filter((d) => d._type === "page");
const toCreate = docs.filter((d) => !existingById.has(d._id));
const toReplace = values.replace ? pages.filter((d) => existingById.has(d._id) && differs(d)) : [];
const metadata = existingById.get(STATEMENT_IDS.metadata) as
  | { translations?: { _key?: string; language?: string }[] | null }
  | undefined;
const metadataAdds = metadata ? missingTranslationEntries(metadata) : [];
const navChanges = navs.flatMap((nav) => {
  const change = planNavigationChange(nav);
  return change ? [{ id: nav._id, change }] : [];
});

const describe = (change: NavigationChange) =>
  change.kind === "add-group"
    ? `ny bunntekstgruppe «${change.group._key}» med lenken «${FOOTER_LINK_KEY}»`
    : `lenken «${FOOTER_LINK_KEY}» i gruppen «${change.groupKey}»`;

console.log(`Datasett «${dataset}»:`);
for (const d of docs) {
  const state = !existingById.has(d._id)
    ? "opprettes"
    : toReplace.includes(d)
      ? "erstattes (--replace)"
      : d._id === STATEMENT_IDS.metadata && metadataAdds.length
        ? `får språkene ${metadataAdds.map((t) => t.language).join(", ")}`
        : differs(d) && d._type === "page"
          ? "finnes, avviker fra koden (røres ikke uten --replace)"
          : "finnes, røres ikke";
  console.log(`  ${d._id} (${d._type}): ${state}`);
}
for (const nav of navs) {
  const change = navChanges.find((c) => c.id === nav._id)?.change;
  console.log(`  ${nav._id}: ${change ? `legger til ${describe(change)}` : "har lenken allerede"}`);
}

if (!toCreate.length && !toReplace.length && !metadataAdds.length && !navChanges.length) {
  console.log("\nIngenting å gjøre.");
  process.exit(0);
}

if (!values.apply) {
  console.log("\nTørrkjøring. Dokumentene som ville blitt opprettet eller erstattet:");
  console.log(JSON.stringify([...toCreate, ...toReplace], null, 2));
  if (metadataAdds.length) {
    console.log(`Patch på ${STATEMENT_IDS.metadata}:`);
    console.log(JSON.stringify(metadataAdds, null, 2));
  }
  for (const { id, change } of navChanges) {
    console.log(`Patch på ${id}:`);
    console.log(JSON.stringify(navigationPatchOps(change), null, 2));
  }
  console.log("\nKjør med --apply for å skrive til Sanity.");
  process.exit(0);
}

// Pages before the metadata that references them, all in one transaction.
const tx = client.transaction();
for (const doc of toCreate) tx.createIfNotExists(doc);
for (const doc of toReplace) tx.createOrReplace(doc);
if (metadataAdds.length) {
  tx.patch(STATEMENT_IDS.metadata, (p) =>
    p.setIfMissing({ translations: [] }).insert("after", "translations[-1]", metadataAdds),
  );
}
for (const { id, change } of navChanges) {
  const ops = navigationPatchOps(change);
  tx.patch(id, (p) =>
    p.setIfMissing(ops.setIfMissing).insert("after", ops.insert.after, ops.insert.items),
  );
}
const result = await tx.commit({ visibility: "sync", tag: "autopass.statement" });
console.log(`\nSkrev ${result.results.length} endringer til datasettet «${dataset}».`);
