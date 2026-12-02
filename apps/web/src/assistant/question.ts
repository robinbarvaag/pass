// Does a search look like a question for the assistant rather than a few search words? Then the
// panel on /sok starts by itself (PLAN §6.9: same field as «Søk eller spør»). Short keyword
// searches («faktura», «brikke») stay with the deterministic results only.

const QUESTION_WORDS = new Set([
  // nb / nn
  "hva",
  "kva",
  "hvem",
  "kven",
  "hvor",
  "kor",
  "hvordan",
  "korleis",
  "hvorfor",
  "kvifor",
  "når",
  "kan",
  "må",
  "skal",
  "bør",
  "er",
  "har",
  "får",
  "trenger",
  "gjelder",
  "koster",
  "finnes",
  // en
  "what",
  "who",
  "where",
  "how",
  "why",
  "when",
  "can",
  "do",
  "does",
  "is",
  "are",
  "should",
  "must",
  "will",
  "which",
  // es / de / pl
  "qué",
  "que",
  "quién",
  "cómo",
  "dónde",
  "cuándo",
  "puedo",
  "was",
  "wer",
  "wie",
  "wo",
  "warum",
  "wann",
  "kann",
  "muss",
  "co",
  "kto",
  "jak",
  "gdzie",
  "dlaczego",
  "kiedy",
  "czy",
]);

export function looksLikeQuestion(raw: string): boolean {
  const text = raw.trim();
  if (!text) return false;
  if (text.includes("?")) return true;
  const words = text.toLocaleLowerCase("nb").split(/\s+/).filter(Boolean);
  if (words.length >= 5) return true;
  return words.length >= 3 && QUESTION_WORDS.has(words[0] ?? "");
}
