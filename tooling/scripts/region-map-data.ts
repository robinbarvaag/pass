// Builds the region map's geometry once, offline (PLAN T-14, K31, §6.10 «Kart uten grunnkart»).
//
//   bun run --cwd tooling/scripts region-map [--cache <dir>] [--tolerance <metres>]
//
// Source: Kartverket «kommuneinfo» (https://ws.geonorge.no/kommuneinfo/v1), the public API behind
// «Administrative enheter», kommune numbering from 2024. Open data, CC BY 4.0, «© Kartverket».
// No key; a generic client header and no personal details. The app never calls Kartverket for the
// map: it reads packages/core/fixtures/region-map.json and draws an inline SVG (no tiles, no
// third-party scripts).
//
// Each kommune area includes its sea area out to the baseline, so the coast is drawn as the
// administrative outline, not the shoreline. That is deliberate: it is lighter, reads as one
// calm shape at small sizes and needs no clipping against a coastline dataset.
//
// Geometry is projected in EUREF89 UTM zone 33 (EPSG:25833), Kartverket's national projection,
// scaled to kilometres and flipped so y grows downwards (SVG). Borders are simplified with
// Douglas–Peucker per shared arc, so two neighbours always get the same simplified border
// (topology-preserving: no gaps or overlaps between kommuner).
//
// The BPS for each kommune is resolved with resolveActor from the demo routing data
// (packages/core/fixtures/demo-routing.json, «Eksempeldata»), the only place routing happens
// (AGENTS.md). Kommuner the engine cannot place get «ukjent».

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import demo from "@autopass/core/fixtures/demo-routing.json";
import { resolveActor, routingDataSchema } from "@autopass/core/routing";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(here, "../../packages/core/fixtures/region-map.json");
const API = "https://ws.geonorge.no/kommuneinfo/v1";
const HEADERS = { "User-Agent": "autopass-prototype-data-script", Accept: "application/json" };
const CRS = "25833";

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const CACHE = path.resolve(flag("--cache") ?? path.join(tmpdir(), "autopass-region-map"));
/** Douglas–Peucker tolerance in metres. 1 SVG unit is 1 km. */
const TOLERANCE = Number(flag("--tolerance") ?? 700);
/** Parts smaller than this (km²) are dropped unless they are the kommune's largest part. */
const MIN_PART_KM2 = 6;

type Pt = [number, number];
type Ring = Pt[];
type Polygon = Ring[];

type KommuneListItem = { kommunenummer: string; kommunenavn: string; kommunenavnNorsk: string };
type FylkeListItem = { fylkesnummer: string; fylkesnavn: string };
type Omrade = { omrade: { type: "MultiPolygon" | "Polygon"; coordinates: unknown } };

async function getJson<T>(url: string, attempt = 0): Promise<T> {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    if (attempt < 3 && res.status >= 500) {
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
      return getJson(url, attempt + 1);
    }
    throw new Error(`${res.status} ${url}`);
  }
  return (await res.json()) as T;
}

async function cached<T>(name: string, url: string): Promise<T> {
  const file = path.join(CACHE, name);
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    const data = await getJson<T>(url);
    await writeFile(file, JSON.stringify(data));
    return data;
  }
}

async function pool<T, R>(items: T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i] as T);
      }
    }),
  );
  return out;
}

// --- geometry --------------------------------------------------------------------------------

const keyOf = (p: Pt) => `${Math.round(p[0])},${Math.round(p[1])}`;

function polygonsOf(o: Omrade["omrade"]): Polygon[] {
  const coords = o.coordinates as number[][][][] | number[][][];
  const polys = (o.type === "Polygon" ? [coords] : coords) as number[][][][];
  return polys.map((poly) =>
    poly.map((ring) => {
      const pts = ring.map(([x, y]) => [x as number, y as number] as Pt);
      // Closed rings repeat the first point; drop it so every vertex appears once.
      const first = pts[0];
      const last = pts.at(-1);
      if (first && last && keyOf(first) === keyOf(last)) pts.pop();
      return pts;
    }),
  );
}

function ringArea(r: Ring): number {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const p = r[i] as Pt;
    const q = r[j] as Pt;
    a += (q[0] + p[0]) * (q[1] - p[1]);
  }
  return a / 2;
}

