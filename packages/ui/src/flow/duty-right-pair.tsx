import { Card, Heading, Link, Paragraph } from "@digdir/designsystemet-react";
import { HandHeartIcon, TasklistIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";

export type RuleItemLabels = {
  source: string;
  lastReviewed: string;
};

const ruleNb: RuleItemLabels = {
  source: "Kilde",
  lastReviewed: "Sist kontrollert",
};

export type RuleItemProps = {
  title: string;
  children?: ReactNode;
  /** Where the rule comes from, e.g. Lovdata. */
  source?: { href: string; label: string };
  /** ISO date, e.g. «2026-12-01». Shown as «Sist kontrollert 1. desember 2026». */
  lastReviewed?: string;
  headingLevel?: 3 | 4 | 5;
  /** BCP 47 locale for the date. */
  locale?: string;
  labels?: Partial<RuleItemLabels>;
};

function formatDate(iso: string, locale: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(date);
}

// One duty or right, always with its source and when it was last checked (trust, K22).
export function RuleItem({
  title,
  children,
  source,
  lastReviewed,
  headingLevel = 3,
  locale = "nb-NO",
  labels,
}: RuleItemProps) {
  const t = { ...ruleNb, ...labels };

  return (
    <div className="pass-rule">
      <Heading level={headingLevel} data-size="2xs">
        {title}
      </Heading>
      {typeof children === "string" ? <Paragraph>{children}</Paragraph> : children}
      {source || lastReviewed ? (
        <p className="pass-rule__meta">
          {source ? (
            <span>
              {t.source}: <Link href={source.href}>{source.label}</Link>
            </span>
          ) : null}
          {lastReviewed ? (
            <span>
              {t.lastReviewed}{" "}
              <time dateTime={lastReviewed}>{formatDate(lastReviewed, locale)}</time>
            </span>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

export type DutyRightPairLabels = {
  duty: string;
  dutyTitle: string;
  right: string;
  rightTitle: string;
};

const pairNb: DutyRightPairLabels = {
  duty: "Plikt",
  dutyTitle: "Dette må du gjøre",
  right: "Rettighet",
  rightTitle: "Dette har du rett til",
};

type Rule = Omit<RuleItemProps, "headingLevel">;

export type DutyRightPairProps = {
  duties: Rule[];
  rights: Rule[];
  headingLevel?: 2 | 3;
  labels?: Partial<DutyRightPairLabels>;
};

// P3 outcome template: what you must do next to what you are entitled to. Two surfaces (sand and
// signal-ice) tell them apart, but the caps label and heading always say which is which.
export function DutyRightPair({ duties, rights, headingLevel = 2, labels }: DutyRightPairProps) {
  const t = { ...pairNb, ...labels };
  const id = useId();
  const itemLevel = (headingLevel + 1) as 3 | 4;

  const column = (kind: "duty" | "right", rules: Rule[]) => {
    const headingId = `${id}-${kind}`;
    const Icon = kind === "duty" ? TasklistIcon : HandHeartIcon;
    return (
      <Card asChild className="pass-duty-right__card" data-kind={kind}>
        <section aria-labelledby={headingId}>
          <div className="pass-duty-right__head">
            <Icon aria-hidden className="pass-duty-right__icon" />
            <div>
              <p className="pass-flow-eyebrow">{kind === "duty" ? t.duty : t.right}</p>
              <Heading level={headingLevel} data-size="sm" id={headingId}>
                {kind === "duty" ? t.dutyTitle : t.rightTitle}
              </Heading>
            </div>
          </div>
          <ul className="pass-duty-right__list">
            {rules.map((rule) => (
              <li key={rule.title}>
                <RuleItem {...rule} headingLevel={itemLevel} />
              </li>
            ))}
          </ul>
        </section>
      </Card>
    );
  };

  return (
    <div className="pass-duty-right">
      {duties.length ? column("duty", duties) : null}
      {rights.length ? column("right", rights) : null}
    </div>
  );
}
