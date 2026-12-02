// Fetches the calculator's data once, offline (PLAN §6.8, K40):
//   --stations  toll stations from NVDB, object type 45 «Bomstasjon» (Statens vegvesen, NLOD)
//   --routes    example route geometries from the public OSRM demo router (OpenStreetMap, ODbL)
// Without a flag it does both. The app never calls these services: it reads the fixtures in
// packages/toll-engine/fixtures. NVDB is the national road database, not a toll calculator, and
// OSRM is a router; neither is an existing toll API (AGENTS.md).
//
//   bun run --cwd tooling/scripts toll-data [--stations] [--routes]

import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  type BpsId,
  bearing,
  type ChargeDirection,
  type HourRule,
  haversine,
  type LonLat,
  NLOD_ATTRIBUTION,
  type Place,
  type Route,
  type RoutesFixture,
  type StationsFixture,
  simplify,
  type Tariffs,
  type TimeWindow,
  type TollStation,
} from "@autopass/toll-engine";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.resolve(here, "../../packages/toll-engine/fixtures");
const NVDB = "https://nvdbapiles.atlas.vegvesen.no";
// NVDB asks every client to identify itself. Generic on purpose: no personal details.
const HEADERS = { "X-Client": "autopass-prototype", Accept: "application/json" };
const OSRM = "https://router.project-osrm.org/route/v1/driving";
const today = new Date().toISOString().slice(0, 10);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// --- NVDB ------------------------------------------------------------------------------------

type Property = { id: number; navn: string; verdi?: unknown };
type NvdbObject = {
  id: number;
  egenskaper: Property[];
  geometri?: { wkt: string };
  lokasjon?: {
    geometri?: { wkt: string };
    kommuner?: number[];
    vegsystemreferanser?: { kortform?: string }[];
  };
};

/** NVDB property ids for type 45, by the name the mapping table uses. */
const P = {
  type: 9390,
  project: 10714,
  name: 1078,
  status: 13465,
  link: 10715,
  direction: 9414,
  small: 1820,
  smallZeroEmission: 13463,
  large: 1819,
  rushSmall: 9410,
  rushLarge: 9411,
  rushSmallZeroEmission: 13464,
  morningFrom: 9407,
  morningTo: 9408,
  afternoonFrom: 9405,
  afternoonTo: 9406,
  hourRule: 9412,
  hourRuleMinutes: 10952,
  hourRuleGroup: 10951,
  owner: 7992,
} as const;

const MAPPING: Record<string, string> = {
  "1078 Navn bomstasjon": "name",
  "10714 Navn bompengeanlegg": "project",
  "10715 Lenke til bomstasjon, 10714, 7992 Eier": "bps (by company name in the text)",
  "4752 Geometri, punkt (WKT, EPSG:4326, lat lon)": "position [lon, lat]",
  "9414 Innkrevningsretning": "direction: Med metrering → with, Mot metrering → against, else both",
  "Vegsystemreferanse ±20 m (vegnett/api/v4/veg)": "roadBearing (metering direction)",
  "1820 Takst liten bil": "tariffs.small",
  "13463 Takst liten elbil": "tariffs.smallZeroEmission",
  "1819 Takst stor bil": "tariffs.large",
  "9410 / 9411 / 13464 Rushtidstakst liten bil / stor bil / liten elbil": "rushTariffs",
  "9407–9408 Rushtid morgen, 9405–9406 Rushtid ettermiddag": "rushWindows",
  "9412 Timesregel, 10952 varighet, 10951 passeringsgruppe": "hourRule {kind, minutes, group}",
};

const NOTES = [
  "Bare «AutoPASS bomstasjon» er med. Ferjeinnkrevingspunkter, private veger og stasjoner der «Status» er «Under etablering» eller «Innkreving avsluttet» er utelatt.",
  "Stasjoner uten takst større enn 0 for noen takstgruppe er utelatt.",
  "Retning: «Innkrevningsretning» er tolket mot vegsystemreferansens metreringsretning. Vegens kurs er målt mellom punktene 20 m før og etter stasjonen.",
  "Rushtid brukes bare når både rushtakst og tidsvindu finnes. NVDB sier ikke hvilke dager rushtid gjelder; motoren antar mandag–fredag.",
  "Timesregel uten varighet antas å vare 60 minutter. Timesregel uten passeringsgruppe deles innen bompengeanlegget.",
  "NVDB har ikke: rabatt for nullutslipp der «Takst liten elbil» mangler (motoren antar 50 %), takst for ladbar hybrid, rabatt for tunge nullutslippskjøretøy, om timesregelen krever avtale, månedstak eller helligdager. Dette er antakelser til kundens prisdata finnes (PLAN §6.8).",
];

