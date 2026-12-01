import { Heading, Link, Paragraph, SignalSteps } from "@autopass/ui";
import NextLink from "next/link";
import type { ReactNode } from "react";
import type { FlowStrings } from "./strings";

export type StepSignal = { current: number; total: number; done?: boolean };

export type StepFrameProps = {
  s: FlowStrings;
  /** Language of the interface strings when it differs from the page (fallback to nb). */
  lang?: string;
  taskTitle: string;
  signal: StepSignal;
  back: { href: string; label: string };
  /** The step's h1. Leave it out when the form carries the question as its legend (S4). */
  title?: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
};

// One layout for every step (Postnr.dc.html): back link, the signal arcs with the task name,
// the step's own h1, then the content and the privacy line.
export function StepFrame({
  s,
  lang,
  taskTitle,
  signal,
  back,
  title,
  lead,
  children,
}: StepFrameProps) {
  return (
    <div className="site-container">
      <div className="site-flow" lang={lang}>
        <Link asChild className="site-flow__back">
          <NextLink href={back.href} prefetch={false}>
            <BackIcon />
            {back.label}
          </NextLink>
        </Link>
        {signal.done ? (
          // Full signal: the logo's navy card with white arcs (Kort.dc.html).
          <div className="pass-outcome__signal" data-color="accent">
            <SignalSteps
              current={signal.current}
              total={signal.total}
              done
              title={s.found}
              label={s.step}
              doneLabel={s.done(signal.current)}
            />
          </div>
        ) : (
          <SignalSteps
            current={signal.current}
            total={signal.total}
            title={taskTitle}
            label={s.step}
          />
        )}
        {title ? (
          <div className="site-flow__intro">
            <Heading level={1} data-size="lg">
              {title}
            </Heading>
            {lead ? <Paragraph data-size="lg">{lead}</Paragraph> : null}
          </div>
        ) : null}
        {children}
        <Paragraph data-size="sm" className="site-flow__privacy">
          {s.privacy}
        </Paragraph>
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
