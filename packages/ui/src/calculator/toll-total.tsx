import { type ReactNode, useId } from "react";
import { SignalMark } from "../signal/signal-mark";

export type TollTotalProps = {
  /** Thin caps label, e.g. «Estimat». */
  eyebrow: string;
  /** The trip in words; the section's heading. «Bergen lufthavn Flesland → Bergen sentrum». */
  route: ReactNode;
  /** The number on its own, formatted: «56». */
  amount: string;
  /** Unit after the number: «kr». */
  unit: string;
  /** What the number is: «med brikke og avtale». */
  amountLabel: string;
  /** The other price, always shown: «Uten avtale: 70 kr». */
  other?: ReactNode;
  /** Facts about the trip: «4 bomstasjoner», «17 km», «ca. 25 min». */
  meta?: string[];
  headingLevel?: 2 | 3;
  id?: string;
};

// «Full signal» for the calculator: the answer on the logo's navy card, the number big and the
// other price right under it, so the agreement choice never hides a price (PLAN §6.8).
export function TollTotal({
  eyebrow,
  route,
  amount,
  unit,
  amountLabel,
  other,
  meta = [],
  headingLevel = 2,
  id,
}: TollTotalProps) {
  const headingId = useId();
  const Heading = `h${headingLevel}` as const;

  return (
    <section
      className="pass-toll-total pass-on-navy"
      aria-labelledby={headingId}
      id={id}
      tabIndex={id ? -1 : undefined}
    >
      <SignalMark lit={3} tone="signal" size="lg" className="pass-toll-total__mark" />
      <p className="pass-toll-total__eyebrow">{eyebrow}</p>
      <Heading id={headingId} className="pass-toll-total__route">
        {route}
      </Heading>
      <p className="pass-toll-total__amount">
        <span className="pass-toll-total__number">{amount}</span>{" "}
        <span className="pass-toll-total__unit">{unit}</span>{" "}
        <span className="pass-toll-total__label">{amountLabel}</span>
      </p>
      {other ? <p className="pass-toll-total__other">{other}</p> : null}
      {meta.length ? (
        <ul className="pass-toll-total__meta">
          {meta.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
