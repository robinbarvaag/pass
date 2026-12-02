export {
  classifyQuery,
  detectPersonalData,
  type PersonalDataKind,
  type QueryClass,
} from "./classify";
export { MAX_QUERY_LENGTH, normalizeQuery, normalizeText, STOPWORDS, tokenize } from "./normalize";
export {
  FIELD_WEIGHTS,
  makeSnippet,
  type QueryTerm,
  queryTerms,
  type RankOptions,
  rankDocuments,
  type SearchDocument,
  type SearchHit,
  type SearchMatch,
  type SnippetOptions,
} from "./rank";
export { foldPlaceText, matchRouteQuery, type RouteMatch, type RoutePlace } from "./route-query";
export {
  buildSynonymIndex,
  DEFAULT_SYNONYM_INDEX,
  SEARCH_SYNONYMS,
  type SynonymIndex,
} from "./synonyms";
