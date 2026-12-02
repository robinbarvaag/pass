// Search ladder step 2 (PLAN §6.7): «fra Flesland til Bergen sentrum» is a trip, not a text
// search. matchRouteQuery() recognises the trip patterns in the site languages and returns the two
// place ids, so the search page can send the user straight to the calculator with the form filled
// in. Pure and deterministic: no network, no fuzzy guessing. Both ends must name a known place.

export type RoutePlace = { id: string; names: readonly string[] };
export type RouteMatch = { from: string; to: string };

/** Lowercase, without diacritics (é → e, å → a, ø → o, æ → ae, ł → l), dashes kept as « - ». */
export function foldPlaceText(raw: string): string {
  return raw
    .toLocaleLowerCase("nb")
    .replace(/ø/g, "o")
    .replace(/æ/g, "ae")
    .replace(/ł/g, "l")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/['’]/g, "")
    .replace(/\s*[-‐‑‒–—―−]+\s*/g, " - ")
    .replace(/[^\p{L}\p{N}\s-]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const words = (folded: string): string[] => (folded ? folded.split(" ") : []);

/** The word before the start place. Everything in front of it is the question around the trip. */
const FROM_WORDS: Readonly<Record<string, readonly string[]>> = {
  fra: ["til", "-"],
  from: ["to", "-"],
  von: ["nach", "bis", "-"],
  desde: ["a", "hasta", "-"],
  de: ["a", "hasta", "-"],
  z: ["do", "-"],
};

/** Words between the two places when no «from» word came first. */
const BARE_SEPARATORS = ["til", "to", "nach", "-"] as const;

/** Leading phrases that only say «price of a trip». Folded, longest first. */
const LEADS = [
  "hva koster det a kjore",
  "hva koster det",
  "hva koster",
  "hvor mye koster det a kjore",
  "hvor mye koster det",
  "hvor mye koster",
  "hvor mye er bompengene",
  "pris for a kjore",
  "how much does it cost to drive",
  "how much does it cost",
  "how much is the toll",
  "how much is it",
  "how much",
  "what does it cost",
  "was kostet die maut",
  "was kostet es",
  "was kostet",
  "cuanto cuesta el peaje",
  "cuanto cuesta",
  "ile kosztuje przejazd",
  "ile kosztuje",
].map(words);

/** Single words that mark a price question; a query with one of them may omit the separator. */
const PRICE_WORDS = new Set([
  "bompenger",
  "bompengar",
  "bompengekalkulator",
  "bomstasjoner",
  "pris",
  "prisen",
  "kostnad",
  "toll",
  "tolls",
  "price",
  "cost",
  "maut",
  "peaje",
  "peajes",
  "oplata",
  "oplaty",
]);

/** Filler words allowed around the trip («å kjøre», «the trip»). */
const FILLER = new Set([
  "a",
  "kjore",
  "kjoring",
  "turen",
  "tur",
  "reise",
  "reisen",
  "det",
  "er",
  "the",
  "trip",
  "drive",
  "driving",
  "it",
  "is",
  "fahrt",
  "die",
  "el",
  "viaje",
  "za",
  "przejazd",
]);

function startsWith(list: readonly string[], prefix: readonly string[]): boolean {
  return prefix.length <= list.length && prefix.every((w, i) => list[i] === w);
}

function buildIndex(places: ReadonlyArray<RoutePlace>): Map<string, string> {
  const index = new Map<string, string>();
  for (const place of places) {
    for (const name of [place.id, ...place.names]) {
      const key = foldPlaceText(name);
      // The first place to claim a name keeps it, so the caller decides who owns «Bergen».
      if (key && !index.has(key)) index.set(key, place.id);
    }
  }
  return index;
}

/** Both halves must be whole place names, and two different places. */
function pair(
  index: Map<string, string>,
  left: readonly string[],
  right: readonly string[],
): RouteMatch | null {
  const from = index.get(left.join(" "));
  const to = index.get(right.join(" "));
  return from && to && from !== to ? { from, to } : null;
}

function splitOn(
  index: Map<string, string>,
  tokens: readonly string[],
  separators: readonly string[],
): RouteMatch | null {
  for (let i = 1; i < tokens.length - 1; i++) {
    if (!separators.includes(tokens[i] as string)) continue;
    const hit = pair(index, tokens.slice(0, i), tokens.slice(i + 1));
    if (hit) return hit;
  }
  return null;
}

/** «bompenger Flesland Bergen»: try every split point into two place names. */
function splitAnywhere(index: Map<string, string>, tokens: readonly string[]): RouteMatch | null {
  for (let i = 1; i < tokens.length; i++) {
    const hit = pair(index, tokens.slice(0, i), tokens.slice(i));
    if (hit) return hit;
  }
  return null;
}

function trimFiller(tokens: string[]): string[] {
  let start = 0;
  let end = tokens.length;
  while (start < end && FILLER.has(tokens[start] as string)) start++;
  while (end > start && FILLER.has(tokens[end - 1] as string)) end--;
  return tokens.slice(start, end);
}

/**
 * The trip in a search query, or null. Recognises «fra X til Y», «X til Y», «X – Y», «X-Y»,
 * «bompenger X Y», «hva koster det fra X til Y», «from X to Y», «X to Y», «von X nach Y»,
 * «de X a Y» and «z X do Y». Place names match whole, ignoring case and diacritics; each place
 * may have several names («Bergen lufthavn Flesland», «Flesland»).
 */
export function matchRouteQuery(
  query: string,
  places: ReadonlyArray<{ id: string; names: readonly string[] }>,
): RouteMatch | null {
  let tokens = words(foldPlaceText(query.slice(0, 200)));
  if (tokens.length < 2) return null;
  const index = buildIndex(places);

  // 1. A «from» word: what follows is the trip. The first one that works wins.
  for (let i = 0; i < tokens.length - 1; i++) {
    const separators = FROM_WORDS[tokens[i] as string];
    if (!separators) continue;
    const rest = trimFiller(tokens.slice(i + 1));
    const hit = splitOn(index, rest, separators) ?? splitAnywhere(index, rest);
    if (hit) return hit;
  }

  // 2. Strip the price question in front, then look for a separator between two places.
  let priced = false;
  for (let changed = true; changed && tokens.length; ) {
    changed = false;
    const lead = LEADS.find((l) => startsWith(tokens, l));
    if (lead) {
      tokens = tokens.slice(lead.length);
      priced = true;
      changed = true;
    } else if (PRICE_WORDS.has(tokens[0] as string)) {
      tokens = tokens.slice(1);
      priced = true;
      changed = true;
    } else if (FILLER.has(tokens[0] as string)) {
      tokens = tokens.slice(1);
      changed = true;
    }
  }
  // «Flesland Bergen bompenger»: the price word may also come last.
  while (tokens.length && PRICE_WORDS.has(tokens.at(-1) as string)) {
    tokens = tokens.slice(0, -1);
    priced = true;
  }
  tokens = trimFiller(tokens);

  const hit = splitOn(index, tokens, BARE_SEPARATORS);
  if (hit) return hit;
  // Two place names side by side only count as a trip when the query asked about a price.
  return priced ? splitAnywhere(index, tokens) : null;
}
