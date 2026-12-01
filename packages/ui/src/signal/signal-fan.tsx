import type { ReactNode } from "react";
import { cornerArc } from "./geometry";

export type SignalFanTone = "accent" | "signal" | "sol";
export type SignalFanSize = "sm" | "md" | "lg" | "fill";

type SignalFanContent =
  /** A photo. `alt` is required; pass `""` when the image is decoration. */
  | { src: string; alt: string; children?: never; artLabel?: never }
  /** Your own content, e.g. `<picture>` or a framework image component. */
  | { children: ReactNode; src?: never; alt?: never; artLabel?: never }
  /** No image yet: the placeholder art is drawn. `artLabel` names it; omit to keep it decorative. */
  | { artLabel?: string; src?: never; alt?: never; children?: never };

export type SignalFanProps = SignalFanContent & {
  size?: SignalFanSize;
  /** Backdrop behind the image and colour of the outer echo arc. */
  tone?: SignalFanTone;
  /** Thin echo arcs outside the mask that «send» further. */
  arcs?: boolean;
  /** The logo dot in the corner. */
  dot?: boolean;
  className?: string;
};

// Echo arcs live in a box 25 % larger than the mask, so the mask edge is radius 80.
const ECHO = [cornerArc(88), cornerArc(97)];

// «Signalvifta»: content cropped as a quarter disc, the logo's outermost arc, anchored
// top-right with the dot in the corner. CSS only (border-radius), no image processing.
export function SignalFan({
  size = "md",
  tone = "signal",
  arcs = true,
  dot = true,
  className,
  ...content
}: SignalFanProps) {
  const classes = ["pass-signal-fan", className].filter(Boolean).join(" ");

  let inner: ReactNode;
  if (content.src !== undefined) {
    inner = <img src={content.src} alt={content.alt} loading="lazy" decoding="async" />;
  } else if (content.children !== undefined) {
    inner = content.children;
  } else {
    inner = <SignalFanArt label={content.artLabel} />;
  }

  return (
    <div className={classes} data-scale={size} data-tone={tone}>
      {arcs ? (
        <svg className="pass-signal-fan__echo" viewBox="0 0 100 100" fill="none" aria-hidden="true">
          {ECHO.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
      ) : null}
      <div className="pass-signal-fan__mask pass-signal-mask">{inner}</div>
      {dot ? <span className="pass-signal-fan__dot" aria-hidden="true" /> : null}
    </div>
  );
}

export type SignalFanArtProps = {
  /** Accessible name. Omit when the art is decoration. */
  label?: string | undefined;
};

// Placeholder art for the fan: a road through mountains under the evening sun. Flat, token
// colours only (via CSS classes), the dashed road is the «Rett vei» line.
export function SignalFanArt({ label }: SignalFanArtProps) {
  const road = "M300 480 C300 420, 250 400, 270 340 C285 300, 330 290, 340 250";
  return (
    <svg
      className="pass-fan-art"
      viewBox="0 0 480 480"
      preserveAspectRatio="xMidYMid slice"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <rect className="pass-fan-art__sky" width="480" height="480" />
      <circle className="pass-fan-art__sun" cx="372" cy="128" r="46" />
      <path
        className="pass-fan-art__far"
        d="M0 300 L90 190 L170 260 L260 140 L360 250 L480 160 L480 480 L0 480 Z"
      />
      <path
        className="pass-fan-art__near"
        d="M0 360 L120 280 L220 330 L330 250 L480 320 L480 480 L0 480 Z"
      />
      <path className="pass-fan-art__road" d={road} />
      <path className="pass-fan-art__lane" d={road} />
    </svg>
  );
}