function segDist(p: Pt, a: Pt, b: Pt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len)) : 0;
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function douglasPeucker(pts: Pt[], tol: number): Pt[] {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = 1;
  keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop() as [number, number];
    let max = 0;
    let at = -1;
    for (let i = s + 1; i < e; i++) {
      const d = segDist(pts[i] as Pt, pts[s] as Pt, pts[e] as Pt);
      if (d > max) {
        max = d;
        at = i;
      }
    }
    if (at >= 0 && max > tol) {
      keep[at] = 1;
      stack.push([s, at], [at, e]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

// --- main ------------------------------------------------------------------------------------

await mkdir(CACHE, { recursive: true });
const routing = routingDataSchema.parse(demo);
const fylker = await cached<FylkeListItem[]>("fylker.json", `${API}/fylker`);
const list = await cached<KommuneListItem[]>("kommuner.json", `${API}/kommuner`);
list.sort((a, b) => a.kommunenummer.localeCompare(b.kommunenummer));
console.log(`${list.length} kommuner from Kartverket, cache ${CACHE}`);

const areas = await pool(list, 6, (k) =>
  cached<Omrade>(
    `${k.kommunenummer}.json`,
    `${API}/kommuner/${k.kommunenummer}/omrade?utkoordsys=${CRS}`,
  ),
);

// Which kommuner use each vertex. Neighbours share exact coordinates in the source.
const kommunePolys = areas.map((a) => polygonsOf(a.omrade));
const owners = new Map<string, Set<number>>();
kommunePolys.forEach((polys, ki) => {
  for (const poly of polys)
    for (const ring of poly)
      for (const p of ring) {
        const k = keyOf(p);
        const set = owners.get(k) ?? new Set<number>();
        set.add(ki);
        owners.set(k, set);
      }
});
const sigOf = (p: Pt) => [...(owners.get(keyOf(p)) ?? [])].sort((a, b) => a - b).join(",");

// Each arc between junctions is simplified once, in a canonical direction, and reused.
const arcCache = new Map<string, Pt[]>();
function simplifyArc(arc: Pt[]): Pt[] {
  const keys = arc.map(keyOf);
  const fwd = keys.join(";");
  const rev = [...keys].reverse().join(";");
  const reversed = rev < fwd;
  const id = reversed ? rev : fwd;
  let out = arcCache.get(id);
  if (!out) {
    out = douglasPeucker(reversed ? [...arc].reverse() : arc, TOLERANCE);
    arcCache.set(id, out);
  }
  return reversed ? [...out].reverse() : out;
}

function simplifyRing(ring: Ring): Ring {
  const n = ring.length;
  const sigs = ring.map(sigOf);
  const junctions: number[] = [];
  for (let i = 0; i < n; i++) {
    const prev = sigs[(i - 1 + n) % n];
    const next = sigs[(i + 1) % n];
    if (sigs[i] !== prev || sigs[i] !== next) junctions.push(i);
  }
  if (!junctions.length) {
    // A ring with one owner set all round (island or enclave): start at its smallest key.
    let min = 0;
    for (let i = 1; i < n; i++) if (keyOf(ring[i] as Pt) < keyOf(ring[min] as Pt)) min = i;
    junctions.push(min);
  }
  const out: Pt[] = [];
  for (let j = 0; j < junctions.length; j++) {
    const from = junctions[j] as number;
    const to = junctions[(j + 1) % junctions.length] as number;
    const arc: Pt[] = [];
    for (let i = from; ; i = (i + 1) % n) {
      arc.push(ring[i] as Pt);
      if (arc.length > 1 && i === to) break;
      if (arc.length > n + 1) break;
    }
    const simple = simplifyArc(arc);
    out.push(...simple.slice(0, -1));
  }
  return out;
}

let minX = Number.POSITIVE_INFINITY;
let minY = Number.POSITIVE_INFINITY;
let maxX = Number.NEGATIVE_INFINITY;
let maxY = Number.NEGATIVE_INFINITY;
const simplified = kommunePolys.map((polys) => {
  const parts = polys
    .map((poly) => poly.map(simplifyRing).filter((r) => r.length >= 3))
    .filter((poly) => poly.length > 0);
  const sizes = parts.map((poly) => Math.abs(ringArea(poly[0] as Ring)) / 1e6);
  const largest = Math.max(...sizes);
  const kept = parts.filter((_, i) => (sizes[i] as number) >= MIN_PART_KM2 || sizes[i] === largest);
  for (const poly of kept)
    for (const ring of poly)
      for (const [x, y] of ring) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
  return kept;
});

const PAD = 4;
const toSvg = ([x, y]: Pt): Pt => [
  Math.round((x - minX) / 1000) + PAD,
  Math.round((maxY - y) / 1000) + PAD,
];

function pathOf(polys: Polygon[]): string {
  let d = "";
  for (const poly of polys)
    for (const ring of poly) {
      const pts = ring.map(toSvg).filter((p, i, all) => {
        const prev = all[(i - 1 + all.length) % all.length] as Pt;
        return all.length < 2 || p[0] !== prev[0] || p[1] !== prev[1];
      });
      if (pts.length < 3) continue;
      const [first, ...rest] = pts as [Pt, ...Pt[]];
      d += `M${first[0]} ${first[1]}`;
      let prev = first;
      let seg = "";
      for (const p of rest) {
        const dx = p[0] - prev[0];
        const dy = p[1] - prev[1];
        seg += `${seg ? " " : ""}${dx} ${dy}`.replace(/ -/g, "-");
        prev = p;
      }
      d += `l${seg.replace(/^ /, "")}z`;
    }
  return d;
}

/** Bounding box in SVG units, [x0, y0, x1, y1]: the map zooms to a company's kommuner with it. */
function boxOf(polys: Polygon[]): [number, number, number, number] {
  const pts = polys.flatMap((poly) => (poly[0] ?? []).map(toSvg));
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** A point well inside the largest part, for the «selected» dot: best of a grid by edge distance. */
function labelPoint(polys: Polygon[]): Pt {
  let best: Polygon | undefined;
  let bestArea = -1;
  for (const poly of polys) {
    const a = Math.abs(ringArea(poly[0] as Ring));
    if (a > bestArea) {
      bestArea = a;
      best = poly;
    }
  }
  const rings = (best ?? []).map((r) => r.map(toSvg));
  const outer = rings[0] ?? [];
  const xs = outer.map((p) => p[0]);
  const ys = outer.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const inside = (p: Pt) => {
    let c = false;
    for (const r of rings)
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
        const a = r[i] as Pt;
        const b = r[j] as Pt;
        if (
          a[1] > p[1] !== b[1] > p[1] &&
          p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]
        )
          c = !c;
      }
    return c;
  };
  const edge = (p: Pt) => {
    let d = Number.POSITIVE_INFINITY;
    for (const r of rings)
      for (let i = 0, j = r.length - 1; i < r.length; j = i++)
        d = Math.min(d, segDist(p, r[i] as Pt, r[j] as Pt));
    return d;
  };
  let pick: Pt = [Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2)];
  let pickD = -1;
  const steps = 24;
  for (let i = 0; i <= steps; i++)
    for (let j = 0; j <= steps; j++) {
      const p: Pt = [x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * j) / steps];
      if (!inside(p)) continue;
      const d = edge(p);
      if (d > pickD) {
        pickD = d;
        pick = [Math.round(p[0]), Math.round(p[1])];
      }
    }
  return pick;
}

