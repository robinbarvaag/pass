import { normalizeQuery, STOPWORDS, tokenize } from "./normalize";
import { DEFAULT_SYNONYM_INDEX, type SynonymIndex } from "./synonyms";

/** One thing the search can find: a task, a page, a rule or a fritak type. Text as written. */
export type SearchDocument = {
  id: string;
  title: string;
  /** Words people search with (task.synonyms), one per entry. */
  synonyms?: readonly string[] | undefined;
  /** Description, intro or lead. */
  summary?: string | undefined;
  headings?: readonly string[] | undefined;
  body?: string | undefined;
};

type Field = "title" | "synonyms" | "summary" | "headings" | "body";

/** A word in the title counts ten times a word in the body. */
export const FIELD_WEIGHTS: Readonly<Record<Field, number>> = {
  title: 10,
  synonyms: 6,
  summary: 3,
  headings: 3,
  body: 1,
};

/**
 * How well a document matched, best first: the whole query as a phrase in the title or a
 * synonym, every word somewhere, or only some of the words.
 */
export type SearchMatch = "phrase" | "all" | "some";

export type SearchHit<T extends SearchDocument> = { doc: T; score: number; match: SearchMatch };

export type RankOptions = {
  synonyms?: SynonymIndex;
  /** Maximum number of hits. Default: all. */
  limit?: number;
};

type Alternative = { word: string; factor: number };
export type QueryTerm = { token: string; alternatives: Alternative[] };

// Inflected forms: «fakturaen» finds «faktura», «invoices» finds «invoice». The stem then
// matches as a prefix, so «brikka» (brikk-) still finds «brikke».
const ENDINGS = ["ene", "ane", "en", "et", "er", "ar", "a", "s"];
const MIN_STEM = 4;

function stem(token: string): string | null {
  for (const ending of ENDINGS) {
    if (token.endsWith(ending) && token.length - ending.length >= MIN_STEM) {
      return token.slice(0, -ending.length);
    }
  }
  return null;
}

/** The words of a query that carry meaning, each with its stem and synonyms. */
export function queryTerms(query: string, synonyms: SynonymIndex = DEFAULT_SYNONYM_INDEX) {
  const tokens = [...new Set(tokenize(query))];
  const meaningful = tokens.filter((t) => !STOPWORDS.has(t));
  return (meaningful.length ? meaningful : tokens).map((token): QueryTerm => {
    const alternatives = new Map<string, number>([[token, 1]]);
    const add = (word: string, factor: number) => {
      if ((alternatives.get(word) ?? 0) < factor) alternatives.set(word, factor);
    };
    const s = stem(token);
    if (s) add(s, 0.9);
    for (const base of s ? [token, s] : [token]) {
      for (const synonym of synonyms.get(base) ?? []) add(synonym, 0.8);
    }
    return {
      token,
      alternatives: [...alternatives].map(([word, factor]) => ({ word, factor })),
    };
  });
}

/**
 * 1 for the same word, 0.6 when the word starts with it, 0.4 when it is inside a compound
 * («faktura» in «bompengefaktura»). Synonyms never match inside a word: «bill» must not find
 * «ferjebillett».
 */
function wordScore(alt: Alternative, words: ReadonlySet<string>): number {
  const { word: needle, factor } = alt;
  if (words.has(needle)) return 1;
  const inside = factor >= 0.9 && needle.length >= 4;
  let best = 0;
  for (const word of words) {
    if (needle.length >= 3 && word.startsWith(needle)) return 0.6;
    if (inside && best < 0.4 && word.includes(needle)) best = 0.4;
  }
  return best;
}

type PreparedField = { texts: string[]; words: Set<string> };

function prepare(values: readonly (string | undefined)[]): PreparedField {
  const texts: string[] = [];
  const words = new Set<string>();
  for (const value of values) {
    if (!value) continue;
    const tokens = tokenize(value);
    if (!tokens.length) continue;
    // Padded so a phrase only matches whole words.
    texts.push(` ${tokens.join(" ")} `);
    for (const token of tokens) words.add(token);
  }
  return { texts, words };
}

const MATCH_ORDER: Record<SearchMatch, number> = { phrase: 2, all: 1, some: 0 };

/**
 * Deterministic ranking without AI and without logging: tokenise, expand with stems and
 * synonyms, score per field and sort exact phrase > all words > some words, then by score,
 * then alphabetically. The same query and documents always give the same order.
 */
