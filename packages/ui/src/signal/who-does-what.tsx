import { Button, Card, Heading, Link, Paragraph } from "@digdir/designsystemet-react";
import { ArrowRightIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";
import { Surface, type SurfaceTone } from "./surface";

export type WhoDoesWhatRole = {
  id: string;
  /** E.g. «Utstederen din» */
  title: string;
  /** Who this is in practice, e.g. «For eksempel Flyt eller SkyttelPASS». */
  who?: string;
  summary: ReactNode;
  /** When you contact them, e.g. «Du har brikke og avtale». */
  when?: string;
  link?: { href: string; label: string };
  /** A logo or Prikken icon shown next to the title. Decorative unless it has its own name. */
  mark?: ReactNode;
  /** The navy card: the answer most people are looking for. */
  emphasis?: boolean;
};

export type WhoDoesWhatLabels = {
  eyebrow: string;
  /** The start of the road. */
  start: string;
  when: string;
};

const nb: WhoDoesWhatLabels = {
  eyebrow: "Hvem gjør hva?",
  start: "Du",
  when: "Kontakt dem når:",
};

export type WhoDoesWhatProps = {
  heading: string;
  intro?: ReactNode;
  action?: { href: string; label: string };
  roles: WhoDoesWhatRole[];
  headingLevel?: 2 | 3;
  tone?: Extract<SurfaceTone, "sand" | "signal-is" | "plain">;
  labels?: Partial<WhoDoesWhatLabels>;
  className?: string;
};

// «Hvem gjør hva»: the AutoPASS scheme, the toll company and the issuer explained side by
// side, joined by the road line. Answers «who do I contact?» before the user has to ask.
export function WhoDoesWhat({
  heading,
  intro,
  action,
  roles,
  headingLevel = 2,
  tone = "sand",
  labels,
  className,
}: WhoDoesWhatProps) {
  const t = { ...nb, ...labels };
  const headingId = useId();
  const roleLevel = (headingLevel + 1) as 3 | 4;
  const classes = ["pass-wdw", className].filter(Boolean).join(" ");

  return (
    <Surface tone={tone} shape="rounded" padding="lg" labelledBy={headingId} className={classes}>
      <div className="pass-wdw__layout">
        <div className="pass-wdw__intro">
          <p className="pass-wdw__eyebrow">{t.eyebrow}</p>
          <Heading level={headingLevel} data-size="lg" id={headingId}>
            {heading}
          </Heading>
          {typeof intro === "string" ? <Paragraph data-size="lg">{intro}</Paragraph> : intro}
          {action ? (
            <Button asChild>
              <a href={action.href}>
                {action.label}
                <ArrowRightIcon aria-hidden />
              </a>
            </Button>
          ) : null}
        </div>

        <div className="pass-wdw__road">
          <p className="pass-wdw__start">{t.start}</p>
          <ul className="pass-wdw__roles">
            {roles.map((role) => (
              <li key={role.id} className="pass-wdw__item">
                <Card
                  className={role.emphasis ? "pass-wdw__role pass-on-navy" : "pass-wdw__role"}
                  data-emphasis={role.emphasis ? "" : undefined}
                >
                  <div className="pass-wdw__role-head">
                    {role.mark ? <span className="pass-wdw__mark">{role.mark}</span> : null}
                    <Heading level={roleLevel} data-size="2xs">
                      {role.title}
                    </Heading>
                  </div>
                  {role.who ? <p className="pass-wdw__who">{role.who}</p> : null}
                  {typeof role.summary === "string" ? (
                    <Paragraph data-size="sm">{role.summary}</Paragraph>
                  ) : (
                    role.summary
                  )}
                  {role.when ? (
                    <Paragraph data-size="sm" className="pass-wdw__when">
                      <strong>{t.when}</strong> {role.when}
                    </Paragraph>
                  ) : null}
                  {role.link ? <Link href={role.link.href}>{role.link.label}</Link> : null}
                </Card>
              </li>
            ))}
          </ul>
          <span className="pass-wdw__dot" aria-hidden="true" />
        </div>
      </div>
    </Surface>
  );
}
