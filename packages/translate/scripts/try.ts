// Try the real provider on one seed document, without Sanity or a Studio login.
//
//   bun run translate:try --doc task-finn-bps --lang en
//   bun run translate:try --doc page-nb-klage --lang de
//
// Prints the translations, issues and token usage. Writes nothing. Costs a few cents.
// Uses the seed's actor names and the language notes from LANGS; the Sanity glossary is not
// read here (the route does that). Needs ANTHROPIC_API_KEY in .env.local in the repo root.
import path from "node:path";
import { parseArgs } from "node:util";
import { buildSeed } from "../../../tooling/scripts/sanity/build-seed";
// Relative on purpose: a dev script, and @autopass/cms depends on this package, not the reverse.
import { TARGET_LANGS } from "../../cms/src/languages";
import {
  buildGlossary,
  extractDocumentUnits,
  extractFieldUnits,
  finalizeText,
  translateBodySchema,
  translateUnits,
} from "../src";
import { providerFromEnv } from "../src/server";

const { values } = parseArgs({
  options: { doc: { type: "string" }, lang: { type: "string", default: "en" } },
});

const target = TARGET_LANGS.find((l) => l.id === values.lang);
if (!target) {
  console.error(`Ukjent --lang. Satt opp: ${TARGET_LANGS.map((l) => l.id).join(", ")}`);
  process.exit(1);
}

const { docs } = buildSeed(path.resolve(import.meta.dirname, "../../../content/autopass-no"));
const doc = docs.find((d) => d._id === values.doc);
if (!doc) {
  const examples = docs.map((d) => d._id).slice(0, 8);
  console.error(`Fant ikke --doc ${values.doc}. Eksempler: ${examples.join(", ")}`);
  process.exit(1);
}

const units =
  doc._type === "page" || doc._type === "notice"
    ? extractDocumentUnits(doc)
    : extractFieldUnits(doc, { target: target.id });
const body = translateBodySchema.parse({
  target: target.id,
  units: units.map(({ id, kind, text }) => ({ id, kind, text })),
});
const glossary = buildGlossary({
  keep: docs.filter((d) => d._type === "actor").map((d) => String(d.name ?? "")),
  languageNote: target.translationNote ?? null,
});

const started = Date.now();
const result = await translateUnits(providerFromEnv(), body, { glossary });

for (const unit of units) {
  const text = result.translations[unit.id];
  const out = text === undefined ? "—" : finalizeText(unit, text);
  console.log(`\n${unit.id}\n  nb: ${unit.text}\n  ${target.id}: ${out}`);
  const issue = result.issues[unit.id];
  for (const e of issue?.errors ?? []) console.log(`  FEIL: ${e}`);
  for (const w of issue?.warnings ?? []) console.log(`  advarsel: ${w}`);
}
console.log(`\n${result.model}, ${((Date.now() - started) / 1000).toFixed(1)} s`, result.usage);
