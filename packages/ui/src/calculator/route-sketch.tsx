export type SketchPoint = readonly [lon: number, lat: number];

export type RouteSketchProps = {
  /** The route, start to end. */
  line: readonly SketchPoint[];
  /** Toll stations in driving order; numbered like the passage list. */
  stops?: readonly SketchPoint[];
  className?: string;
};

const W = 320;
/** The box follows the route: a north–south drive gets a tall sketch, east–west a wide one. */
const MIN_H = 200;
const MAX_H = 400;
const PAD = 26;

/** Fit lon/lat into the box, with longitude shrunk by cos(latitude) so shapes keep their form. */
function fit(points: readonly SketchPoint[]) {
  const lats = points.map((p) => p[1]);
  const mid = ((Math.min(...lats) + Math.max(...lats)) / 2) * (Math.PI / 180);
  const k = Math.cos(mid);
  const xs = points.map((p) => p[0] * k);
  const ys = points.map((p) => -p[1]);
  const [minX, maxX, minY, maxY] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  const spanX = maxX - minX || 1e-9;
  const spanY = maxY - minY || 1e-9;
  const H = Math.round(Math.min(MAX_H, Math.max(MIN_H, ((W - 2 * PAD) * spanY) / spanX + 2 * PAD)));
  const scale = Math.min((W - 2 * PAD) / spanX, (H - 2 * PAD) / spanY);
  const offX = (W - (maxX - minX) * scale) / 2;
  const offY = (H - (maxY - minY) * scale) / 2;
  const at = (p: SketchPoint): [number, number] => [
    Number((offX + (p[0] * k - minX) * scale).toFixed(1)),
    Number((offY + (-p[1] - minY) * scale).toFixed(1)),
  ];
  return { at, height: H };
}

// «Kart uten grunnkart» (PLAN §6.10): only the route line and the stations, drawn from our own
// data, so nothing loads from a map service. Decoration: the passage list is the text version.
export function RouteSketch({ line, stops = [], className }: RouteSketchProps) {
  if (line.length < 2) return null;
  const { at, height } = fit(line);
  const d = line.map((p, i) => `${i ? "L" : "M"}${at(p).join(" ")}`).join(" ");
  const start = at(line[0] as SketchPoint);
  const end = at(line.at(-1) as SketchPoint);

  return (
    <svg
      className={className ? `pass-route-sketch ${className}` : "pass-route-sketch"}
      viewBox={`0 0 ${W} ${height}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path className="pass-route-sketch__band" d={d} />
      <path className="pass-route-sketch__dash" d={d} />
      <circle className="pass-route-sketch__start" cx={start[0]} cy={start[1]} r={6} />
      {stops.map((s, i) => {
        const [x, y] = at(s);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: stops are positional, numbered by order.
          <g key={i} className="pass-route-sketch__stop">
            <circle cx={x} cy={y} r={9} />
            <text x={x} y={y} dy="0.35em" textAnchor="middle">
              {i + 1}
            </text>
          </g>
        );
      })}
      <g className="pass-route-sketch__end">
        <circle cx={end[0]} cy={end[1]} r={7} />
        {/* The logo's signal: quarter arcs around the destination dot. */}
        {[12, 18].map((r) => (
          <path key={r} d={`M${end[0]} ${end[1] - r} A${r} ${r} 0 0 1 ${end[0] + r} ${end[1]}`} />
        ))}
      </g>
    </svg>
  );
}
