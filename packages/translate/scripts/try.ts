// Try the real provider on one seed document, without Sanity or a Studio login.
//
//   bun run translate:try --doc task-finn-bps --lang en
//   bun run translate:try --doc page-nb-klage --lang de
//
// Prints the translations, issues and token usage. Writes nothing. Costs a few cents.
// Needs ANTHROPIC_API_KEY in .env.local in the repo root (Bun loads it from the cwd).
import path from "node:path";
import { parseArgs } from "node:util";
import { buildSeed } from "../../../tooling/scripts/sanity/build-seed";
import {
  extractDocumentUnits,
  extractFieldUnits,
  finalizeText,
  KEEP_TERMS,
  translateBodySchema,
  translateUnits,
} from "../src";
import { providerFromEnv } from "../src/server";

const { values } = parseArgs({
  options: { doc: { type: "string" }, lang: { type: "string", default: "en" } },
});

const { docs } = buildSeed(path.resolve(import.meta.dirname, "../../../content/autopass-no"));
const doc = docs.find((d) => d._id === values.doc);
if (!doc) {
  console.error(
    `Fant ikke --doc ${values.doc}. Eksempler: ${docs
      .map((d) => d._id)
      .slice(0, 8)
      .join(", ")}`,
  );
  process.exit(1);
}

const target = values.lang ?? "en";
const units =
  doc._type === "page" || doc._type === "notice"
    ? extractDocumentUnits(doc, { keep: KEEP_TERMS })
    : extractFieldUnits(doc, { target, keep: KEEP_TERMS });
const body = translateBodySchema.parse({
  target,
  units: units.map(({ id, kind, text }) => ({ id, kind, text })),
});

const started = Date.now();
const result = await translateUnits(providerFromEnv(), body);

for (const unit of units) {
  const text = result.translations[unit.id];
  console.log(
    `\n${unit.id}\n  nb: ${unit.text}\n  ${target}: ${text === undefined ? "—" : finalizeText(unit, text)}`,
  );
  const issue = result.issues[unit.id];
  for (const e of issue?.errors ?? []) console.log(`  FEIL: ${e}`);
  for (const w of issue?.warnings ?? []) console.log(`  advarsel: ${w}`);
}
console.log(`\n${result.model}, ${((Date.now() - started) / 1000).toFixed(1)} s`, result.usage);
