import type { Glossary, GlossaryTerm } from "./types";

/** Product names that are never translated, whatever the glossary in Sanity says. */
export const BUILTIN_KEEP: readonly string[] = ["AutoPASS Samvirke", "AutoPASS", "autopass.no"];

export type GlossaryInput = {
  /** Extra names to keep, e.g. every actor name from Sanity. */
  keep?: readonly (string | null | undefined)[];
  /** Glossary entries; `target` empty means «no approved translation in this language yet». */
  terms?: readonly {
    source?: string | null;
    target?: string | null;
    note?: string | null;
    keep?: boolean | null;
  }[];
  languageNote?: string | null;
};

/** Build the glossary for one language from Sanity data. Drops blanks and duplicates. */
export function buildGlossary(input: GlossaryInput = {}): Glossary {
  const keep = new Set(BUILTIN_KEEP);
  const terms: GlossaryTerm[] = [];
  for (const name of input.keep ?? []) if (name?.trim()) keep.add(name.trim());
  for (const t of input.terms ?? []) {
    const source = t.source?.trim();
    if (!source) continue;
    if (t.keep) {
      keep.add(source);
      continue;
    }
    const target = t.target?.trim();
    if (target) terms.push({ source, target, ...(t.note?.trim() && { note: t.note.trim() }) });
  }
  return {
    keep: [...keep],
    terms,
    ...(input.languageNote?.trim() && { languageNote: input.languageNote.trim() }),
  };
}
