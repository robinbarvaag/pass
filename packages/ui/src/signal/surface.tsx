import type { ReactNode } from "react";

export type SurfaceTone = "plain" | "navy" | "signal-is" | "sand" | "kveldssol";

export type SurfaceProps = {
  tone?: SurfaceTone;
  /** Block padding; inline padding follows the page gutter. */
  padding?: "none" | "sm" | "md" | "lg";
  /** `bleed` runs edge to edge; `rounded` is a card-like block inside the page column. */
  shape?: "bleed" | "rounded";
  /** Keep content in the page column (max 77.5rem) while the colour bleeds. */
  contained?: boolean;
  as?: "section" | "div" | "aside" | "header" | "footer";
  /** Id of the heading that names a `section` or `aside` landmark. */
  labelledBy?: string;
  /** A vertical RoadLine in a lane at the start of the content column. Decoration. */
  road?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
};

// «Flater»: full-bleed bands that give the page rhythm. Navy text on every light surface,
// and on navy the Designsystemet colours are inverted so buttons, links and focus stay
// visible. Kveldssol is decoration: use it sparingly, never as a text colour.
export function Surface({
  tone = "plain",
  padding = "md",
  shape = "bleed",
  contained = true,
  as: Tag = "section",
  labelledBy,
  road,
  id,
  className,
  children,
}: SurfaceProps) {
  const classes = ["pass-surface", tone === "navy" ? "pass-on-navy" : null, className]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag
      id={id}
      className={classes}
      data-tone={tone}
      data-padding={padding}
      data-shape={shape}
      aria-labelledby={labelledBy}
    >
      <div
        className="pass-surface__inner"
        data-contained={contained ? "" : undefined}
        data-road={road ? "" : undefined}
      >
        {road ? (
          <>
            <div className="pass-surface__road" aria-hidden="true">
              {road}
            </div>
            <div className="pass-surface__content">{children}</div>
          </>
        ) : (
          children
        )}
      </div>
    </Tag>
  );
}
