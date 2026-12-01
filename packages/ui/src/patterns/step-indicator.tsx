export type StepIndicatorProps = {
  current: number;
  total: number;
  label?: (current: number, total: number) => string;
};

// Composed from DS tokens instead of an extension (DSA-002 not needed): text carries the meaning,
// the bar is decoration.
export function StepIndicator({
  current,
  total,
  label = (c, t) => `Steg ${c} av ${t}`,
}: StepIndicatorProps) {
  return (
    <div className="pass-step">
      <p className="pass-step__label">{label(current, total)}</p>
      <div className="pass-step__bar" aria-hidden>
        {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
          <span key={n} data-done={n <= current ? "" : undefined} />
        ))}
      </div>
    </div>
  );
}
