import {
  angleBetween,
  bbox,
  bearing,
  cumulativeDistances,
  inBBox,
  type LonLat,
  pointToSegment,
} from "./geometry";
import type { Route, TollStation } from "./types";

export type MatchOptions = {
  /** How close the route must pass a station to count as passing it. */
  toleranceM?: number;
  /**
   * Tighter tolerance for stations without a measured road bearing: with no direction to check,
   * a side road running alongside must not count.
   */
  toleranceWithoutBearingM?: number;
  /**
   * Tighter tolerance for ramp stations («Påkjøring …», «Avkjøring …»): a ramp runs parallel to
   * the main road 15–35 m away, so a car staying on the main road must not pick it up.
   */
  toleranceRampM?: number;
  /**
   * Largest angle between the route and the charged direction (one-way stations), or between
   * the route and the road (two-way stations), so a road crossing over or under does not count.
   */
  maxAngle?: number;
  /** Two hits on the same station name in one project closer than this are one passage. */
  duplicateWithinM?: number;
};

export const MATCH_DEFAULTS: Required<MatchOptions> = {
  toleranceM: 40,
  toleranceWithoutBearingM: 15,
  toleranceRampM: 12,
  maxAngle: 60,
  duplicateWithinM: 500,
};

export type MatchedStation = {
  station: TollStation;
  /** Metres from the start of the route to the passage. */
  alongM: number;
  /** How far the station lies from the route line. */
  offsetM: number;
  /** Bearing of the route where it passes the station. */
  routeBearing: number;
};

/**
 * Stations the route drives through, in driving order. A station counts when the route passes
 * within the tolerance and, where NVDB gives a direction, travels the way the station charges.
 */
export function matchStations(
  route: Pick<Route, "coordinates">,
  stations: readonly TollStation[],
  options: MatchOptions = {},
): MatchedStation[] {
  const o = { ...MATCH_DEFAULTS, ...options };
  const line = route.coordinates;
  if (line.length < 2) return [];
  const along = cumulativeDistances(line);
  const box = bbox(line, o.toleranceM * 2);

  const hits: MatchedStation[] = [];
  for (const station of stations) {
    if (!inBBox(station.position, box)) continue;
    const tolerance = isRamp(station.name)
      ? o.toleranceRampM
      : station.roadBearing === undefined
        ? o.toleranceWithoutBearingM
        : o.toleranceM;
    let best: MatchedStation | null = null;
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i] as LonLat;
      const b = line[i + 1] as LonLat;
      const { distance, t } = pointToSegment(station.position, a, b);
      if (distance > tolerance || (best && distance >= best.offsetM)) continue;
      const start = along[i] ?? 0;
      const end = along[i + 1] ?? start;
      best = {
        station,
        alongM: start + t * (end - start),
        offsetM: distance,
        routeBearing: bearing(a, b),
      };
    }
    if (best && chargesThisWay(station, best.routeBearing, o.maxAngle)) hits.push(best);
  }

  hits.sort((x, y) => x.alongM - y.alongM);
  return dropDuplicates(hits, o.duplicateWithinM);
}

/** NVDB names ramp stations by what they are: «Påkjøring Granfoss fra E18», «Avkjøring E6 …». */
export function isRamp(name: string): boolean {
  return /påkjøring|avkjøring|rampe/i.test(name);
}

/** Whether a station charges a vehicle driving on `routeBearing`. */
export function chargesThisWay(station: TollStation, routeBearing: number, maxAngle = 60): boolean {
  const road = station.roadBearing;
  // Without a measured road bearing we cannot tell the direction; count it (an estimate errs
  // towards the higher price, and «Slik regnet vi» says the passages are estimated).
  if (road === undefined) return true;
  switch (station.direction) {
    case "with":
      return angleBetween(routeBearing, road) <= maxAngle;
    case "against":
      return angleBetween(routeBearing, road + 180) <= maxAngle;
    case "both": {
      const d = angleBetween(routeBearing, road);
      return Math.min(d, 180 - d) <= maxAngle;
    }
  }
}

// Divided roads often have one NVDB object per carriageway, with the same name.
function dropDuplicates(hits: MatchedStation[], withinM: number): MatchedStation[] {
  const kept: MatchedStation[] = [];
  for (const hit of hits) {
    const twin = kept.find(
      (k) =>
        k.station.project === hit.station.project &&
        k.station.name === hit.station.name &&
        hit.alongM - k.alongM < withinM,
    );
    if (!twin) kept.push(hit);
  }
  return kept;
}
