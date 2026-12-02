import {
  AnswerSummary,
  Button,
  Heading,
  Link,
  Paragraph,
  PrivacyNote,
  SignalSteps,
  type SummaryAnswer,
} from "@autopass/ui";
import { type ReactNode, useId } from "react";

export type StepScreenProps = {
  taskTitle: string;
  signal: { current: number; total: number; done?: boolean };
  back: { href: string; label: string };
  /** The step's h1. Leave it out when the content carries it (the legend on S4, Ditt kort). */
  title?: ReactNode;
  lead?: ReactNode;
  answers?: SummaryAnswer[];
  why?: string;
  aside?: ReactNode;
  children?: ReactNode;
};

// The step layout of apps/web (src/flows/step-frame.tsx), with handbook class names: the back
// link on the logo's edge, the question column (7/12) with Rett vei-linjen, the h1 and the form,
// and the side column (4/12) with «Dine svar», why we ask and the privacy note. Styles:
// screens.css («S2–S4»), copied from apps/web flow-web.css.
export function StepScreen({
  taskTitle,
  signal,
  back,
  title,
  lead,
  answers,
  why,
  aside,
  children,
}: StepScreenProps) {
  const whyId = useId();
  return (
    <div className="hb-screen__container hb-flow-page">
      <Link href={back.href} className="hb-flow__back">
        <BackIcon />
        {back.label}
      </Link>
      <div className="hb-flow">
        <div className="hb-flow__main">
          {signal.done ? (
            <div
              className="pass-outcome__signal hb-flow__signal hb-flow__signal--done"
              data-color="accent"
            >
              <SignalSteps
                variant="road"
                current={signal.current}
                total={signal.total}
                done
                title="Vi har funnet riktig selskap"
                doneLabel={`Steg ${signal.current} av ${signal.total} · Full signal`}
              />
            </div>
          ) : (
            <div className="hb-flow__signal">
              <SignalSteps
                variant="road"
                current={signal.current}
                total={signal.total}
                title={taskTitle}
              />
            </div>
          )}
          {title ? (
            <div className="hb-flow__intro">
              <Heading level={1} data-size="xl" className="pass-page-title">
                {title}
              </Heading>
              {lead ? <Paragraph data-size="lg">{lead}</Paragraph> : null}
            </div>
          ) : null}
          {children}
        </div>

        <div className="hb-flow__aside">
          {answers?.length ? (
            <div className="hb-flow__panel">
              <AnswerSummary answers={answers} />
            </div>
          ) : null}
          {aside}
          {why ? (
            <section aria-labelledby={whyId} className="hb-flow__why">
              <Heading level={2} data-size="2xs" id={whyId}>
                Hvorfor spør vi?
              </Heading>
              <Paragraph data-size="sm">{why}</Paragraph>
            </section>
          ) : null}
          <PrivacyNote>
            Vi lagrer ikke svarene dine. De brukes bare til å finne riktig selskap.
          </PrivacyNote>
        </div>
      </div>
    </div>
  );
}

/** «Del kortet» and «Skriv ut» under Ditt kort, as apps/web renders them after hydration. */
export function CardButtons() {
  return (
    <div className="hb-flow__card-buttons">
      <Button type="button" variant="secondary">
        Del kortet
      </Button>
      <Button type="button" variant="secondary">
        Skriv ut
      </Button>
    </div>
  );
}

function BackIcon() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m14.5 6-6 6 6 6" />
    </svg>
  );
}