export function rankDocuments<T extends SearchDocument>(
  query: string,
  docs: readonly T[],
  options: RankOptions = {},
): SearchHit<T>[] {
  const normalized = normalizeQuery(query);
  const terms = queryTerms(normalized, options.synonyms);
  if (!terms.length) return [];
  const phrase = ` ${normalized} `;

  const hits: (SearchHit<T> & { matched: number })[] = [];
  for (const doc of docs) {
    const fields: Record<Field, PreparedField> = {
      title: prepare([doc.title]),
      synonyms: prepare(doc.synonyms ?? []),
      summary: prepare([doc.summary]),
      headings: prepare(doc.headings ?? []),
      body: prepare([doc.body]),
    };

    let score = 0;
    let matched = 0;
    for (const term of terms) {
      let found = false;
      for (const field of Object.keys(fields) as Field[]) {
        const { words } = fields[field];
        if (!words.size) continue;
        let best = 0;
        for (const alt of term.alternatives) {
          best = Math.max(best, alt.factor * wordScore(alt, words));
          if (best >= 1) break;
        }
        if (best > 0) {
          score += FIELD_WEIGHTS[field] * best;
          found = true;
        }
      }
      if (found) matched++;
    }
    if (!matched) continue;

    const inTitle = [...fields.title.texts, ...fields.synonyms.texts].some((t) =>
      t.includes(phrase),
    );
    if (inTitle) score += 20;
    if (fields.title.texts[0] === phrase) score += 20;
    if (
      !inTitle &&
      [...fields.summary.texts, ...fields.headings.texts, ...fields.body.texts].some((t) =>
        t.includes(phrase),
      )
    ) {
      score += 5;
    }

    const match: SearchMatch = inTitle ? "phrase" : matched === terms.length ? "all" : "some";
    hits.push({ doc, score: Math.round(score * 100) / 100, match, matched });
  }

  // With several words, a document that has under half of them is noise once something has all.
  const strong = terms.length > 1 && hits.some((h) => h.match !== "some");
  const kept = strong ? hits.filter((h) => h.matched * 2 >= terms.length) : hits;

  const ranked = kept
    .sort(
      (a, b) =>
        MATCH_ORDER[b.match] - MATCH_ORDER[a.match] ||
        b.score - a.score ||
        a.doc.title.localeCompare(b.doc.title, "nb") ||
        (a.doc.id < b.doc.id ? -1 : a.doc.id > b.doc.id ? 1 : 0),
    )
    .map(({ doc, score, match }) => ({ doc, score, match }));
  return options.limit === undefined ? ranked : ranked.slice(0, options.limit);
}

export type SnippetOptions = { maxLength?: number; synonyms?: SynonymIndex };

/**
 * A short extract of `text` around the first word of the query it contains, cut at word
 * boundaries with «…». Without a match, the start of the text.
 */
export function makeSnippet(text: string, query: string, options: SnippetOptions = {}): string {
  const maxLength = options.maxLength ?? 160;
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;

  // The earliest place a word starts with the query itself, else with a stem, else a synonym.
  const alternatives = queryTerms(normalizeQuery(query), options.synonyms)
    .flatMap((term) => term.alternatives)
    .filter(({ word }) => word.length >= 2)
    .sort((a, b) => b.factor - a.factor);
  let at = -1;
  let atFactor = 0;
  for (const { word, factor } of alternatives) {
    if (at >= 0 && factor < atFactor) break;
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const index = clean.search(new RegExp(`(?<![\\p{L}\\p{N}])${escaped}`, "iu"));
    if (index >= 0 && (at < 0 || index < at)) {
      at = index;
      atFactor = factor;
    }
  }
  // Then inside a compound, for the query and its stem only («faktura» in «bompengefaktura»).
  if (at < 0) {
    const lower = clean.toLocaleLowerCase("nb");
    for (const { word, factor } of alternatives) {
      const index = factor >= 0.9 && word.length >= 4 ? lower.indexOf(word) : -1;
      if (index >= 0 && (at < 0 || index < at)) at = index;
    }
  }

  let start = 0;
  if (at > maxLength / 4) {
    const from = clean.indexOf(" ", at - Math.floor(maxLength / 4));
    start = from >= 0 && from < at ? from + 1 : at;
  }
  let end = start + maxLength;
  if (end >= clean.length) {
    end = clean.length;
  } else {
    const space = clean.lastIndexOf(" ", end);
    if (space > start) end = space;
  }
  const body = clean.slice(start, end).replace(/[\s,.;:–-]+$/, "");
  return `${start > 0 ? "…" : ""}${body}${end < clean.length ? "…" : ""}`;
}
