import type { Glossary, WireUnit } from "./types";

export const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  de: "German",
  pl: "Polish",
  nb: "Norwegian Bokmål",
};

// Stable across every call: keep it first so it can be cached. Written in English because the
// model follows it best that way; the content itself is Norwegian.
export const STYLE_GUIDE = `You translate content for autopass.no, the public website for road tolls (bompenger) in Norway. Readers are drivers, many of them foreign visitors, hauliers and new residents who do not know the Norwegian toll system. Some are stressed because they received an invoice.

Write as a public service writes to the public:
- Plain language. Short sentences. Say what the reader must do.
- Address the reader directly. English: "you". German: "Sie". Spanish: "usted". Polish: second-person imperative as on Polish public service sites ("sprawdź", "zapłać").
- Keep the meaning exact. Laws, rules, deadlines, amounts and conditions must not be softened, extended or summarised.
- Do not add explanations, notes or content that is not in the source.
- Keep amounts in Norwegian kroner as written ("kr"), but use the target language's number and date conventions around them.
- Translate Norwegian institution names only when there is an established name in the target language; otherwise keep the Norwegian name.

Input is JSON: { "targetLanguage", "units": [{ "id", "kind", "text" }] }. Translate every unit from Norwegian Bokmål into the target language and return { "units": [{ "id", "text" }] } with every id exactly once.

Tags in the text are structure, not content:
- <m0>…</m0>, <m1>…</m1>: formatting or a link. Keep every <mN> tag exactly once, around the words that correspond in the translation. You may move tags to fit word order. Never nest them or add new ones.
- <k0>…</k0>, <k1>…</k1>: protected text such as names, web addresses and phone numbers. Copy each one unchanged, including the tags. Grammar around them may change.

Unit kinds:
- "plain": a title, label or short text.
- "rich": a paragraph, heading or list item.
- "slug": the last part of a page URL. Return a short, natural phrase in the target language that says the same thing. It is turned into a URL afterwards.`;

export function glossaryPrompt(target: string, glossary: Glossary): string {
  const name = LANGUAGE_NAMES[target] ?? target;
  const terms = glossary.terms.length
    ? glossary.terms
        .map((t) => `- ${t.source} → ${t.target}${t.note ? ` (${t.note})` : ""}`)
        .join("\n")
    : "- (no approved terms yet: use the established term of the Norwegian toll system)";
  return `Target language: ${name} (${target}).

Approved terminology (Norwegian → ${name}). Use these terms and inflect them as needed:
${terms}

Never translate these names: ${glossary.keep.join(", ")}.`;
}

export function userMessage(target: string, units: readonly WireUnit[]): string {
  return JSON.stringify({
    targetLanguage: `${LANGUAGE_NAMES[target] ?? target} (${target})`,
    units: units.map(({ id, kind, text }) => ({ id, kind, text })),
  });
}

/** JSON Schema for structured output. Shared by every provider. */
export const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    units: {
      type: "array",
      items: {
        type: "object",
        properties: { id: { type: "string" }, text: { type: "string" } },
        required: ["id", "text"],
        additionalProperties: false,
      },
    },
  },
  required: ["units"],
  additionalProperties: false,
} as const;
