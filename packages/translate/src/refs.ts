import { isObject } from "./path";
import type { Unit } from "./types";

/** `drafts.task-x` and `versions.r1.task-x` → `task-x`. */
export function publishedId(id: string): string {
  if (id.startsWith("drafts.")) return id.slice("drafts.".length);
  if (id.startsWith("versions.")) return id.split(".").slice(2).join(".");
  return id;
}

/** Every document this one points to (published ids, in order, no duplicates). */
export function referencedIds(doc: unknown): string[] {
  const ids = new Set<string>();
  const walk = (value: unknown) => {
    if (Array.isArray(value)) {
      for (const item of value) walk(item);
      return;
    }
    if (!isObject(value)) return;
    if (typeof value._ref === "string") {
      ids.add(publishedId(value._ref));
      return;
    }
    for (const [key, child] of Object.entries(value)) {
      if (!key.startsWith("_")) walk(child);
    }
  };
  walk(doc);
  return [...ids];
}

type RefDoc = { _id: string; _type: string };

export type CollectOptions<T extends RefDoc> = {
  /** Loads documents by published id (prefer the draft when there is one). Missing ids are left out. */
  load: (ids: string[]) => Promise<T[]>;
  /** Documents that are followed and returned. Others are counted in `skipped`, not followed. */
  accept: (doc: T) => boolean;
  /**
   * Published ids of documents that point *to* these (rules on a task page). Called for the
   * source and for each level of accepted documents; the ids are loaded and checked like any
   * other.
   */
  incoming?: (docs: RefDoc[]) => Promise<string[]>;
  /** Links followed from the source. 1 = only what the source links to (either way). */
  maxDepth?: number;
  /** Stop after this many documents, so one click never translates the whole dataset. */
  limit?: number;
};

export type Collected<T> = { docs: T[]; skipped: T[]; truncated: boolean };

/**
 * The documents shown together with `source`: what it references, what those reference, and so
 * on, breadth first, plus what points to them when `incoming` is given. The source itself is
 * never returned.
 */
export async function collectReferenced<T extends RefDoc>(
  source: RefDoc,
  { load, accept, incoming, maxDepth = 3, limit = 60 }: CollectOptions<T>,
): Promise<Collected<T>> {
  const seen = new Set([publishedId(source._id)]);
  const docs: T[] = [];
  const skipped: T[] = [];
  const linked = async (from: RefDoc[]) => {
    const ids = from.flatMap(referencedIds);
    if (incoming && from.length) ids.push(...(await incoming(from)));
    return [...new Set(ids.map(publishedId))].filter((id) => !seen.has(id));
  };
  let frontier = await linked([source]);
  let truncated = false;

  for (let depth = 1; depth <= maxDepth && frontier.length; depth++) {
    for (const id of frontier) seen.add(id);
    const accepted: T[] = [];
    for (const doc of await load(frontier)) {
      if (!accept(doc)) {
        skipped.push(doc);
        continue;
      }
      if (docs.length >= limit) {
        truncated = true;
        break;
      }
      docs.push(doc);
      accepted.push(doc);
    }
    if (truncated || depth === maxDepth) break;
    frontier = await linked(accepted);
  }
  return { docs, skipped, truncated };
}

const SEP = "::";

/** Units from several documents in one call: the id carries the document. */
export function scopeUnits(scope: string, units: readonly Unit[]): Unit[] {
  return units.map((unit) => ({ ...unit, id: `${scope}${SEP}${unit.id}` }));
}

/** The translations that belong to `scope`, keyed by the unit's own id again. */
export function unscopeTranslations(
  scope: string,
  translations: Record<string, string>,
): Map<string, string> {
  const prefix = `${scope}${SEP}`;
  const out = new Map<string, string>();
  for (const [id, text] of Object.entries(translations)) {
    if (id.startsWith(prefix)) out.set(id.slice(prefix.length), text);
  }
  return out;
}
