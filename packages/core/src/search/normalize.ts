/** Longest query the search looks at. Anything after it is ignored, so ranking stays cheap. */
export const MAX_QUERY_LENGTH = 200;

/**
 * Lowercase, NFC, punctuation to spaces, single spaces, trimmed. Letters from every script are
 * kept, so æ, ø, å, ü, ñ and ł survive. Used for both the query and the text it is matched against,
 * so the two always agree.
 */
export function normalizeText(raw: string): string {
  return raw
    .normalize("NFC")
    .toLocaleLowerCase("nb")
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function normalizeQuery(raw: string): string {
  return normalizeText(raw.slice(0, MAX_QUERY_LENGTH));
}

export function tokenize(text: string): string[] {
  const normalized = normalizeText(text);
  return normalized ? normalized.split(" ") : [];
}

/**
 * Words that carry no meaning on their own in the five site languages. They still count for
 * the exact-phrase match, but a document is never a hit because of them alone.
 */
export const STOPWORDS: ReadonlySet<string> = new Set([
  // nb
  "jeg",
  "du",
  "vi",
  "har",
  "hatt",
  "en",
  "et",
  "ei",
  "og",
  "eller",
  "i",
  "på",
  "for",
  "til",
  "av",
  "med",
  "å",
  "om",
  "det",
  "den",
  "de",
  "er",
  "var",
  "hva",
  "hvor",
  "hvordan",
  "hvem",
  "min",
  "mitt",
  "mine",
  "meg",
  "kan",
  "skal",
  "må",
  "få",
  "fått",
  "som",
  "fra",
  "ikke",
  // en
  "the",
  "a",
  "an",
  "of",
  "to",
  "in",
  "on",
  "my",
  "is",
  "how",
  "what",
  "do",
  "can",
  "and",
  "or",
  // es
  "el",
  "la",
  "los",
  "las",
  "del",
  "un",
  "una",
  "y",
  "mi",
  "que",
  "como",
  // de
  "der",
  "die",
  "das",
  "ein",
  "eine",
  "und",
  "ich",
  "mein",
  "wie",
  "was",
  "ist",
  // pl
  "w",
  "z",
  "na",
  "jak",
  "co",
  "się",
]);
