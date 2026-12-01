import { Heading, Link, Paragraph } from "@digdir/designsystemet-react";
import { ShieldLockIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";

export type FraudCheckProps = {
  heading?: string;
  headingLevel?: 2 | 3;
  children?: ReactNode;
  link?: { href: string; label: string };
};

// «Er dette svindel?» next to invoices and payment. Calm navy, not an alarm: most bills are real.
export function FraudCheck({
  heading = "Er dette svindel?",
  headingLevel = 2,
  children = "AutoPASS og bompengeselskapene sender aldri krav om betaling på SMS eller e-post med en betalingslenke. Får du en slik melding, ikke trykk på lenken.",
  link = { href: "/svindel", label: "Slik kjenner du igjen svindel" },
}: FraudCheckProps) {
  const headingId = useId();

  return (
    <aside className="pass-fraud" aria-labelledby={headingId}>
      <ShieldLockIcon aria-hidden className="pass-fraud__icon" />
      <div className="pass-fraud__body">
        <Heading level={headingLevel} data-size="2xs" id={headingId}>
          {heading}
        </Heading>
        <Paragraph data-size="sm">{children}</Paragraph>
        <Paragraph data-size="sm">
          <Link href={link.href}>{link.label}</Link>
        </Paragraph>
      </div>
    </aside>
  );
}
