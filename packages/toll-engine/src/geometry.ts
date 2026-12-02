// Plain geometry on WGS84 coordinates. Distances in metres, bearings in degrees from north.
// Short segments (a road polyline) are measured in a local equirectangular projection, which
// is well under a metre off at the 30–50 m scale the matcher cares about.

/** [longitude, latitude] in WGS84, the GeoJSON order. */
export type LonLat = readonly [lon: number, lat: number];

const EARTH_RADIUS_M = 6_371_008.8;
const RAD = Math.PI / 180;

/** Great-circle distance between two points. */
export function haversine(a: LonLat, b: LonLat): number {
  const dLat = (b[1] - a[1]) * RAD;
  const dLon = (b[0] - a[0]) * RAD;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Initial bearing from a to b, 0–360 degrees clockwise from north. */
export function bearing(a: LonLat, b: LonLat): number {
  const lat1 = a[1] * RAD;
  const lat2 = b[1] * RAD;
  const dLon = (b[0] - a[0]) * RAD;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}

/** Smallest angle between two bearings, 0–180. */
export function angleBetween(a: number, b: number): number {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return d > 180 ? 360 - d : d;
}

/** Metres east/north of an origin. */
type Xy = readonly [x: number, y: number];

function project(p: LonLat, origin: LonLat): Xy {
  const k = EARTH_RADIUS_M * RAD;
  return [(p[0] - origin[0]) * k * Math.cos(origin[1] * RAD), (p[1] - origin[1]) * k];
}

export type SegmentProjection = {
  /** Distance from the point to the closest point on the segment. */
  distance: number;
  /** Where the closest point lies, 0 at a and 1 at b. */
  t: number;
};

/** Distance from p to the segment a–b, and where along the segment the closest point is. */
export function pointToSegment(p: LonLat, a: LonLat, b: LonLat): SegmentProjection {
  const [ax, ay] = project(a, p);
  const [bx, by] = project(b, p);
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2));
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return { distance: Math.hypot(cx, cy), t };
}

/** Running distance from the first point to each point of a polyline. */
export function cumulativeDistances(line: readonly LonLat[]): number[] {
  const out: number[] = [];
  let total = 0;
  line.forEach((p, i) => {
    const prev = line[i - 1];
    if (prev) total += haversine(prev, p);
    out.push(total);
  });
  return out;
}

export function lineLength(line: readonly LonLat[]): number {
  return cumulativeDistances(line).at(-1) ?? 0;
}

/**
 * Douglas–Peucker simplification with a tolerance in metres. Keeps the first and last point.
 * Iterative, so a long route cannot overflow the stack.
 */
export function simplify(line: readonly LonLat[], toleranceM: number): LonLat[] {
  if (line.length <= 2) return [...line];
  const keep = new Uint8Array(line.length);
  keep[0] = 1;
  keep[line.length - 1] = 1;
  const stack: [number, number][] = [[0, line.length - 1]];

  while (stack.length) {
    const [first, last] = stack.pop() as [number, number];
    const a = line[first] as LonLat;
    const b = line[last] as LonLat;
    let maxDistance = 0;
    let index = -1;
    for (let i = first + 1; i < last; i++) {
      const d = pointToSegment(line[i] as LonLat, a, b).distance;
      if (d > maxDistance) {
        maxDistance = d;
        index = i;
      }
    }
    if (index !== -1 && maxDistance > toleranceM) {
      keep[index] = 1;
      stack.push([first, index], [index, last]);
    }
  }

  return line.filter((_, i) => keep[i] === 1);
}

export type BBox = readonly [minLon: number, minLat: number, maxLon: number, maxLat: number];

/** Bounding box grown by `marginM` metres on every side. */
export function bbox(line: readonly LonLat[], marginM = 0): BBox {
  let minLon = Number.POSITIVE_INFINITY;
  let minLat = Number.POSITIVE_INFINITY;
  let maxLon = Number.NEGATIVE_INFINITY;
  let maxLat = Number.NEGATIVE_INFINITY;
  for (const [lon, lat] of line) {
    minLon = Math.min(minLon, lon);
    minLat = Math.min(minLat, lat);
    maxLon = Math.max(maxLon, lon);
    maxLat = Math.max(maxLat, lat);
  }
  const dLat = marginM / (EARTH_RADIUS_M * RAD);
  const dLon = dLat / Math.max(0.01, Math.cos(((minLat + maxLat) / 2) * RAD));
  return [minLon - dLon, minLat - dLat, maxLon + dLon, maxLat + dLat];
}

export function inBBox(p: LonLat, box: BBox): boolean {
  return p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3];
}
