import { z } from "zod";
import { glossaryFor } from "./glossary";
import type { TranslationProvider, UnitIssues, Usage, WireUnit } from "./types";
import { validateBatch } from "./validate";

/** Request body for the translation route. Limits keep one call bounded in cost and time. */
export const translateBodySchema = z.object({
  target: z.enum(["en", "es", "de", "pl"]),
  units: z
    .array(
      z.object({
        id: z.string().min(1).max(500),
        kind: z.enum(["plain", "rich", "slug"]),
        text: z.string().min(1).max(8000),
      }),
    )
    .min(1)
    .max(600),
});
export type TranslateBody = z.infer<typeof translateBodySchema>;

export type TranslateResult = {
  translations: Record<string, string>;
  issues: Record<string, UnitIssues>;
  model: string;
  usage: Usage;
};

const MAX_CHARS_PER_CALL = 12_000;
const CONCURRENCY = 4;

export function chunkUnits<T extends WireUnit>(units: readonly T[], maxChars = MAX_CHARS_PER_CALL) {
  const chunks: T[][] = [];
  let current: T[] = [];
  let size = 0;
  for (const unit of units) {
    if (current.length && size + unit.text.length > maxChars) {
      chunks.push(current);
      current = [];
      size = 0;
    }
    current.push(unit);
    size += unit.text.length;
  }
  if (current.length) chunks.push(current);
  return chunks;
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>) {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i] as T);
    }
  });
  await Promise.all(workers);
  return results;
}

const addUsage = (a: Usage, b: Usage): Usage => ({
  inputTokens: a.inputTokens + b.inputTokens,
  outputTokens: a.outputTokens + b.outputTokens,
  cacheReadTokens: a.cacheReadTokens + b.cacheReadTokens,
  cacheWriteTokens: a.cacheWriteTokens + b.cacheWriteTokens,
});

/**
 * Translate units with any provider: chunk, call, validate, and retry the units that failed
 * validation once. Units that still fail are reported, never returned half-translated.
 */
export async function translateUnits(
  provider: TranslationProvider,
  body: TranslateBody,
  signal?: AbortSignal,
): Promise<TranslateResult> {
  const glossary = glossaryFor(body.target);
  const translations: Record<string, string> = {};
  const issues: Record<string, UnitIssues> = {};
  let usage: Usage = { inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 };
  let model = "";

  const run = async (units: readonly WireUnit[]) => {
    const chunks = chunkUnits(units);
    const responses = await mapLimit(chunks, CONCURRENCY, (chunk) =>
      provider.translate({
        target: body.target,
        units: chunk,
        glossary,
        ...(signal && { signal }),
      }),
    );
    const failed: WireUnit[] = [];
    responses.forEach((response, i) => {
      model = response.model;
      usage = addUsage(usage, response.usage);
      const sent = chunks[i] ?? [];
      const { accepted, issues: found } = validateBatch(sent, response.units, glossary);
      for (const [id, text] of accepted) translations[id] = text;
      for (const unit of sent) {
        const issue = found.get(unit.id);
        if (issue) issues[unit.id] = issue;
        else delete issues[unit.id];
        if (!accepted.has(unit.id)) failed.push(unit);
      }
    });
    return failed;
  };

  const failed = await run(body.units);
  if (failed.length) await run(failed);
  return { translations, issues, model, usage };
}
