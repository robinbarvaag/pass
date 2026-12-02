// Named parts, not Details.Summary: from a server component the compound is a client reference
// and its static members are undefined.
import {
  Details,
  DetailsContent,
  DetailsSummary,
  Heading,
  Tag,
} from "@digdir/designsystemet-react";
import type { ReactNode } from "react";

export type CalculationRule = {
  id: string;
  text: ReactNode;
  /** Our assumption rather than data: marked so the reader can weigh it. */
  assumption?: boolean;
};

export type CalculationGroup = {
  heading: string;
  rules: CalculationRule[];
};

export type HowWeCalculatedLabels = {
  summary: string;
  assumption: string;
  general: string;
};

const nb: HowWeCalculatedLabels = {
  summary: "Slik regnet vi",
  assumption: "Antakelse",
  general: "Gjelder alle beregninger",
};

export type HowWeCalculatedProps = {
  /** One group per price, e.g. «Med brikke og avtale» and «Uten avtale». */
  groups: CalculationGroup[];
  /** Assumptions that hold for every trip. */
  general?: ReactNode[];
  /** Sources and licence, under the lists. */
  footer?: ReactNode;
  /** Open by default, e.g. when printing. */
  open?: boolean;
  labels?: Partial<HowWeCalculatedLabels>;
  headingLevel?: 3 | 4;
};

// «Slik regnet vi» (PLAN §6.8): every rule that touched the price, in plain words, with our
// assumptions marked. A native <details>, so it opens without JavaScript.
export function HowWeCalculated({
  groups,
  general = [],
  footer,
  open = false,
  labels,
  headingLevel = 3,
}: HowWeCalculatedProps) {
  const t = { ...nb, ...labels };

  return (
    <Details className="pass-how" defaultOpen={open}>
      <DetailsSummary>{t.summary}</DetailsSummary>
      <DetailsContent>
        <div className="pass-how__content">
          {groups.map((g) =>
            g.rules.length ? (
              <section key={g.heading} className="pass-how__group">
                <Heading level={headingLevel} data-size="2xs">
                  {g.heading}
                </Heading>
                <RuleList rules={g.rules} assumption={t.assumption} />
              </section>
            ) : null,
          )}
          {general.length ? (
            <section className="pass-how__group">
              <Heading level={headingLevel} data-size="2xs">
                {t.general}
              </Heading>
              <ul className="pass-how__list">
                {general.map((text, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: a fixed, ordered list of sentences.
                  <li key={i}>{text}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {footer ? <div className="pass-how__footer">{footer}</div> : null}
        </div>
      </DetailsContent>
    </Details>
  );
}

function RuleList({ rules, assumption }: { rules: CalculationRule[]; assumption: string }) {
  return (
    <ul className="pass-how__list">
      {rules.map((r) => (
        <li key={r.id}>
          {r.text}
          {r.assumption ? (
            <>
              {" "}
              <Tag data-size="sm" data-color="warning" className="pass-how__assumption">
                {assumption}
              </Tag>
            </>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
