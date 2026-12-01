export type SignalStepsProps = {
  current: number;
  total: number;
  /** Shown instead of «Steg x av y» once the right actor is found. */
  done?: boolean;
  title?: string;
  label?: (current: number, total: number) => string;
  doneLabel?: string;
};

const ARCS = [
  "M64 12 A24 24 0 0 0 88 36",
  "M46 12 A42 42 0 0 0 88 54",
  "M28 12 A60 60 0 0 0 88 72",
];

// The logo's dot and three arcs: the dot is you, each arc a step. Text carries the meaning;
// the arcs are decoration (aria-hidden).
export function SignalSteps({
  current,
  total,
  done = false,
  title,
  label = (c, t) => `Steg ${c} av ${t}`,
  doneLabel = "Full signal",
}: SignalStepsProps) {
  // One arc per step answered; all three only when the right actor is found.
  const lit = done ? ARCS.length : Math.max(0, Math.min(current, ARCS.length - 1));

  return (
    <div className="pass-signal-steps" data-done={done ? "" : undefined}>
      <svg className="pass-signal-steps__arcs" aria-hidden="true" viewBox="0 0 100 100" fill="none">
        <circle cx="88" cy="12" r="8" />
        {ARCS.map((d, i) => (
          <path key={d} d={d} data-lit={i < lit ? "" : undefined} />
        ))}
      </svg>
      <div className="pass-signal-steps__text">
        <p className="pass-signal-steps__label">{done ? doneLabel : label(current, total)}</p>
        {title ? <p className="pass-signal-steps__title">{title}</p> : null}
      </div>
    </div>
  );
}
