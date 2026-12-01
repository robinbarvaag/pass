/** A path into a Sanity document: field name, array index or `_key` selector. */
export type PathSegment = string | number | { _key: string };
export type Path = readonly PathSegment[];

/**
 * plain: a string field. rich: one Portable Text block, marks encoded as `<mN>` tags.
 * slug: translated as text, normalized to a URL slug afterwards.
 */
export type UnitKind = "plain" | "rich" | "slug";

/** What crosses the wire to the translation route: id, kind and source text (mark tags only). */
export type WireUnit = { id: string; kind: UnitKind; text: string };

/** A translatable unit extracted from a document. */
export type Unit = WireUnit & {
  path: Path;
  /** rich only: the marks of each `<mN>` tag, by N. */
  marks?: string[][];
};

export type UnitIssues = { errors: string[]; warnings: string[] };

/** An approved term translation for one target language (PLAN §5.3). */
export type GlossaryTerm = { source: string; target: string; note?: string };

/** Everything language-specific the model gets. Built per request from Sanity and LANGS. */
export type Glossary = {
  /** Never translated: product and company names. Wrapped in `<kN>` before the call. */
  keep: readonly string[];
  terms: readonly GlossaryTerm[];
  /** Style for this language, e.g. form of address. From LANGS in @autopass/cms/languages. */
  languageNote?: string;
};

export type Usage = {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
};

export type TranslateRequest = {
  /** BCP 47 language code, e.g. "en". */
  target: string;
  units: readonly WireUnit[];
  glossary: Glossary;
  signal?: AbortSignal;
};

export type TranslateResponse = {
  units: { id: string; text: string }[];
  model: string;
  usage: Usage;
};

/**
 * One translation backend (Anthropic API now, Microsoft Foundry later). Units in, units out:
 * the provider knows nothing about Sanity, tags or validation.
 */
export interface TranslationProvider {
  readonly name: string;
  translate(request: TranslateRequest): Promise<TranslateResponse>;
}
