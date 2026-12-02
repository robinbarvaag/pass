import { Button, Heading, Paragraph } from "@digdir/designsystemet-react";
import { ArrowRightIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";
import { Surface } from "../signal/surface";

export type TollCalculatorTeaserLink = { href: string; label: string };

export type TollCalculatorTeaserProps = {
  /** Thin caps label, e.g. «Bompengekalkulator». */
  eyebrow?: string;
  /** The question in the user's words: «Hva koster turen?». */
  heading: ReactNode;
  /** One sentence on what the calculator gives you. */
  children?: ReactNode;
  /** The pill into the calculator. */
  action: TollCalculatorTeaserLink;
  /** A few trips that open the calculator with the answer, e.g. «Flesland – Bergen sentrum». */
  examples?: TollCalculatorTeaserLink[];
  /** Label before the examples, e.g. «Prøv». */
  examplesLabel?: string;
  /** Offset-strek illustration; decorative. */
  illustration?: ReactNode;
  headingLevel?: 2 | 3;
};

// The calculator's door on the home page (PLAN §6.2, item 5): a sand Flate like the calculator's
// own form card, the question first, one pill into the tool and a few trips that open with the
// answer. Plain links, so it works without JavaScript.
export function TollCalculatorTeaser({
  eyebrow,
  heading,
  children,
  action,
  examples = [],
  examplesLabel,
  illustration,
  headingLevel = 2,
}: TollCalculatorTeaserProps) {
  const headingId = useId();
  const examplesId = useId();

  return (
    <Surface
      tone="sand"
      shape="rounded"
      padding="md"
      labelledBy={headingId}
      className="pass-calc-teaser"
    >
      <div className="pass-calc-teaser__layout">
        <div className="pass-calc-teaser__body">
          {eyebrow ? <p className="pass-calc-teaser__eyebrow">{eyebrow}</p> : null}
          <Heading level={headingLevel} data-size="md" id={headingId}>
            {heading}
          </Heading>
          {children ? <Paragraph className="pass-calc-teaser__text">{children}</Paragraph> : null}
          <Button asChild className="pass-calc-teaser__action">
            <a href={action.href}>
              {action.label}
              <ArrowRightIcon aria-hidden />
            </a>
          </Button>
          {examples.length ? (
            <div className="pass-calc-teaser__examples">
              {examplesLabel ? (
                <p id={examplesId} className="pass-calc-teaser__examples-label">
                  {examplesLabel}
                </p>
              ) : null}
              <ul aria-labelledby={examplesLabel ? examplesId : undefined}>
                {examples.map((e) => (
                  <li key={e.href}>
                    <a href={e.href}>{e.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        {illustration ? <div className="pass-calc-teaser__art">{illustration}</div> : null}
      </div>
    </Surface>
  );
}
