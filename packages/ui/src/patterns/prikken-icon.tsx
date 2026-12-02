import type { ReactNode } from "react";

// «Prikken»: 1.6 px rounded stroke on a 24 grid, with the logo's signal dot top-right.
// The dot lights up (signal colour) when the parent is hovered, focused or active (ui.css).
const PATHS = {
  receipt: (
    <>
      <path d="M5 3h9l4 4v14H5z" />
      <path d="M14 3v4h4M8 11h7M8 14h7M8 17h4" />
    </>
  ),
  tag: (
    <>
      <path d="M3 19 6 7h12l3 12z" />
      <rect x="10" y="9" width="4" height="6" rx="1" />
    </>
  ),
  wheelchair: (
    <>
      <circle cx="10" cy="4.5" r="1.6" />
      <path d="M10 7v6h5l2 5" />
      <path d="M7.5 10.5a5 5 0 1 0 6.6 6.6" />
    </>
  ),
  toll: (
    <>
      <path d="M4 21V6h15" />
      <path d="M9 6v3h3V6M14 6v3h3V6" />
      <path d="M9 21l2-7h4l2 7" />
    </>
  ),
  "map-pin": (
    <>
      <path d="M11 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z" />
      <circle cx="11" cy="10" r="2.2" />
    </>
  ),
  globe: (
    <>
      <circle cx="11" cy="13" r="8" />
      <path d="M3 13h16M11 5c2.5 2.5 2.5 13.5 0 16M11 5c-2.5 2.5-2.5 13.5 0 16" />
    </>
  ),
  scale: (
    <>
      <path d="M4 6h13v10H9l-5 4z" />
      <path d="M10.5 8.5v3.5M10.5 14v.01" />
    </>
  ),
  chat: (
    <>
      <path d="M4 6h13v10H9l-5 4z" />
      <path d="M8 11h.01M10.5 11h.01M13 11h.01" />
    </>
  ),
  // Frontal, like the car in the illustrations: windscreen, body, headlights and two tyres.
  car: (
    <>
      <path d="M6.5 11l1.3-3.9A1.6 1.6 0 0 1 9.3 6h5.4a1.6 1.6 0 0 1 1.5 1.1L17.5 11" />
      <rect x="4" y="11" width="16" height="6" rx="2" />
      <path d="M7 14h1.5M15.5 14H17" />
      <path d="M6.5 17v2.5M17.5 17v2.5" />
    </>
  ),
  truck: (
    <>
      <path d="M3 7h10v9H3zM13 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="16.5" cy="18" r="1.6" />
    </>
  ),
  coins: (
    <>
      <ellipse cx="10" cy="7" rx="6" ry="2.5" />
      <path d="M4 7v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7" />
      <path d="M4 11v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4" />
    </>
  ),
} satisfies Record<string, ReactNode>;

// Duotone: one filled shape per icon, drawn under the stroke in the tone colour (ui.css) and
// offset down-right like the illustrations' «Offset-strek» (a misregistered print).
// The tone is decoration only; the stroke alone still carries the shape (WCAG 1.4.11).
const TONES = {
  receipt: <path d="M5 3h9l4 4v14H5z" />,
  tag: <path d="M3 19 6 7h12l3 12z" />,
  wheelchair: <circle cx="9.5" cy="15.1" r="5" />,
  toll: <path d="M9 21l2-7h4l2 7z" />,
  "map-pin": <path d="M11 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z" />,
  globe: <circle cx="11" cy="13" r="8" />,
  scale: <path d="M4 6h13v10H9l-5 4z" />,
  chat: <path d="M4 6h13v10H9l-5 4z" />,
  car: <path d="M6.5 11l1.3-3.9A1.6 1.6 0 0 1 9.3 6h5.4a1.6 1.6 0 0 1 1.5 1.1L17.5 11z" />,
  truck: <path d="M3 7h10v9H3z" />,
  coins: <path d="M4 7v8c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7c0-1.4-2.7-2.5-6-2.5S4 5.6 4 7z" />,
} satisfies Record<keyof typeof PATHS, ReactNode>;

export type PrikkenIconName = keyof typeof PATHS;

export const PRIKKEN_ICON_NAMES = Object.keys(PATHS) as PrikkenIconName[];

export function isPrikkenIconName(value: unknown): value is PrikkenIconName {
  return typeof value === "string" && value in PATHS;
}

export type PrikkenIconProps = {
  name: PrikkenIconName;
  /** Accessible name. Omit when the icon is decorative (next to visible text). */
  title?: string;
  size?: number | string;
  /**
   * `duotone` (default) has a tinted fill under the stroke; tone colour: `--pass-prikken-tone`.
   * Use `line` in running text and at 16 px, where the tone only muddies the shape.
   */
  variant?: "duotone" | "line";
};

export function PrikkenIcon({ name, title, size = "1em", variant = "duotone" }: PrikkenIconProps) {
  return (
    <svg
      className="pass-prikken"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {variant === "duotone" && (
        <g className="pass-prikken__tone" transform="translate(1 1)" stroke="none">
          {TONES[name]}
        </g>
      )}
      {PATHS[name]}
      <circle className="pass-prikken__dot" cx="20.5" cy="3.5" r="1.8" stroke="none" />
    </svg>
  );
}