function prop(o: NvdbObject, id: number): unknown {
  return o.egenskaper.find((e) => e.id === id)?.verdi;
}
function num(o: NvdbObject, id: number): number | undefined {
  const v = prop(o, id);
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}
function text(o: NvdbObject, id: number): string | undefined {
  const v = prop(o, id);
  return typeof v === "string" && v.trim() ? v.replace(/\s+/g, " ").trim() : undefined;
}

/**
 * WKT «POINT Z (lat lon h)» or «POINT(lat lon)». NVDB writes EPSG:4326 in its own axis order,
 * latitude first.
 */
function pointOf(wkt: string | undefined): LonLat | undefined {
  const m = wkt && /POINT\s*(?:Z\s*)?\(\s*([-\d.]+)\s+([-\d.]+)/.exec(wkt);
  if (!m) return undefined;
  return [round(Number(m[2])), round(Number(m[1]))];
}
const round = (n: number, digits = 6) => Number(n.toFixed(digits));

function bpsOf(...texts: (string | undefined)[]): BpsId | undefined {
  const t = texts.filter(Boolean).join(" ").toLowerCase();
  if (/fjellinjen/.test(t)) return "fjellinjen";
  if (/vegfinans/.test(t)) return "vegfinans";
  if (/vegamot|fosenvegene|ulsberg-melhus|kristiansund/.test(t)) return "vegamot";
  if (/bps nord|bpsnord|bompengeselskap nord|bomveinord|tromsø|salten|helgeland|hålogaland/.test(t))
    return "bpsnord";
  if (/ferde|nordhord|askøy|haugesund/.test(t)) return "ferde";
  return undefined;
}

function tariffs(o: NvdbObject, small: number, smallZe: number, large: number): Tariffs {
  const out: Tariffs = {};
  const s = num(o, small);
  const z = num(o, smallZe);
  const l = num(o, large);
  if (s !== undefined) out.small = s;
  if (z !== undefined) out.smallZeroEmission = z;
  if (l !== undefined) out.large = l;
  return out;
}

function windows(o: NvdbObject): TimeWindow[] {
  const pairs: [number, number][] = [
    [P.morningFrom, P.morningTo],
    [P.afternoonFrom, P.afternoonTo],
  ];
  return pairs.flatMap(([a, b]) => {
    const from = text(o, a);
    const to = text(o, b);
    return from && to ? [{ from, to }] : [];
  });
}

function hourRuleOf(o: NvdbObject, project: string): HourRule | undefined {
  const kind = text(o, P.hourRule);
  if (kind !== "Første passering gjelder" && kind !== "Dyreste passering gjelder") return undefined;
  const group = num(o, P.hourRuleGroup);
  return {
    kind: kind === "Første passering gjelder" ? "first" : "max",
    minutes: num(o, P.hourRuleMinutes) ?? 60,
    group: group !== undefined ? String(group) : project,
  };
}

const DIRECTION: Record<string, ChargeDirection> = {
  "Med metrering": "with",
  "Mot metrering": "against",
};

async function nvdbJson<T>(url: string): Promise<T | undefined> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: HEADERS });
    if (res.ok) return (await res.json()) as T;
    if (res.status === 404 || res.status === 422 || res.status === 400) return undefined;
    await sleep(1000 * (attempt + 1));
  }
  return undefined;
}

/** Metering direction at the station: bearing between the road 20 m before and after it. */
async function roadBearing(o: NvdbObject): Promise<number | undefined> {
  // The last «m…» is the metre on the innermost part (strekning, or a junction's KD/SD part).
  const kortform = o.lokasjon?.vegsystemreferanser?.[0]?.kortform;
  const last = kortform ? /m([\d.]+)$/.exec(kortform) : null;
  if (!kortform || !last) return undefined;
  const meter = Number(last[1]);
  // Municipal, private and forest roads are only unique within a municipality.
  const kommune = o.lokasjon?.kommuner?.[0];
  const prefix = /^[KPS]/.test(kortform) && kommune ? `${String(kommune).padStart(4, "0")} ` : "";
  const at = async (m: number) => {
    const reference = `${prefix}${kortform.replace(/m[\d.]+$/, `m${Math.max(0, Math.round(m))}`)}`;
    const body = await nvdbJson<{ geometri?: { wkt: string } }>(
      `${NVDB}/vegnett/api/v4/veg?vegsystemreferanse=${encodeURIComponent(reference)}&srid=4326`,
    );
    return pointOf(body?.geometri?.wkt);
  };
  const before = (await at(meter - 20)) ?? (await at(meter));
  const after = (await at(meter + 20)) ?? (await at(meter));
  if (!before || !after || haversine(before, after) < 5) return undefined;
  return Math.round(bearing(before, after));
}

