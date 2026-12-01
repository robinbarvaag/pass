import { Heading, Link, Paragraph } from "@digdir/designsystemet-react";
import { ArrowLeftIcon } from "@navikt/aksel-icons";
import type { ReactNode } from "react";
import { SignalSteps, type SignalStepsProps } from "../patterns/signal-steps";

export type FlowShellLabels = {
  back: string;
};

const nb: FlowShellLabels = {
  back: "Tilbake",
};

export type FlowShellProps = {
  /**
   * The page's h1. Leave it out when the form carries the question as its legend
   * (one question per screen, P2); the form then renders the h1 inside the legend.
   */
  title?: string | undefined;
  intro?: ReactNode;
  /** Signal steps at the top: the dot is you, each arc a step. */
  step?: SignalStepsProps;
  backHref?: string;
  /** Slot under the form, e.g. «Vi lagrer ikke postnummeret ditt». */
  aside?: ReactNode;
  children: ReactNode;
  labels?: Partial<FlowShellLabels>;
};

// Page frame for one wizard step (S2 Postnr): back link, signal steps, question, form, privacy note.
// The app layout owns <main>; this frame only orders the step's content in a readable column.
export function FlowShell({
  title,
  intro,
  step,
  backHref,
  aside,
  children,
  labels,
}: FlowShellProps) {
  const t = { ...nb, ...labels };

  return (
    <div className="pass-flow">
      {backHref ? (
        <Link href={backHref} className="pass-flow__back">
          <ArrowLeftIcon aria-hidden />
          {t.back}
        </Link>
      ) : null}
      {step ? <SignalSteps {...step} /> : null}
      {title || intro ? (
        <div className="pass-flow__head">
          {title ? (
            <Heading level={1} data-size="lg" className="pass-flow__title">
              {title}
            </Heading>
          ) : null}
          {intro ? (
            <Paragraph data-size="lg" className="pass-flow__intro">
              {intro}
            </Paragraph>
          ) : null}
        </div>
      ) : null}
      <div className="pass-flow__body">{children}</div>
      {aside ? <div className="pass-flow__aside">{aside}</div> : null}
    </div>
  );
}
