export type RoadLineOrientation = "vertical" | "horizontal" | "auto";
export type RoadLineTone = "accent" | "contrast";

export type RoadLineProps = {
  /** `auto` is vertical in narrow containers and horizontal from 48rem. */
  orientation?: RoadLineOrientation;
  /** `winding` curves like the line on the front page; `straight` follows lists and flows. */
  shape?: "straight" | "winding";
  /** The light road band behind the dashes. */
  band?: boolean;
  /** End in the dot: the answer («Ditt kort»). */
  end?: boolean;
  /** `contrast` for navy surfaces. */
  tone?: RoadLineTone;
  className?: string;
};

const WINDING = {
  horizontal: "M10 40 C120 40, 160 150, 300 150 S 500 260, 610 250",
  vertical: "M40 10 C40 120, 150 160, 150 300 S 260 500, 250 610",
} as const;

// «Rett vei-linjen»: a dashed road that runs through a section and ends in the dot.
// Always decoration; the content it connects carries the meaning.
export function RoadLine({
  orientation = "vertical",
  shape = "straight",
  band = true,
  end = true,
  tone = "accent",
  className,
}: RoadLineProps) {
  const classes = ["pass-road-line", className].filter(Boolean).join(" ");

  return (
    <div
      className={classes}
      data-orientation={orientation}
      data-shape={shape}
      data-tone={tone}
      data-band={band ? "" : undefined}
      aria-hidden="true"
    >
      {shape === "winding" ? (
        (["horizontal", "vertical"] as const).map((axis) => (
          <svg
            key={axis}
            className="pass-road-line__curve"
            data-axis={axis}
            viewBox={axis === "horizontal" ? "0 0 620 300" : "0 0 300 620"}
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            {band ? <path className="pass-road-line__band" d={WINDING[axis]} /> : null}
            <path className="pass-road-line__dash" d={WINDING[axis]} />
          </svg>
        ))
      ) : (
        <span className="pass-road-line__track" />
      )}
      {end ? <span className="pass-road-line__dot" /> : null}
    </div>
  );
}