// Kommuner with an official Sámi name: the language, so the list can mark it (WCAG 3.1.2).
// North Sámi («se») unless listed here: South Sámi («sma») and Lule Sámi («smj»).
const SAMI_LANG: Record<string, string> = {
  "1826": "sma",
  "5025": "sma",
  "5041": "sma",
  "5043": "sma",
  "1875": "smj",
};

const fylkeName = new Map(fylker.map((f) => [f.fylkesnummer, f.fylkesnavn]));
const nameCount = new Map<string, number>();
for (const k of list)
  nameCount.set(k.kommunenavnNorsk, (nameCount.get(k.kommunenavnNorsk) ?? 0) + 1);

const missingInRouting: string[] = [];
const kommuner = list.map((k, i) => {
  const nr = k.kommunenummer;
  const result = resolveActor({ task: "finn-bps", kommunenr: nr }, routing);
  const bps = result.kind === "actor" ? result.actor : "ukjent";
  if (bps === "ukjent") missingInRouting.push(`${nr} ${k.kommunenavnNorsk}`);
  const duplicate = (nameCount.get(k.kommunenavnNorsk) ?? 0) > 1;
  const name = duplicate
    ? `${k.kommunenavnNorsk} (${fylkeName.get(nr.slice(0, 2)) ?? nr.slice(0, 2)})`
    : k.kommunenavnNorsk;
  const polys = simplified[i] as Polygon[];
  return {
    nr,
    name,
    ...(k.kommunenavn !== k.kommunenavnNorsk
      ? { official: k.kommunenavn, officialLang: SAMI_LANG[nr] ?? "se" }
      : {}),
    bps,
    c: labelPoint(polys),
    b: boxOf(polys),
    d: pathOf(polys),
  };
});
const missingInMap = Object.keys(routing.kommuner).filter(
  (nr) => !list.some((k) => k.kommunenummer === nr),
);

const fixture = {
  source: "Kartverket, kommuneinfo (Administrative enheter), https://ws.geonorge.no/kommuneinfo/v1",
  attribution: "© Kartverket",
  license: "CC BY 4.0",
  fetched: new Date().toISOString().slice(0, 10),
  projection: "EPSG:25833, 1 unit = 1 km, y down",
  tolerance: TOLERANCE,
  /** BPS per kommune from demo-routing.json via resolveActor: eksempeldata, not the client's list. */
  bpsSource: "demo",
  viewBox: [
    0,
    0,
    Math.round((maxX - minX) / 1000) + 2 * PAD,
    Math.round((maxY - minY) / 1000) + 2 * PAD,
  ],
  kommuner,
};

// Biome's JSON style: two-space indent, short number arrays on one line.
const json = `${JSON.stringify(fixture, null, 2).replace(
  /\[\s+(-?\d+(?:,\s+-?\d+)*)\s+\]/g,
  (_m, nums: string) => `[${nums.split(/,\s+/).join(", ")}]`,
)}\n`;
await writeFile(OUT, json);
console.log(
  `${kommuner.length} kommuner, ${arcCache.size} arcs, ${(json.length / 1024).toFixed(0)} KB → ${OUT}`,
);
if (missingInRouting.length)
  console.log(`No BPS in routing data («ukjent»): ${missingInRouting.join(", ")}`);
if (missingInMap.length)
  console.log(`In routing data but not in Kartverket's list: ${missingInMap.join(", ")}`);
