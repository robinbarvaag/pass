import { Heading, Link } from "@digdir/designsystemet-react";
import { ArrowLeftIcon } from "@navikt/aksel-icons";
import type { ReactNode } from "react";
import { SignalSteps, type SignalStepsProps } from "../patterns/signal-steps";

export type OutcomeHeaderProps = {
  /** The conclusion in the user's words: «Ferde behandler søknaden din». */
  title: string;
  /** Thin caps label above the headline, e.g. «Svar · uten avtale». */
  eyebrow?: string;
  /** Full signal band: shown when the right company is found. */
  signal?: SignalStepsProps | undefined;
  backHref?: string;
  /** e.g. «Endre postnummer (5003)». */
  backLabel?: string;
  /** Usually a ShortAnswer. */
  children?: ReactNode;
};

// Top of every outcome page (P3: conclusion first, then duties, rights and the company).
export function OutcomeHeader({
  title,
  eyebrow,
  signal,
  backHref,
  backLabel = "Tilbake",
  children,
}: OutcomeHeaderProps) {
  return (
    <header className="pass-outcome">
      {backHref ? (
        <Link href={backHref} className="pass-flow__back">
          <ArrowLeftIcon aria-hidden />
          {backLabel}
        </Link>
      ) : null}
      {signal ? (
        <div className="pass-outcome__signal" data-color="accent">
          <SignalSteps {...signal} />
        </div>
      ) : null}
      <div className="pass-outcome__title">
        {eyebrow ? <p className="pass-flow-eyebrow">{eyebrow}</p> : null}
        <Heading level={1} data-size="lg">
          {title}
        </Heading>
      </div>
      {children}
    </header>
  );
}

export type ShortAnswerProps = {
  children: ReactNode;
  label?: string;
  /** strong: navy box (default). subtle: signal-ice box, for when the outcome is «ett spørsmål til». */
  variant?: "strong" | "subtle";
  /** Editors write at most 300 characters (Studio validates; we warn in development). */
  maxLength?: number;
};

// The answer in one breath. Boxed and high up so it is the first thing you read, and the text
// a search engine or a shared link shows.
export function ShortAnswer({
  children,
  label = "Kort svar",
  variant = "strong",
  maxLength = 300,
}: ShortAnswerProps) {
  if (typeof children === "string" && children.length > maxLength) {
    console.warn(
      `ShortAnswer: ${children.length} tegn, maks ${maxLength}. Korte svar skal kunne leses i ett blikk.`,
    );
  }

  return (
    <div className="pass-short-answer" data-variant={variant}>
      <p className="pass-flow-eyebrow">{label}</p>
      <div className="pass-short-answer__text">
        {typeof children === "string" ? <p>{children}</p> : children}
      </div>
    </div>
  );
}
