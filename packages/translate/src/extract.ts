import { isObject, pathToString } from "./path";
import { encodeBlock, isBlock } from "./portable-text";
import { protect } from "./protect";
import type { Path, PathSegment, Unit, UnitKind } from "./types";

export const SOURCE_LANGUAGE = "nb";

/** Field-level i18n values we translate. Url values are never translated. */
const I18N_TEXT_TYPE = /^internationalizedArray(String|Text)Value$/;
const I18N_ANY_TYPE = /^internationalizedArray\w*Value$/;

type I18nItem = { _key: string; _type: string; language: string; value?: unknown };

export function isI18nArray(value: unknown): value is I18nItem[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (item) =>
        isObject(item) &&
        typeof item.language === "string" &&
        typeof item._type === "string" &&
        I18N_ANY_TYPE.test(item._type),
    )
  );
}

const filled = (value: unknown) => typeof value === "string" && value.trim() !== "";

function segmentFor(item: unknown, index: number): PathSegment {
  return isObject(item) && typeof item._key === "string" ? { _key: item._key } : index;
}

function makeUnit(path: Path, kind: UnitKind, text: string, keep: readonly string[]): Unit {
  return { id: pathToString(path), path, kind, text: kind === "slug" ? text : protect(text, keep) };
}

export type FieldExtractOptions = {
  target: string;
  /** Skip values that already have a translation in `target`. Protects manual work. */
  onlyMissing?: boolean;
  keep?: readonly string[];
};

/**
 * Field-level i18n (task, actor, rule …): every internationalized string/text array with an nb
 * value becomes one unit. The rest of the document is never touched, so references, ids and
 * URLs cannot be translated by accident.
 */
export function extractFieldUnits(doc: unknown, options: FieldExtractOptions): Unit[] {
  const units: Unit[] = [];
  const keep = options.keep ?? [];

  const walk = (value: unknown, path: PathSegment[]) => {
    if (isI18nArray(value)) {
      const source = value.find((i) => i.language === SOURCE_LANGUAGE);
      if (!source || !I18N_TEXT_TYPE.test(source._type) || !filled(source.value)) return;
      const existing = value.find((i) => i.language === options.target);
      if (options.onlyMissing && existing && filled(existing.value)) return;
      const kind: UnitKind = path.at(-1) === "slug" ? "slug" : "plain";
      units.push(makeUnit(path, kind, source.value as string, keep));
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item, i) => {
        walk(item, [...path, segmentFor(item, i)]);
      });
      return;
    }
    if (isObject(value)) {
      for (const [key, child] of Object.entries(value)) {
        if (!key.startsWith("_")) walk(child, [...path, key]);
      }
    }
  };
  walk(doc, []);
  return units;
}

/** Plain string fields translated in document-level i18n types (page, notice). */
const DOC_TEXT_FIELDS = new Set(["title", "lead", "question", "role"]);
/** Never descended into: metadata, editor notes and language markers. */
const DOC_SKIP_FIELDS = new Set(["source", "language", "textLang", "reviewedAt"]);

export type DocumentExtractOptions = { keep?: readonly string[] };

/**
 * Document-level i18n (page, notice): a whitelist of string fields, the slug and every Portable
 * Text block at any depth (body, callouts, FAQ answers).
 */
export function extractDocumentUnits(doc: unknown, options: DocumentExtractOptions = {}): Unit[] {
  const units: Unit[] = [];
  const keep = options.keep ?? [];

  const walk = (value: unknown, path: PathSegment[]) => {
    if (Array.isArray(value)) {
      value.forEach((item, i) => {
        const itemPath = [...path, segmentFor(item, i)];
        if (isBlock(item)) {
          const encoded = encodeBlock(item);
          if (!encoded) return;
          const unit = makeUnit(itemPath, "rich", encoded.text, keep);
          units.push({ ...unit, marks: encoded.marks });
        } else walk(item, itemPath);
      });
      return;
    }
    if (!isObject(value) || "_ref" in value) return;
    for (const [key, child] of Object.entries(value)) {
      if (key.startsWith("_") || DOC_SKIP_FIELDS.has(key)) continue;
      if (DOC_TEXT_FIELDS.has(key) && filled(child)) {
        units.push(makeUnit([...path, key], "plain", child as string, keep));
      } else if (key === "slug" && isObject(child) && filled(child.current)) {
        units.push(makeUnit([...path, key, "current"], "slug", child.current as string, keep));
      } else walk(child, [...path, key]);
    }
  };
  walk(doc, []);
  return units;
}
