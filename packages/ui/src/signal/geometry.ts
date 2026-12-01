// Geometry shared by the «Signal» motifs. Everything is drawn in a 0–100 box with the
// logo's dot in the top-right corner, the same grid SignalSteps uses.

/** The logo dot: centre and radius in the 0–100 box. */
export const SIGNAL_DOT = { cx: 88, cy: 12, r: 8 } as const;

/** The logo's three arcs around the dot, innermost first. */
export const SIGNAL_ARCS = [
  "M64 12 A24 24 0 0 0 88 36",
  "M46 12 A42 42 0 0 0 88 54",
  "M28 12 A60 60 0 0 0 88 72",
] as const;

/**
 * A quarter arc centred on the top-right corner (100, 0) of a 0–100 box, running from the
 * top edge to the right edge through the lower-left. Matches `border-radius: 0 0 0 100%`.
 */
export function cornerArc(radius: number): string {
  return `M${100 - radius} 0 A${radius} ${radius} 0 0 0 100 ${radius}`;
}
