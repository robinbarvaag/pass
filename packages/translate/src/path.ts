import type { Path, PathSegment } from "./types";

type Obj = Record<string, unknown>;

export function isObject(value: unknown): value is Obj {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Sanity patch path syntax: `handoffs[_key=="h0"].label`. Also used as the unit id. */
export function pathToString(path: Path): string {
  let out = "";
  for (const seg of path) {
    if (typeof seg === "string") out += out ? `.${seg}` : seg;
    else if (typeof seg === "number") out += `[${seg}]`;
    else out += `[_key==${JSON.stringify(seg._key)}]`;
  }
  return out;
}

function step(value: unknown, seg: PathSegment): unknown {
  if (typeof seg === "string") return isObject(value) ? value[seg] : undefined;
  if (!Array.isArray(value)) return undefined;
  if (typeof seg === "number") return value[seg];
  return value.find((item) => isObject(item) && item._key === seg._key);
}

export function getAtPath(doc: unknown, path: Path): unknown {
  let value = doc;
  for (const seg of path) value = step(value, seg);
  return value;
}

/** Immutable set. Throws if an intermediate segment is missing: units always point at data. */
export function setAtPath<T>(doc: T, path: Path, next: unknown): T {
  const [head, ...rest] = path;
  if (head === undefined) return next as T;
  const child = step(doc, head);
  if (rest.length > 0 && child === undefined) {
    throw new Error(`Fant ikke ${pathToString(path)}`);
  }
  const value = setAtPath(child, rest, next);
  if (typeof head === "string") {
    if (!isObject(doc)) throw new Error(`Forventet objekt ved ${head}`);
    return { ...doc, [head]: value } as T;
  }
  if (!Array.isArray(doc)) throw new Error("Forventet liste");
  const index =
    typeof head === "number"
      ? head
      : doc.findIndex((item) => isObject(item) && item._key === head._key);
  if (index < 0) throw new Error(`Fant ikke _key ${JSON.stringify(head)}`);
  const copy = doc.slice();
  copy[index] = value;
  return copy as T;
}
