// Grounding without embeddings (prototype). Our published content is cut into passages and
// ranked with the deterministic ranking from «Søk eller spør» (@autopass/core/search). A follow-up
// question is ranked twice, alone and together with the question before it, and the two lists
// are fused with reciprocal rank fusion, so «Hva om jeg har brikke?» still finds the invoice page.
// Production (PLAN §6.9): Neon EU pgvector + tsvector, fused the same way (RRF).
import { queryTerms, rankDocuments, type SearchDocument, tokenize } from "@autopass/core/search";
import type { AssistantSource, ChatMessage } from "./protocol";

/** One published text the assistant may cite: a task, page, rule, fritak type or company. */
export type KnowledgeDoc = {
  id: string;
  kind: AssistantSource["kind"];
  title: string;
  /** Site-relative for our pages («/faktura»), absolute for a company's own site. */
  url: string;
  /** Language the text is written in (nb when it fell back). */
  lang: string;
  synonyms?: readonly string[] | undefined;
  summary?: string | undefined;
  headings?: readonly string[] | undefined;
  text?: string | undefined;
};

/** A passage of a document, sent to the model as one numbered source. */
export type Passage = {
  doc: KnowledgeDoc;
  text: string;
};

export type RetrievedSource = AssistantSource & { text: string };

const PASSAGE_CHARS = 900;
const MAX_SOURCES = 6;
const MAX_PASSAGES_PER_DOC = 2;
const RRF_K = 10;
/** A question this short after another one is read as a follow-up. */
const FOLLOW_UP_WORDS = 6;

