import { Button, Card, Heading, Link, Paragraph } from "@digdir/designsystemet-react";
import { ArrowRightIcon } from "@navikt/aksel-icons";
import { type CSSProperties, type ReactNode, useId } from "react";
import { Surface, type SurfaceTone } from "./surface";

export type WhoDoesWhatRole = {
  id: string;
  /** E.g. «Utstederen din» */
  title: string;
  /** Who this is in practice, e.g. «For eksempel Flyt eller SkyttelPASS». */
  who?: string;
  /** Shown in the «list» layout. */
  summary?: ReactNode;
  /** When you contact them, e.g. «Du har brikke og avtale». */
  when?: string;
  /**
   * The «fork» layout's condition, written first in the card, e.g. «Med avtale». It carries the
   * meaning, so the card colour never has to.
   */
  condition?: string;
  link?: { href: string; label: string };
  /** A logo or Prikken icon shown next to the title. Decorative unless it has its own name. */
  mark?: ReactNode;
  /** The navy card: the answer most people are looking for. */
  emphasis?: boolean;
  /**
   * «list» only: the scheme over every road (AutoPASS), not a place you turn off to. Drawn as a
   * sign the road passes under, so put it first.
   */
  frame?: boolean;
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
  /**
   * «list»: the roles as full cards along a vertical road that turns off into each of them.
   * A `frame` role (AutoPASS) is a sign the road passes under, not a turn.
   * «fork»: the road from «Du» splits in a Y, one branch and one short card per condition,
   * usually two («Med avtale», «Uten avtale»). In narrow space the branches turn off a lane.
   * «diagonal» (S1, canvas HjemDesktop2): one road falls diagonally from «Du» in the top corner
   * to the far corner, and the short cards sit on it in steps, the last (usually the navy one)
   * at the end. In narrow space it is the same lane with exits as «fork».
   */
  layout?: "list" | "fork" | "diagonal";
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
  layout = "list",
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
      <div className="pass-wdw__layout" data-layout={layout}>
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

        {layout === "fork" || layout === "diagonal" ? (
          <ForkRoad roles={roles} start={t.start} diagonal={layout === "diagonal"} />
        ) : (
          <div className="pass-wdw__road" data-layout="list">
            <p className="pass-wdw__start">{t.start}</p>
            <ul className="pass-wdw__roles">
              {roles.map((role) => (
                <li
                  key={role.id}
                  className="pass-wdw__item"
                  data-frame={role.frame ? "" : undefined}
                >
                  {role.frame ? null : <Exit />}
                  <Card
                    className={role.emphasis ? "pass-wdw__role pass-on-navy" : "pass-wdw__role"}
                    data-emphasis={role.emphasis ? "" : undefined}
                    data-frame={role.frame ? "" : undefined}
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
          </div>
        )}
      </div>
    </Surface>
  );
}

// The fork: a real Y. One road leaves «Du» and splits, one branch per condition, and every
// branch ends in its own dot on the card it leads to. Wide: the split is drawn in its own grid
// row above the cards, so the branch ends line up with the card centres however tall the text
// gets. Narrow: the road runs down a lane and turns off into each card like an exit. The road
// is decoration; the cards are a list and the condition is written in each.
// Diagonal: the same markup, but wide it draws one road from corner to corner behind the cards,
// and each card steps further along it (`--pass-wdw-at`, 0–1 of the free width).
function ForkRoad({
  roles,
  start,
  diagonal = false,
}: {
  roles: WhoDoesWhatRole[];
  start: string;
  diagonal?: boolean;
}) {
  const branches = diagonal ? [DIAGONAL] : forkBranches(roles.length);
  return (
    <div className="pass-wdw__fork">
      <div
        className="pass-wdw__road"
        data-layout={diagonal ? "diagonal" : "fork"}
        style={{ "--pass-wdw-branches": roles.length } as CSSProperties}
      >
        <p className="pass-wdw__start">{start}</p>
        <svg
          className="pass-wdw__fork-road"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          {branches.map((d) => (
            <path key={`band-${d}`} className="pass-wdw__fork-band" d={d} />
          ))}
          {branches.map((d) => (
            <path key={`dash-${d}`} className="pass-wdw__fork-dash" d={d} />
          ))}
        </svg>
        <ul className="pass-wdw__roles">
          {roles.map((role, index) => (
            <li
              key={role.id}
              className="pass-wdw__item"
              style={
                diagonal
                  ? ({ "--pass-wdw-at": stepAt(index, roles.length) } as CSSProperties)
                  : undefined
              }
            >
              <Exit />
              <div
                className={role.emphasis ? "pass-wdw__stop pass-on-navy" : "pass-wdw__stop"}
                data-emphasis={role.emphasis ? "" : undefined}
              >
                {role.condition ? (
                  <p className="pass-wdw__condition">
                    <strong>{role.condition}</strong>
                  </p>
                ) : null}
                <p className="pass-wdw__stop-text">
                  {role.title}
                  {role.who ? ` – ${role.who}` : null}
                </p>
                {role.link ? <Link href={role.link.href}>{role.link.label}</Link> : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Where the road turns off the lane into a card, and the dot it arrives at. Decoration. */
function Exit() {
  return (
    <>
      <svg className="pass-wdw__exit" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
        <path className="pass-wdw__fork-band" d={EXIT} />
        <path className="pass-wdw__fork-dash" d={EXIT} />
      </svg>
      <span className="pass-wdw__arrive" aria-hidden="true" />
    </>
  );
}

/**
 * The exit in the lane layouts, in units of `--ds-size-1`: the lane is 8 wide with its centre
 * at 4, the gap to the card 4, so the curve leaves the lane centre and meets the card edge.
 */
const EXIT = "M4 0 C4 6, 6 10, 12 10";

/**
 * The split in the wide layout, in a 0–100 box stretched over the cards: a short trunk down from
 * «Du», then one S-curve per branch that arrives straight down on the centre of its column.
 * Every branch starts at the trunk, so the shared dashes line up.
 */
function forkBranches(count: number): string[] {
  const n = Math.max(1, count);
  return Array.from({ length: n }, (_, i) => {
    const x = round(((i + 0.5) * 100) / n);
    return `M50 0 L50 30 C50 70, ${x} 55, ${x} 100`;
  });
}

/**
 * The diagonal road in a 0–100 box stretched over «Du» and the cards (canvas HjemDesktop2):
 * level out of «Du» in the top corner, down through the middle, and out to the far corner.
 */
const DIAGONAL = "M4 8 C22 8, 28 50, 50 50 S 78 94, 98 90";

/** How far along the free width card `index` of `count` sits: evenly stepped, the last at the end. */
function stepAt(index: number, count: number): number {
  return round((index + 1) / Math.max(1, count));
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
