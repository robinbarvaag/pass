import { SIGNAL_ARCS, SIGNAL_DOT } from "./geometry";

export type SignalMarkTone = "accent" | "signal" | "sol" | "contrast" | "current";
export type SignalMarkSize = "xs" | "sm" | "md" | "lg" | "xl";

export type SignalMarkProps = {
  /** How many arcs are lit, innermost first. 3 is «full signal». */
  lit?: 0 | 1 | 2 | 3;
  tone?: SignalMarkTone;
  size?: SignalMarkSize;
  /** Draw the dot. Off when the dot already sits elsewhere (e.g. in a Prikken icon). */
  dot?: boolean;
  /** Outer arcs fade out, like an echo. */
  fade?: boolean;
  /** «Signal i bevegelse»: the arcs roll out when a `.pass-signal-host` ancestor is hovered or focused. */
  animate?: boolean;
  /** Loading: the arcs pulse in turn. Static under reduced motion. */
  pulse?: boolean;
  /** Pin the mark to the top-right corner of its `.pass-signal-host`. */
  corner?: boolean;
  /** Accessible name. Omit when the mark is decoration (the usual case). */
  title?: string;
  className?: string;
};

// The logo's dot and three arcs as a standalone glyph. The dot is you; each arc a step.
export function SignalMark({
  lit = 3,
  tone = "accent",
  size = "md",
  dot = true,
  fade = false,
  animate = false,
  pulse = false,
  corner = false,
  title,
  className,
}: SignalMarkProps) {
  const classes = ["pass-signal-mark", className].filter(Boolean).join(" ");

  return (
    <svg
      className={classes}
      viewBox="0 0 100 100"
      fill="none"
      data-tone={tone}
      data-scale={size}
      data-lit={lit}
      data-fade={fade ? "" : undefined}
      data-animate={animate ? "" : undefined}
      data-pulse={pulse ? "" : undefined}
      data-corner={corner ? "" : undefined}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {dot ? <circle className="pass-signal-mark__dot" {...SIGNAL_DOT} /> : null}
      {SIGNAL_ARCS.map((d, i) => (
        <path
          key={d}
          className="pass-signal-mark__arc"
          d={d}
          pathLength={1}
          data-lit={i < lit ? "" : undefined}
        />
      ))}
    </svg>
  );
}