/** Paragraphs joined into passages of about PASSAGE_CHARS characters. */
export function splitPassages(text: string, size = PASSAGE_CHARS): string[] {
  const paragraphs = text
    .split(/\n\s*\n|\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const out: string[] = [];
  let current = "";
  for (const p of paragraphs) {
    if (current && current.length + p.length + 1 > size) {
      out.push(current);
      current = "";
    }
    if (p.length > size) {
      // One very long paragraph: cut at sentence ends.
      for (const sentence of p.split(/(?<=[.!?])\s+/)) {
        if (current && current.length + sentence.length + 1 > size) {
          out.push(current);
          current = "";
        }
        current = current ? `${current} ${sentence}` : sentence;
      }
    } else {
      current = current ? `${current}\n${p}` : p;
    }
  }
  if (current) out.push(current);
  return out;
}

type PassageDoc = SearchDocument & { passage: Passage };

export function toPassageDocs(docs: readonly KnowledgeDoc[]): PassageDoc[] {
  return docs.flatMap((doc) => {
    const lead = [doc.summary].filter(Boolean).join(" ");
    const parts = doc.text ? splitPassages(doc.text) : [];
    const texts = parts.length ? parts : [lead || doc.title];
    return texts.map((text, i) => ({
      id: `${doc.id}#${i}`,
      title: doc.title,
      synonyms: doc.synonyms,
      // The lead and headings make every passage of a page findable by what the page is about.
      summary: doc.summary,
      headings: doc.headings,
      body: text,
      passage: { doc, text: i === 0 && lead && !text.includes(lead) ? `${lead}\n${text}` : text },
    }));
  });
}

const BM25_K1 = 1.2;
const BM25_B = 0.75;
/** A title word counts as this many body words in BM25. */
const TITLE_REPEAT = 3;

type Bm25Index = {
  docs: { item: PassageDoc; tf: Map<string, number>; length: number }[];
  avg: number;
  df: Map<string, number>;
};

function bm25Index(passages: readonly PassageDoc[]): Bm25Index {
  const df = new Map<string, number>();
  const docs = passages.map((item) => {
    const words = [
      ...Array.from({ length: TITLE_REPEAT }, () => tokenize(item.title)).flat(),
      ...(item.synonyms ?? []).flatMap((s) => tokenize(s)),
      ...tokenize(item.summary ?? ""),
      ...(item.headings ?? []).flatMap((h) => tokenize(h)),
      ...tokenize(item.body ?? ""),
    ];
    const tf = new Map<string, number>();
    for (const w of words) tf.set(w, (tf.get(w) ?? 0) + 1);
    for (const w of tf.keys()) df.set(w, (df.get(w) ?? 0) + 1);
    return { item, tf, length: words.length };
  });
  const avg = docs.reduce((sum, d) => sum + d.length, 0) / Math.max(1, docs.length);
  return { docs, avg, df };
}

/**
 * BM25 over the passages: rare words (a company name, «faktura») weigh more than words that are
 * everywhere («brikke»). A query word also matches words that start with it or its stem, so
 * «fakturaen» finds «faktura» and «bompengefaktura» is left to the phrase ranker.
 */
function bm25Rank(query: string, index: Bm25Index): PassageDoc[] {
  const terms = queryTerms(query);
  if (!terms.length) return [];
  const n = index.docs.length;
  const vocabulary = [...index.df.keys()];
  const expanded = terms.map((term) => {
    const words = new Map<string, number>();
    for (const { word, factor } of term.alternatives) {
      if (word.length < 3) {
        if (index.df.has(word)) words.set(word, Math.max(words.get(word) ?? 0, factor));
        continue;
      }
      for (const v of vocabulary) {
        if (v === word || (factor >= 0.9 && v.startsWith(word))) {
          words.set(v, Math.max(words.get(v) ?? 0, v === word ? factor : factor * 0.8));
        }
      }
    }
    return words;
  });
  const scored = index.docs.flatMap((d) => {
    let score = 0;
    for (const words of expanded) {
      let best = 0;
      for (const [word, factor] of words) {
        const tf = d.tf.get(word);
        if (!tf) continue;
        const df = index.df.get(word) ?? 0;
        const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
        const norm = tf + BM25_K1 * (1 - BM25_B + (BM25_B * d.length) / index.avg);
        best = Math.max(best, factor * idf * ((tf * (BM25_K1 + 1)) / norm));
      }
      score += best;
    }
    return score > 0 ? [{ item: d.item, score }] : [];
  });
  return scored
    .sort((a, b) => b.score - a.score || (a.item.id < b.item.id ? -1 : 1))
    .map((s) => s.item);
}

/** The question to rank with: the newest one, and the one before it for follow-ups. */
export function retrievalQueries(messages: readonly ChatMessage[]): string[] {
  const questions = messages.filter((m) => m.role === "user").map((m) => m.content);
  const last = questions.at(-1) ?? "";
  const previous = questions.at(-2);
  return previous ? [last, `${previous} ${last}`] : [last];
}

/**
 * The best passages for the conversation, numbered 1…n in rank order. Deterministic: the same
 * conversation and content always give the same sources.
 */
export function retrieve(
  messages: readonly ChatMessage[],
  docs: readonly KnowledgeDoc[],
  options: { maxSources?: number } = {},
): RetrievedSource[] {
  const max = options.maxSources ?? MAX_SOURCES;
  const passages = toPassageDocs(docs);
  const fused = new Map<string, { score: number; item: PassageDoc }>();
  const queries = retrievalQueries(messages);
  // A short follow-up («Hva om jeg har brikke?») leans on the question before it.
  const followUp = queries.length > 1 && (queries[0]?.split(/\s+/).length ?? 0) <= FOLLOW_UP_WORDS;
  const index = bm25Index(passages);
  const add = (list: readonly PassageDoc[], weight: number) =>
    list.forEach((item, rank) => {
      const entry = fused.get(item.id) ?? { score: 0, item };
      entry.score += weight / (RRF_K + rank + 1);
      fused.set(item.id, entry);
    });
  // Reciprocal rank fusion of the phrase-aware ranker from «Søk eller spør» and BM25, for the
  // newest question and (weighted up for a short follow-up) the one before it with it.
  queries.forEach((query, q) => {
    const weight = q === 0 ? (followUp ? 0.6 : 1) : followUp ? 1 : 0.6;
    add(
      rankDocuments(query, passages).map((h) => h.doc),
      weight,
    );
    add(bm25Rank(query, index), weight);
  });

  const ranked = [...fused.values()].sort(
    (a, b) => b.score - a.score || (a.item.id < b.item.id ? -1 : 1),
  );
  // One passage per document first, so the sources cover several pages; then second passages.
  const picked: Passage[] = [];
  const perDoc = new Map<string, number>();
  for (let round = 1; round <= MAX_PASSAGES_PER_DOC && picked.length < max; round++) {
    for (const { item } of ranked) {
      if (picked.length >= max) break;
      const id = item.passage.doc.id;
      const used = perDoc.get(id) ?? 0;
      if (used !== round - 1 || picked.includes(item.passage)) continue;
      perDoc.set(id, used + 1);
      picked.push(item.passage);
    }
  }
  return picked.map((p, i) => ({
    n: i + 1,
    id: p.doc.id,
    title: p.doc.title,
    url: p.doc.url,
    lang: p.doc.lang,
    kind: p.doc.kind,
    text: p.text,
  }));
}

/** Source numbers the answer cites as [n] or [n, m], in order of first use. */
export function citedNumbers(answer: string): number[] {
  const seen: number[] = [];
  for (const m of answer.matchAll(/\[(\d{1,2}(?:\s*[,–-]\s*\d{1,2})*)\]/g)) {
    for (const n of (m[1] ?? "").split(/\s*[,–-]\s*/).map(Number)) {
      if (Number.isInteger(n) && !seen.includes(n)) seen.push(n);
    }
  }
  return seen;
}
