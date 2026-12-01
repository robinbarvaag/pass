import { isI18nArray } from "./extract";
import { getAtPath, setAtPath } from "./path";
import { type Block, decodeSpans, isBlock } from "./portable-text";
import { toSlug } from "./slug";
import { unprotect } from "./tags";
import type { Unit } from "./types";

/** Final text for a unit: protection tags removed, slugs normalized. Mark tags stay for rich. */
export function finalizeText(unit: Unit, translated: string): string {
  const text = unprotect(translated);
  return unit.kind === "slug" ? toSlug(text) : text.trim();
}

/** Sanity patch operations, as accepted by `client.patch().…` and `patch.execute()`. */
export type PatchOperation =
  | { set: Record<string, unknown> }
  | { insert: { after: string; items: unknown[] } };

export type Translations = ReadonlyMap<string, string>;

type FieldResult<T> = { doc: T; patches: PatchOperation[] };

/**
 * Field-level i18n: put each translation into its internationalized array. Existing target
 * values are replaced in place (`set` on the item), missing ones are appended (`insert`), so
 * patches for different languages never overwrite each other.
 */
export function applyFieldTranslations<T>(
  doc: T,
  units: readonly Unit[],
  translations: Translations,
  target: string,
): FieldResult<T> {
  let next = doc;
  const patches: PatchOperation[] = [];

  for (const unit of units) {
    const translated = translations.get(unit.id);
    if (translated === undefined) continue;
    const array = getAtPath(next, unit.path);
    if (!isI18nArray(array)) throw new Error(`${unit.id} er ikke en språkliste`);
    const source = array.find((i) => i.language === "nb");
    if (!source) throw new Error(`${unit.id} mangler bokmål`);

    const value = finalizeText(unit, translated);
    const existing = array.find((i) => i.language === target);
    if (existing) {
      patches.push({
        set: { [`${unit.id}[_key==${JSON.stringify(existing._key)}].value`]: value },
      });
      next = setAtPath(
        next,
        unit.path,
        array.map((i) => (i === existing ? { ...i, value } : i)),
      );
    } else {
      const taken = new Set(array.map((i) => i._key));
      let key = target;
      for (let n = 2; taken.has(key); n++) key = `${target}${n}`;
      const item = { _key: key, _type: source._type, language: target, value };
      patches.push({ insert: { after: `${unit.id}[-1]`, items: [item] } });
      next = setAtPath(next, unit.path, [...array, item]);
    }
  }
  return { doc: next, patches };
}

/** Fields that belong to the source document and must not be copied into a translation. */
const SYSTEM_FIELDS = ["_id", "_rev", "_createdAt", "_updatedAt", "_system", "textLang"];

/**
 * Document-level i18n: a copy of the nb document in `target`, with every unit translated.
 * References, settings and keys are kept; returns the document without `_id`.
 */
export function buildDocumentTranslation<T extends Record<string, unknown>>(
  doc: T,
  units: readonly Unit[],
  translations: Translations,
  target: string,
): Record<string, unknown> {
  let next: Record<string, unknown> = { ...doc, language: target };
  for (const field of SYSTEM_FIELDS) delete next[field];

  for (const unit of units) {
    const translated = translations.get(unit.id);
    if (translated === undefined) continue;
    const text = finalizeText(unit, translated);
    if (unit.kind !== "rich") {
      next = setAtPath(next, unit.path, text);
      continue;
    }
    const block = getAtPath(next, unit.path);
    if (!isBlock(block)) throw new Error(`${unit.id} er ikke en tekstblokk`);
    const children = decodeSpans(block._key, text, unit.marks ?? []);
    next = setAtPath(next, unit.path, { ...block, children } satisfies Block);
  }
  return next;
}
