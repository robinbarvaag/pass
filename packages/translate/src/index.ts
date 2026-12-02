// Pure TS: safe in the Studio bundle. Providers live under ./server (server only).
export {
  applyFieldTranslations,
  buildDocumentTranslation,
  finalizeText,
  type PatchOperation,
  type Translations,
} from "./apply";
export {
  extractDocumentUnits,
  extractFieldUnits,
  isI18nArray,
  SOURCE_LANGUAGE,
} from "./extract";
export { BUILTIN_KEEP, buildGlossary, type GlossaryInput } from "./glossary";
export { getAtPath, pathToString } from "./path";
export { languageName } from "./prompt";
export {
  type Collected,
  type CollectOptions,
  collectReferenced,
  publishedId,
  referencedIds,
  scopeUnits,
  unscopeTranslations,
} from "./refs";
export { toSlug } from "./slug";
export {
  chunkUnits,
  type TranslateBody,
  type TranslateOptions,
  type TranslateResult,
  translateBodySchema,
  translateUnits,
} from "./translate";
export type * from "./types";
export { validateBatch, validateUnit } from "./validate";
