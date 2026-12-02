// Writes the accessibility statement (K10) and its footer link to Sanity without touching anything
// editors may have changed.
//
//   bun run --cwd tooling/scripts statement:apply            dry run: shows what it would write
//   bun run --cwd tooling/scripts statement:apply --apply    writes it
//
// The page documents and the translation metadata are created with createIfNotExists, so existing
// documents (and translations made in Studio) are left alone. The navigation singleton only gets
// setIfMissing + insert; a footer link that is already there (found by _key) is not added again.
// Running it twice writes nothing the second time.
//
// Reads SANITY_API_WRITE_TOKEN and the project id/dataset from the environment. The package
// script passes the repo root .env.local to Bun with --env-file; the script never reads the file.
import { parseArgs } from "node:util";
import { createClient, type SanityClient } from "@sanity/client";
import {
  buildStatementDocs,
  FOOTER_LINK_KEY,
  type NavigationChange,
  navigationPatchOps,
  planNavigationChange,
  STATEMENT_DEPENDENCIES,
} from "./sanity/statement";

const { values } = parseArgs({ options: { apply: { type: "boolean", default: false } } });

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

const docs = buildStatementDocs();
const ids = docs.map((d) => d._id);
const [existingIds, dependencies, navs] = await Promise.all([
  client.fetch<string[]>(`*[_id in $ids]._id`, { ids }),
  client.fetch<string[]>(`*[_id in $ids]._id`, { ids: [...STATEMENT_DEPENDENCIES] }),
  // The published singleton and any unpublished draft, so publishing the draft keeps the link.
  client.fetch<FooterDoc[]>(`*[_id in ["navigation", "drafts.navigation"]]{_id, footer}`),
]);

const lacking = STATEMENT_DEPENDENCIES.filter((id) => !dependencies.includes(id));
if (lacking.length) {
  console.error(`Erklæringen lenker til dokumenter som mangler: ${lacking.join(", ")}`);
  process.exit(1);
}
if (!navs.some((n) => n._id === "navigation")) {
  console.error("Fant ikke navigation-dokumentet. Kjør seed først.");
  process.exit(1);
}

const toCreate = docs.filter((d) => !existingIds.includes(d._id));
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
  const state = existingIds.includes(d._id) ? "finnes, røres ikke" : "opprettes";
  console.log(`  ${d._id} (${d._type}): ${state}`);
}
for (const nav of navs) {
  const change = navChanges.find((c) => c.id === nav._id)?.change;
  console.log(`  ${nav._id}: ${change ? `legger til ${describe(change)}` : "har lenken allerede"}`);
}

if (!toCreate.length && !navChanges.length) {
  console.log("\nIngenting å gjøre.");
  process.exit(0);
}

if (!values.apply) {
  console.log("\nTørrkjøring. Dokumentene som ville blitt opprettet:");
  console.log(JSON.stringify(toCreate, null, 2));
  for (const { id, change } of navChanges) {
    console.log(`Patch på ${id}:`);
    console.log(JSON.stringify(navigationPatchOps(change), null, 2));
  }
  console.log("\nKjør med --apply for å skrive til Sanity.");
  process.exit(0);
}

const tx = client.transaction();
for (const doc of toCreate) tx.createIfNotExists(doc);
for (const { id, change } of navChanges) {
  const ops = navigationPatchOps(change);
  tx.patch(id, (p) =>
    p.setIfMissing(ops.setIfMissing).insert("after", ops.insert.after, ops.insert.items),
  );
}
const result = await tx.commit({ visibility: "sync", tag: "autopass.statement" });
console.log(`\nSkrev ${result.results.length} endringer til datasettet «${dataset}».`);
