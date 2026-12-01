// The logo's signal: a dot in the top-right corner and three arcs rolling out from it.
// Always decorative. Colour follows currentColor; motion and opacity live in frame.css.
export type CornerArcsProps = {
  className?: string;
  /** Draw the signal dot in the corner as well. */
  dot?: boolean;
};

export function CornerArcs({ className, dot = false }: CornerArcsProps) {
  return (
    <svg
      className={className ? `pass-corner-arcs ${className}` : "pass-corner-arcs"}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {dot ? <circle cx="88" cy="12" r="6" /> : null}
      <path d="M64 12 A24 24 0 0 0 88 36" />
      <path d="M46 12 A42 42 0 0 0 88 54" />
      <path d="M28 12 A60 60 0 0 0 88 72" />
    </svg>
  );
}
