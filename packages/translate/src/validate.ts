import { compareTags, stripTags } from "./tags";
import type { Glossary, UnitIssues, WireUnit } from "./types";

const MIN_RATIO = 0.5;
const MAX_RATIO = 2;
/** Short strings («Klage», «Ring oss») vary too much in length to say anything. */
const RATIO_MIN_CHARS = 24;

function containsTerm(text: string, term: string): boolean {
  return text.toLocaleLowerCase().includes(term.toLocaleLowerCase());
}

/** Errors block a unit; warnings are shown to the editor (PLAN §5.10). */
export function validateUnit(
  source: WireUnit,
  translated: string,
  glossary?: Glossary,
): UnitIssues {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!translated.trim()) errors.push("Tom oversettelse");
  if (source.kind !== "slug") errors.push(...compareTags(source.text, translated));

  const a = stripTags(source.text).length;
  const b = stripTags(translated).length;
  if (source.kind !== "slug" && a >= RATIO_MIN_CHARS && b > 0) {
    const ratio = b / a;
    if (ratio < MIN_RATIO || ratio > MAX_RATIO) {
      warnings.push(`Lengden avviker mye fra bokmål (${ratio.toFixed(1)}×)`);
    }
  }

  for (const term of glossary?.terms ?? []) {
    if (containsTerm(source.text, term.source) && !containsTerm(translated, term.target)) {
      warnings.push(`Ordliste: «${term.source}» skal være «${term.target}»`);
    }
  }
  return { errors, warnings };
}

export type BatchValidation = {
  accepted: Map<string, string>;
  issues: Map<string, UnitIssues>;
};

/** Validate a provider response against the units that were sent. */
export function validateBatch(
  sent: readonly WireUnit[],
  received: readonly { id: string; text: string }[],
  glossary?: Glossary,
): BatchValidation {
  const accepted = new Map<string, string>();
  const issues = new Map<string, UnitIssues>();
  const byId = new Map<string, string>();
  const duplicates = new Set<string>();
  for (const r of received) {
    if (byId.has(r.id)) duplicates.add(r.id);
    byId.set(r.id, r.text);
  }

  for (const unit of sent) {
    const text = byId.get(unit.id);
    if (text === undefined) {
      issues.set(unit.id, { errors: ["Mangler i svaret"], warnings: [] });
      continue;
    }
    const result = validateUnit(unit, text, glossary);
    if (duplicates.has(unit.id)) result.errors.push("Kom flere ganger i svaret");
    if (result.errors.length === 0) accepted.set(unit.id, text);
    if (result.errors.length || result.warnings.length) issues.set(unit.id, result);
  }
  return { accepted, issues };
}