async function fetchStations(): Promise<void> {
  const objects: NvdbObject[] = [];
  let url: string | undefined =
    `${NVDB}/vegobjekter/api/v4/vegobjekter/45?inkluder=egenskaper,lokasjon,geometri&srid=4326&antall=1000`;
  while (url) {
    const page:
      | { objekter: NvdbObject[]; metadata: { returnert: number; neste?: { href: string } } }
      | undefined = await nvdbJson(url);
    if (!page) throw new Error(`NVDB svarte ikke: ${url}`);
    objects.push(...page.objekter);
    url = page.metadata.returnert > 0 ? page.metadata.neste?.href : undefined;
  }
  console.log(`NVDB: ${objects.length} bomstasjoner (type 45)`);

  const stations: TollStation[] = [];
  let skipped = 0;
  for (const o of objects) {
    const status = text(o, P.status);
    // The point on the road network first: it is what a route passes over.
    const position = pointOf(o.lokasjon?.geometri?.wkt) ?? pointOf(o.geometri?.wkt);
    const base = tariffs(o, P.small, P.smallZeroEmission, P.large);
    const priced = (base.small ?? 0) > 0 || (base.large ?? 0) > 0;
    if (
      text(o, P.type) !== "AutoPASS bomstasjon" ||
      status === "Innkreving avsluttet" ||
      status === "Under etablering" ||
      !position ||
      !priced
    ) {
      skipped++;
      continue;
    }

    const project = text(o, P.project) ?? "Ukjent bompengeanlegg";
    const name = text(o, P.name) ?? project;
    const direction = DIRECTION[text(o, P.direction) ?? ""] ?? "both";
    const rush = tariffs(o, P.rushSmall, P.rushSmallZeroEmission, P.rushLarge);
    const rushWindows = windows(o);
    const hourRule = hourRuleOf(o, project);
    const bps = bpsOf(project, text(o, P.link), text(o, P.owner));
    const bearingDeg = await roadBearing(o);

    stations.push({
      id: `nvdb-${o.id}`,
      name,
      project,
      ...(bps ? { bps } : {}),
      position,
      direction,
      ...(bearingDeg !== undefined ? { roadBearing: bearingDeg } : {}),
      tariffs: base,
      ...(Object.keys(rush).length && rushWindows.length ? { rushTariffs: rush, rushWindows } : {}),
      ...(hourRule ? { hourRule } : {}),
    });
    if (stations.length % 50 === 0) console.log(`  ${stations.length} stasjoner …`);
  }

  stations.sort(
    (a, b) => a.project.localeCompare(b.project, "nb") || a.name.localeCompare(b.name, "nb"),
  );
  const fixture: StationsFixture = {
    source: `${NVDB}/vegobjekter/api/v4/vegobjekter/45 (NVDB API Les v4, objekttype 45 «Bomstasjon»)`,
    licence: "NLOD 2.0 – Norsk lisens for offentlige data",
    attribution: NLOD_ATTRIBUTION,
    fetchedAt: today,
    mapping: MAPPING,
    notes: NOTES,
    stations,
  };
  await writeFile(path.join(FIXTURES, "stations.json"), `${JSON.stringify(fixture, null, 1)}\n`);
  const noBearing = stations.filter((s) => s.roadBearing === undefined).length;
  console.log(
    `Skrev ${stations.length} stasjoner (${skipped} utelatt, ${noBearing} uten målt retning) til fixtures/stations.json`,
  );
}

// --- Example routes (OSRM, once) -------------------------------------------------------------

