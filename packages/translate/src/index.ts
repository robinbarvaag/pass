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
export { glossaryFor, KEEP_TERMS } from "./glossary";
export { getAtPath, pathToString } from "./path";
export { toSlug } from "./slug";
export {
  chunkUnits,
  type TranslateBody,
  type TranslateResult,
  translateBodySchema,
  translateUnits,
} from "./translate";
export type * from "./types";
export { validateBatch, validateUnit } from "./validate";
