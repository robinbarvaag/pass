import { defineQuery } from "groq";

// «Søk eller spør» (PLAN §6.7). Everything the search can find for $lang, with nb fallback.
// It takes only $lang: the visitor's query is never sent to Sanity and never becomes part of a
// cache key. Ranking is done per request in @autopass/core/search.

/**
 * Tasks with field-level i18n resolved; synonyms from both $lang and nb so a bokmål word also
 * works on /en. Pages in $lang and nb with the ids of their translations, so the app can drop a
 * nb page that has a $lang version. Rules and fritak types link to a page, task or flow.
 */
export const SEARCH_QUERY = defineQuery(`{
  "tasks": *[_type == "task" && defined(slug)] | order(orderRank asc){
    _id, icon, engineTask,
    "title": coalesce(title[language == $lang][0].value, title[language == "nb"][0].value),
    "titleLang": select(defined(title[language == $lang][0].value) => $lang, "nb"),
    "description": coalesce(description[language == $lang][0].value, description[language == "nb"][0].value),
    "intro": coalesce(intro[language == $lang][0].value, intro[language == "nb"][0].value),
    "synonyms": synonyms[language in [$lang, "nb"]].value,
    "slug": coalesce(slug[language == $lang][0].value, slug[language == "nb"][0].value),
    "language": select(defined(slug[language == $lang][0].value) => $lang, "nb")
  },
  "pages": *[_type == "page" && language in [$lang, "nb"] && defined(slug.current)] | order(title asc){
    _id, title, lead, language, textLang,
    "slug": slug.current,
    "headings": body[_type == "block" && style in ["h2", "h3", "h4"]].children[].text,
    "questions": faqs[].question,
    "text": pt::text(body[_type == "block"]),
    "translations": *[_type == "translation.metadata" && references(^._id)][0].translations[].value._ref
  },
  "rules": *[_type == "rule"] | order(_id asc){
    _id,
    "title": coalesce(title[language == $lang][0].value, title[language == "nb"][0].value),
    "titleLang": select(defined(title[language == $lang][0].value) => $lang, "nb"),
    "text": coalesce(text[language == $lang][0].value, text[language == "nb"][0].value),
    "sourcePage": sourcePage._ref,
    "taskIds": tasks[]._ref
  },
  "fritakTypes": *[_type == "fritakType" && defined(fritakId)] | order(orderRank asc){
    _id, fritakId,
    "title": coalesce(title[language == $lang][0].value, title[language == "nb"][0].value),
    "titleLang": select(defined(title[language == $lang][0].value) => $lang, "nb"),
    "description": coalesce(description[language == $lang][0].value, description[language == "nb"][0].value)
  }
}`);
