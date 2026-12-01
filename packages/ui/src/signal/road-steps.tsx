import { Heading, Link, Paragraph } from "@digdir/designsystemet-react";
import type { ReactNode } from "react";

export type RoadStep = {
  /** Stable key; falls back to the title when it is a string. */
  id?: string;
  title: ReactNode;
  /** A string becomes a paragraph; other nodes are rendered as they are. */
  body?: ReactNode;
  link?: { href: string; label: string };
};

export type RoadStepsLabels = {
  /** Read out for the current step, after its title. */
  current: string;
};

const nb: RoadStepsLabels = { current: "Du er her" };

export type RoadStepsProps = {
  steps: RoadStep[];
  /** `auto` lays the road vertically in narrow containers and horizontally from 48rem. */
  orientation?: "vertical" | "horizontal" | "auto";
  headingLevel?: 2 | 3 | 4;
  /** 1-based index of the step the user is on. Earlier steps show as passed. */
  current?: number;
  /** Visible text at the dot where the road ends, e.g. «Ditt kort». */
  destination?: ReactNode;
  tone?: "accent" | "contrast";
  labels?: Partial<RoadStepsLabels>;
  className?: string;
};

// «Steg for steg» along the «Rett vei» line: numbered stops on a dashed road that ends in the
// dot. An ordered list, so the order is announced; the road is decoration.
export function RoadSteps({
  steps,
  orientation = "vertical",
  headingLevel = 3,
  current,
  destination,
  tone = "accent",
  labels,
  className,
}: RoadStepsProps) {
  const t = { ...nb, ...labels };
  const classes = ["pass-road-steps", className].filter(Boolean).join(" ");

  return (
    <div className={classes} data-orientation={orientation} data-tone={tone}>
      <div className="pass-road-steps__layout">
        <ol className="pass-road-steps__list">
          {steps.map((step, index) => {
            const n = index + 1;
            const state =
              current === undefined
                ? undefined
                : n < current
                  ? "passed"
                  : n === current
                    ? "current"
                    : "ahead";
            return (
              <li
                key={step.id ?? (typeof step.title === "string" ? step.title : n)}
                className="pass-road-steps__item"
                data-state={state}
                aria-current={state === "current" ? "step" : undefined}
              >
                <span className="pass-road-steps__marker" aria-hidden="true">
                  {n}
                </span>
                <div className="pass-road-steps__content">
                  <Heading level={headingLevel} data-size="xs" className="pass-road-steps__title">
                    {step.title}
                    {state === "current" ? <span className="ds-sr-only">, {t.current}</span> : null}
                  </Heading>
                  {typeof step.body === "string" ? <Paragraph>{step.body}</Paragraph> : step.body}
                  {step.link ? <Link href={step.link.href}>{step.link.label}</Link> : null}
                </div>
              </li>
            );
          })}
        </ol>
        <div className="pass-road-steps__end">
          <span className="pass-road-steps__dot" aria-hidden="true" />
          {destination ? <p className="pass-road-steps__destination">{destination}</p> : null}
        </div>
      </div>
    </div>
  );
}

/** PLAN's «StepByStepList»: the same component under its plan name. */
export const StepByStepList = RoadSteps;
export type StepByStepListProps = RoadStepsProps;
