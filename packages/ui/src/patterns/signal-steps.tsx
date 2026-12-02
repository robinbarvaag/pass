export type SignalStepsProps = {
  current: number;
  total: number;
  /** Shown instead of «Steg x av y» once the right actor is found. */
  done?: boolean;
  title?: string;
  label?: (current: number, total: number) => string;
  doneLabel?: string;
  /**
   * `arcs`: the logo alone, one arc lit per step.
   * `road`: the «Rett vei» line runs in from the text and up through the arcs into the dot.
   * Each arc is a gantry you pass, «you» ride on the road between them, and at the answer the
   * road has reached the dot.
   */
  variant?: "arcs" | "road";
};

const ARCS = [
  "M64 12 A24 24 0 0 0 88 36",
  "M46 12 A42 42 0 0 0 88 54",
  "M28 12 A60 60 0 0 0 88 72",
];

/** Radii of the arcs above, innermost first. */
const RADII = [24, 42, 60];

/**
 * The road in the 0–100 box: in flat along the bottom, then up the diagonal through the
 * middle of every arc, stopping at the edge of the dot.
 */
const ROAD = "M0 88 Q12 88 20 80 L82 18";

// The logo's dot and three arcs: the dot is you, each arc a step. Text carries the meaning;
// the arcs and the road are decoration (aria-hidden).
export function SignalSteps({
  current,
  total,
  done = false,
  title,
  label = (c, t) => `Steg ${c} av ${t}`,
  doneLabel = "Full signal",
  variant = "arcs",
}: SignalStepsProps) {
  // One arc per step answered; all three only when the right actor is found.
  const lit = done ? ARCS.length : Math.max(0, Math.min(current, ARCS.length - 1));
  const text = (
    <div className="pass-signal-steps__text">
      <p className="pass-signal-steps__label">{done ? doneLabel : label(current, total)}</p>
      {title ? <p className="pass-signal-steps__title">{title}</p> : null}
    </div>
  );

  if (variant === "road") {
    // On the road the outer arc is the first one you pass, so they light from the outside in.
    const passed = (i: number) => i >= ARCS.length - lit;
    const you = done ? null : onRoad(youAt(lit));
    return (
      <div className="pass-signal-steps" data-variant="road" data-done={done ? "" : undefined}>
        {text}
        <div className="pass-signal-steps__road" aria-hidden="true">
          <span className="pass-signal-steps__lane" />
          <svg
            className="pass-signal-steps__mark"
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <path className="pass-signal-steps__band" d={ROAD} />
            <path className="pass-signal-steps__dash" d={ROAD} />
            <g className="pass-signal-steps__gantries">
              {ARCS.map((d, i) => (
                <path key={d} d={d} data-lit={passed(i) ? "" : undefined} />
              ))}
            </g>
            <circle className="pass-signal-steps__dot" cx="88" cy="12" r="8" />
            {you ? <circle className="pass-signal-steps__you" cx={you.x} cy={you.y} r="6" /> : null}
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="pass-signal-steps" data-done={done ? "" : undefined}>
      <svg className="pass-signal-steps__arcs" aria-hidden="true" viewBox="0 0 100 100" fill="none">
        <circle cx="88" cy="12" r="8" />
        {ARCS.map((d, i) => (
          <path key={d} d={d} data-lit={i < lit ? "" : undefined} />
        ))}
      </svg>
      {text}
    </div>
  );
}

/** Distance from the dot where «you» ride: just inside the last arc passed. */
function youAt(passed: number): number {
  const outer = RADII[RADII.length - 1] ?? 60;
  if (passed <= 0) return outer + 9;
  const last = RADII[RADII.length - passed] ?? outer;
  const next = RADII[RADII.length - passed - 1] ?? 8;
  return (last + next) / 2;
}

/** The point on the diagonal at distance `r` from the dot. */
function onRoad(r: number): { x: number; y: number } {
  const d = r / Math.SQRT2;
  return { x: Math.round((88 - d) * 100) / 100, y: Math.round((12 + d) * 100) / 100 };
}
