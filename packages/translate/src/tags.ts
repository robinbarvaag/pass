// Inline tags the model must preserve:
//   <mN>…</mN>  a run of Portable Text marks (link, bold). May move, must stay once.
//   <kN>…</kN>  protected text (names, URLs, phone numbers). Content must come back unchanged.
// Tags never nest inside the same kind; <kN> may sit inside <mN>.

const TAG = /<(\/?)([mk])(\d+)>/g;
const KEEP = /<k(\d+)>([\s\S]*?)<\/k\1>/g;

export const TAG_LIKE = /<\/?[mk]\d+>/;

type TagSummary = { m: Map<string, number>; k: Map<string, string>; problems: string[] };

function summarize(text: string): TagSummary {
  const m = new Map<string, number>();
  const k = new Map<string, string>();
  const problems: string[] = [];
  const open: Record<"m" | "k", string | null> = { m: null, k: null };

  for (const match of text.matchAll(TAG)) {
    const [, slash, kind, n] = match as unknown as [string, string, "m" | "k", string];
    const id = `${kind}${n}`;
    if (!slash) {
      if (open[kind]) problems.push(`<${id}> ligger inne i <${open[kind]}>`);
      open[kind] = id;
      if (kind === "m") m.set(id, (m.get(id) ?? 0) + 1);
    } else {
      if (open[kind] !== id) problems.push(`</${id}> lukker feil tagg`);
      open[kind] = null;
    }
  }
  if (open.m || open.k) problems.push(`<${open.m ?? open.k}> er ikke lukket`);

  for (const match of text.matchAll(KEEP)) {
    const id = `k${match[1]}`;
    if (k.has(id)) problems.push(`<${id}> forekommer flere ganger`);
    k.set(id, match[2] ?? "");
  }
  return { m, k, problems };
}

/** Errors when the translated text does not carry exactly the tags of the source. */
export function compareTags(source: string, translated: string): string[] {
  const a = summarize(source);
  const b = summarize(translated);
  const errors = [...b.problems];

  for (const [id] of a.m) {
    const count = b.m.get(id) ?? 0;
    if (count !== 1) errors.push(`<${id}> skal forekomme én gang, fant ${count}`);
  }
  for (const [id] of b.m) if (!a.m.has(id)) errors.push(`Ukjent tagg <${id}>`);

  for (const [id, content] of a.k) {
    const got = b.k.get(id);
    if (got === undefined) errors.push(`Beskyttet tekst <${id}> mangler («${content}»)`);
    else if (got !== content) errors.push(`Beskyttet tekst <${id}> er endret: «${got}»`);
  }
  for (const [id] of b.k) if (!a.k.has(id)) errors.push(`Ukjent tagg <${id}>`);
  return errors;
}

/** Remove <kN> wrappers, keeping their content. */
export function unprotect(text: string): string {
  return text.replace(KEEP, (_, _n, content: string) => content);
}

/** Plain text without any tags, for length checks. */
export function stripTags(text: string): string {
  return text.replace(TAG, "");
}
