import { Tag } from "@digdir/designsystemet-react";
import type { ReactNode } from "react";
import { RoadSteps } from "../signal/road-steps";

/** How a rule chip reads: rush costs more, discounts and the hour rule save, `info` is neutral. */
export type TollChipTone = "rush" | "saving" | "free" | "info" | "warning";

export type TollChip = { label: string; tone: TollChipTone };

export type TollPassageView = {
  id: string;
  name: string;
  /** «07:42», machine-readable time in `dateTime`. */
  time: string;
  dateTime?: string;
  /** Operator or project, e.g. «Ferde · Bomringen Bergen». */
  operator?: string;
  /** Price in the chosen scenario: «56 kr» or «0 kr». */
  price: string;
  /** The other scenario, e.g. «70 kr uten avtale». */
  otherPrice?: string;
  chips?: TollChip[];
};

export type TollPassagesLabels = {
  /** Read before the time, e.g. «ca. kl.». */
  at: string;
  /** Read before the chips. */
  rules: string;
};

const nb: TollPassagesLabels = { at: "ca. kl.", rules: "Regler" };

const CHIP_COLOR: Record<TollChipTone, string> = {
  rush: "sol",
  saving: "success",
  free: "success",
  info: "neutral",
  warning: "warning",
};

export type TollPassagesProps = {
  passages: TollPassageView[];
  /** Text at the dot where the road ends: «Fremme ca. kl. 08:05». */
  destination?: ReactNode;
  headingLevel?: 3 | 4;
  labels?: Partial<TollPassagesLabels>;
};

// The passages along «Rett vei-linjen»: one stop per toll station in driving order, each with
// time, price and the rules that changed it. It is also the text version of the route sketch.
export function TollPassages({
  passages,
  destination,
  headingLevel = 3,
  labels,
}: TollPassagesProps) {
  const t = { ...nb, ...labels };

  return (
    <RoadSteps
      className="pass-toll-passages"
      headingLevel={headingLevel}
      destination={destination}
      steps={passages.map((p) => ({
        id: p.id,
        title: p.name,
        body: (
          <div className="pass-toll-passage">
            <p className="pass-toll-passage__when">
              {t.at} <time dateTime={p.dateTime ?? p.time}>{p.time}</time>
              {p.operator ? (
                <span className="pass-toll-passage__operator"> · {p.operator}</span>
              ) : null}
            </p>
            <p className="pass-toll-passage__price">
              <strong>{p.price}</strong>
              {p.otherPrice ? (
                <span className="pass-toll-passage__other">{p.otherPrice}</span>
              ) : null}
            </p>
            {p.chips?.length ? (
              <ul className="pass-toll-passage__chips" aria-label={t.rules}>
                {p.chips.map((c) => (
                  <li key={c.label}>
                    <Tag data-size="sm" data-color={CHIP_COLOR[c.tone]} data-tone={c.tone}>
                      {c.label}
                    </Tag>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ),
      }))}
    />
  );
}
