import { z } from "zod";
import { protect } from "./protect";
import { unprotect } from "./tags";
import type { Glossary, TranslationProvider, UnitIssues, Usage, WireUnit } from "./types";
import { validateBatch } from "./validate";

/** Request body for the translation route. Limits keep one call bounded in cost and time. */
export const translateBodySchema = z.object({
  // Any BCP 47-ish code. The route checks it against the configured languages (LANGS).
  target: z.string().regex(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/),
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

/** Source text must not already contain our tags: we could not tell ours from theirs. */
function rejectTagLike(unit: WireUnit): string | null {
  if (/<\/?k\d+>/.test(unit.text)) return "Teksten inneholder noe som ligner en tagg (<kN>)";
  if (unit.kind !== "rich" && /<\/?m\d+>/.test(unit.text)) {
    return "Teksten inneholder noe som ligner en tagg (<mN>)";
  }
  return null;
}

export type TranslateOptions = { glossary: Glossary; signal?: AbortSignal };

/**
 * Translate units with any provider: protect names, chunk, call, validate, and retry the units
 * that failed validation once. Units that still fail are reported, never returned. Returned
 * texts have protection removed; rich texts keep their `<mN>` tags.
 */
export async function translateUnits(
  provider: TranslationProvider,
  body: TranslateBody,
  { glossary, signal }: TranslateOptions,
): Promise<TranslateResult> {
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
      for (const [id, text] of accepted) translations[id] = unprotect(text);
      for (const unit of sent) {
        const issue = found.get(unit.id);
        if (issue) issues[unit.id] = issue;
        else delete issues[unit.id];
        if (!accepted.has(unit.id)) failed.push(unit);
      }
    });
    return failed;
  };

  const protectedUnits: WireUnit[] = [];
  for (const unit of body.units) {
    const problem = rejectTagLike(unit);
    if (problem) issues[unit.id] = { errors: [problem], warnings: [] };
    else {
      const text = unit.kind === "slug" ? unit.text : protect(unit.text, glossary.keep);
      protectedUnits.push({ ...unit, text });
    }
  }

  const failed = protectedUnits.length ? await run(protectedUnits) : [];
  if (failed.length) await run(failed);
  return { translations, issues, model, usage };
}
