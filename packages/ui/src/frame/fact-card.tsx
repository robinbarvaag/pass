import { Heading, Paragraph } from "@digdir/designsystemet-react";
import { type ReactNode, useId } from "react";
import { CornerArcs } from "./corner-arcs";

/** Egenart «Flater»: navy, signal-is, sand. Navy carries the text on every light surface. */
export type FactCardTone = "navy" | "ice" | "sand";

export type FactCardProps = {
  /** Thin, spaced label above the fact, e.g. «Spar med avtale». */
  eyebrow?: string;
  /** The fact itself, short: «20 % rabatt med brikke». */
  fact: string;
  children?: ReactNode;
  action?: { href: string; label: string };
  tone?: FactCardTone;
  /** Offset-strek illustration above the fact. Decorative unless it has its own name. */
  illustration?: ReactNode;
  headingLevel?: 2 | 3;
};

export function FactCard({
  eyebrow,
  fact,
  children,
  action,
  tone = "navy",
  illustration,
  headingLevel = 2,
}: FactCardProps) {
  const headingId = useId();

  return (
    <section className="pass-fact" data-tone={tone} aria-labelledby={headingId}>
      {tone === "navy" ? <CornerArcs className="pass-fact__arcs" /> : null}
      {illustration ? <div className="pass-fact__illustration">{illustration}</div> : null}
      {eyebrow ? <p className="pass-fact__eyebrow">{eyebrow}</p> : null}
      <Heading level={headingLevel} data-size="md" id={headingId} className="pass-fact__fact">
        {fact}
      </Heading>
      {children ? <Paragraph className="pass-fact__text">{children}</Paragraph> : null}
      {action ? (
        <a href={action.href} className="pass-fact__action">
          {action.label}
        </a>
      ) : null}
    </section>
  );
}
