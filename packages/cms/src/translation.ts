import "server-only";
import { buildGlossary, type Glossary } from "@autopass/translate";
import { defineQuery } from "groq";
import { client } from "./client";
import { TARGET_LANGS } from "./languages";

// Published only: a glossary term counts once an editor has published it.
export const TRANSLATION_GLOSSARY_QUERY = defineQuery(`{
  "terms": *[_type == "glossaryTerm"]{
    keep,
    note,
    "source": term[language == "nb"][0].value,
    "target": term[language == $lang][0].value
  },
  "names": *[_type == "actor" && defined(name)].name
}`);

/** The translation targets (LANGS minus nb), so the route accepts exactly what Studio offers. */
export function translationTarget(lang: string) {
  return TARGET_LANGS.find((l) => l.id === lang) ?? null;
}

/**
 * Everything language-specific for one translation call, read fresh from Sanity: the
 * glossary for `lang`, every actor name as «do not translate», and the note from LANGS.
 */
export async function translationGlossary(lang: string): Promise<Glossary> {
  const data = await client
    .withConfig({ useCdn: false, stega: false })
    .fetch(TRANSLATION_GLOSSARY_QUERY, { lang });
  return buildGlossary({
    keep: data.names,
    terms: data.terms,
    languageNote: translationTarget(lang)?.translationNote ?? null,
  });
}
