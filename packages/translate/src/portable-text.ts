import { isObject } from "./path";
import { TAG_LIKE } from "./tags";

export type Span = { _type: "span"; _key: string; text: string; marks: string[] };
export type Block = {
  _type: "block";
  _key: string;
  children: unknown[];
  markDefs?: unknown[];
  [field: string]: unknown;
};

export function isBlock(value: unknown): value is Block {
  return isObject(value) && value._type === "block" && Array.isArray(value.children);
}

function isSpan(value: unknown): value is Span {
  return isObject(value) && value._type === "span" && typeof value.text === "string";
}

const sameMarks = (a: string[], b: string[]) =>
  a.length === b.length && [...a].sort().join("\0") === [...b].sort().join("\0");

/**
 * One block → one string, so the sentence is translated as a whole. Each run of marked text
 * becomes `<mN>…</mN>` with its marks in `marks[N]`. Whitespace-only marked runs lose their
 * marks (nothing to see, and models drop them).
 */
export function encodeBlock(block: Block): { text: string; marks: string[][] } | null {
  const runs: { text: string; marks: string[] }[] = [];
  for (const child of block.children) {
    if (!isSpan(child)) return null; // inline objects: not in our schema, leave block alone
    const marks = child.text.trim() ? (child.marks ?? []) : [];
    const last = runs.at(-1);
    if (last && sameMarks(last.marks, marks)) last.text += child.text;
    else runs.push({ text: child.text, marks: [...marks] });
  }
  if (!runs.some((r) => r.text.trim())) return null;
  if (runs.some((r) => TAG_LIKE.test(r.text))) {
    throw new Error(`Blokk ${block._key} inneholder tekst som ligner en tagg`);
  }

  const marks: string[][] = [];
  const text = runs
    .map((run) => {
      if (run.marks.length === 0) return run.text;
      const n = marks.push(run.marks) - 1;
      return `<m${n}>${run.text}</m${n}>`;
    })
    .join("");
  return { text, marks };
}

/** Translated, unprotected string → spans with the original marks. Keys are fresh per block. */
export function decodeSpans(blockKey: string, text: string, marks: string[][]): Span[] {
  const spans: Span[] = [];
  const push = (t: string, m: string[]) => {
    if (t) spans.push({ _type: "span", _key: `${blockKey}t${spans.length}`, text: t, marks: m });
  };
  let last = 0;
  for (const match of text.matchAll(/<m(\d+)>([\s\S]*?)<\/m\1>/g)) {
    push(text.slice(last, match.index), []);
    push(match[2] ?? "", marks[Number(match[1])] ?? []);
    last = (match.index ?? 0) + match[0].length;
  }
  push(text.slice(last), []);
  if (spans.length === 0) push(" ", []);
  return spans;
}
