import {
  AnswerSummary,
  Heading,
  Link,
  Paragraph,
  PrivacyNote,
  SignalSteps,
  type SummaryAnswer,
} from "@autopass/ui";
import NextLink from "next/link";
import { type ReactNode, useId } from "react";
import type { FlowStrings } from "./strings";

export type StepSignal = { current: number; total: number; done?: boolean };

export type StepFrameProps = {
  s: FlowStrings;
  /** Language of the interface strings when it differs from the page (fallback to nb). */
  lang?: string;
  taskTitle: string;
  signal: StepSignal;
  back: { href: string; label: string };
  /** The step's h1. Leave it out when the content carries it (the legend on S4, Ditt kort). */
  title?: ReactNode;
  lead?: ReactNode;
  /** «Dine svar»: the answers so far, each with a link back to its step. */
  answers?: SummaryAnswer[];
  /** «Hvorfor spør vi?»: one or two sentences on why this question decides the company. */
  why?: string;
  /** More for the side column, above «Hvorfor spør vi?» (S4: savings and the fraud check). */
  aside?: ReactNode;
  children?: ReactNode;
};

// One layout for every step, in the shared page container (Postnr, Faktura and Kort.dc.html):
// the back link on the logo's left edge, then the question column (7/12) with Rett vei-linjen,
// the h1 and the form, and a side column (4/12) with «Dine svar», the privacy note and why we
// ask. On phones the side column follows the question.
export function StepFrame({
  s,
  lang,
  taskTitle,
  signal,
  back,
  title,
  lead,
  answers,
  why,
  aside,
  children,
}: StepFrameProps) {
  const whyId = useId();
  return (
    <div className="pass-container site-flow-page" lang={lang}>
      <Link asChild className="site-flow__back">
        <NextLink href={back.href} prefetch={false}>
          <BackIcon />
          {back.label}
        </NextLink>
      </Link>
      <div className="site-flow" data-outcome={signal.done ? "" : undefined}>
        <div className="site-flow__main">
          {signal.done ? (
            // Full signal: the logo's navy card, the road has reached the dot (Kort.dc.html).
            <div className="pass-outcome__signal site-flow__signal" data-color="accent">
              <SignalSteps
                variant="road"
                current={signal.current}
                total={signal.total}
                done
                title={s.found}
                label={s.step}
                doneLabel={s.done(signal.current)}
              />
            </div>
          ) : (
            <div className="site-flow__signal">
              <SignalSteps
                variant="road"
                current={signal.current}
                total={signal.total}
                title={taskTitle}
                label={s.step}
              />
            </div>
          )}
          {title ? (
            <div className="site-flow__intro">
              <Heading level={1} data-size="xl" className="pass-page-title">
                {title}
              </Heading>
              {lead ? <Paragraph data-size="lg">{lead}</Paragraph> : null}
            </div>
          ) : null}
          {children}
        </div>

        <div className="site-flow__aside">
          {answers?.length ? (
            <div className="site-flow__panel">
              <AnswerSummary
                answers={answers}
                labels={{ title: s.summary.title, change: s.summary.change }}
              />
            </div>
          ) : null}
          {aside}
          {why ? (
            <section aria-labelledby={whyId} className="site-flow__why">
              <Heading level={2} data-size="2xs" id={whyId}>
                {s.whyAsk.title}
              </Heading>
              <Paragraph data-size="sm">{why}</Paragraph>
            </section>
          ) : null}
          <PrivacyNote>{s.privacy}</PrivacyNote>
        </div>
      </div>
    </div>
  );
}

/** Chevron as in the canvas. Inline so the app does not need the icon package. */
export function BackIcon() {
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