const PLACES: Place[] = [
  { id: "oslo-sentrum", name: "Oslo sentrum", area: "Oslo", position: [10.7522, 59.911] },
  {
    id: "oslo-lufthavn",
    name: "Oslo lufthavn Gardermoen",
    area: "Akershus",
    position: [11.0861, 60.1934],
  },
  { id: "drammen", name: "Drammen", area: "Buskerud", position: [10.2045, 59.7439] },
  { id: "hamar", name: "Hamar", area: "Innlandet", position: [11.0679, 60.7945] },
  { id: "lillehammer", name: "Lillehammer", area: "Innlandet", position: [10.4663, 61.115] },
  { id: "fredrikstad", name: "Fredrikstad", area: "Østfold", position: [10.9298, 59.2181] },
  { id: "skien", name: "Skien", area: "Telemark", position: [9.609, 59.2096] },
  { id: "kristiansand", name: "Kristiansand sentrum", area: "Agder", position: [7.9956, 58.1462] },
  { id: "lyngdal", name: "Lyngdal", area: "Agder", position: [7.0706, 58.1376] },
  { id: "stavanger", name: "Stavanger sentrum", area: "Rogaland", position: [5.7331, 58.97] },
  { id: "sandnes", name: "Sandnes", area: "Rogaland", position: [5.7352, 58.8517] },
  { id: "bergen-sentrum", name: "Bergen sentrum", area: "Vestland", position: [5.3242, 60.392] },
  {
    id: "bergen-lufthavn",
    name: "Bergen lufthavn Flesland",
    area: "Vestland",
    position: [5.2266, 60.2918],
  },
  { id: "knarvik", name: "Knarvik", area: "Vestland", position: [5.2875, 60.5466] },
  {
    id: "trondheim-sentrum",
    name: "Trondheim sentrum",
    area: "Trøndelag",
    position: [10.3951, 63.4305],
  },
  {
    id: "trondheim-lufthavn",
    name: "Trondheim lufthavn Værnes",
    area: "Trøndelag",
    position: [10.924, 63.4578],
  },
  { id: "bodo", name: "Bodø sentrum", area: "Nordland", position: [14.3812, 67.2804] },
  { id: "fauske", name: "Fauske", area: "Nordland", position: [15.3943, 67.259] },
  { id: "tromso-sentrum", name: "Tromsø sentrum", area: "Troms", position: [18.9553, 69.6496] },
  { id: "tromso-lufthavn", name: "Tromsø lufthavn", area: "Troms", position: [18.9189, 69.6833] },
];

/** Both ways unless noted: the stations and the rules differ by direction. */
const PAIRS: [string, string][] = [
  ["oslo-sentrum", "oslo-lufthavn"],
  ["oslo-sentrum", "drammen"],
  ["oslo-sentrum", "hamar"],
  ["oslo-sentrum", "lillehammer"],
  ["oslo-sentrum", "fredrikstad"],
  ["oslo-sentrum", "skien"],
  ["hamar", "lillehammer"],
  ["kristiansand", "lyngdal"],
  ["stavanger", "sandnes"],
  ["bergen-sentrum", "bergen-lufthavn"],
  ["bergen-sentrum", "knarvik"],
  ["trondheim-sentrum", "trondheim-lufthavn"],
  ["bodo", "fauske"],
  ["tromso-sentrum", "tromso-lufthavn"],
];

const TOLERANCE_M = 8;

async function fetchRoutes(): Promise<void> {
  const byId = new Map(PLACES.map((p) => [p.id, p]));
  const routes: Route[] = [];
  for (const [a, b] of PAIRS) {
    for (const [fromId, toId] of [
      [a, b],
      [b, a],
    ] as const) {
      const from = byId.get(fromId);
      const to = byId.get(toId);
      if (!from || !to) throw new Error(`Ukjent sted: ${fromId} / ${toId}`);
      const coords = `${from.position.join(",")};${to.position.join(",")}`;
      const res = await fetch(`${OSRM}/${coords}?overview=full&geometries=geojson`, {
        headers: { "User-Agent": "autopass-prototype" },
      });
      // The demo server allows about one request per second.
      await sleep(1200);
      if (!res.ok) throw new Error(`OSRM ${res.status} for ${fromId} → ${toId}`);
      const body = (await res.json()) as {
        routes: {
          distance: number;
          duration: number;
          geometry: { coordinates: [number, number][] };
        }[];
      };
      const r = body.routes[0];
      if (!r) throw new Error(`Ingen rute ${fromId} → ${toId}`);
      const line = simplify(r.geometry.coordinates, TOLERANCE_M).map(
        ([lon, lat]) => [round(lon, 5), round(lat, 5)] as LonLat,
      );
      routes.push({
        from: fromId,
        to: toId,
        coordinates: line,
        distanceM: Math.round(r.distance),
        durationS: Math.round(r.duration),
      });
      console.log(
        `${fromId} → ${toId}: ${(r.distance / 1000).toFixed(1)} km, ${r.geometry.coordinates.length} → ${line.length} punkter`,
      );
    }
  }

  const fixture: RoutesFixture = {
    label: "Eksempeldata — i produksjon: selvhostet Valhalla (PLAN §6.8)",
    source: "router.project-osrm.org (OSRM demo), kjørt én gang offline",
    licence: "Rutegeometri fra OpenStreetMap-bidragsytere, ODbL 1.0",
    fetchedAt: today,
    simplifiedToleranceM: TOLERANCE_M,
    places: PLACES,
    routes,
  };
  await writeFile(path.join(FIXTURES, "routes.json"), `${JSON.stringify(fixture)}\n`);
  console.log(`Skrev ${routes.length} ruter til fixtures/routes.json`);
}

const args = new Set(process.argv.slice(2));
const all = !args.has("--stations") && !args.has("--routes");
if (all || args.has("--stations")) await fetchStations();
if (all || args.has("--routes")) await fetchRoutes();
