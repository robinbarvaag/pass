import { Card, Heading, Paragraph } from "@digdir/designsystemet-react";
import type { ReactNode } from "react";
import { CornerArcs } from "../frame/corner-arcs";
import type { IllustrationName } from "../illustrations/illustration";
import type { PrikkenIconName } from "./prikken-icon";

export type Task = {
  id: string;
  href: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  /** Spot illustration. Shown instead of the icon when the tile is a top task (`featured`). */
  illustration?: ReactNode;
  /** Language of title and description when it differs from the page (a nb fallback). */
  lang?: string;
};

/** The spot illustration that belongs with each task icon. Eierskifte (`car`) has none yet. */
export const TASK_ILLUSTRATIONS: Partial<Record<PrikkenIconName, IllustrationName>> = {
  receipt: "faktura",
  "map-pin": "postnummer",
  tag: "brikke",
  wheelchair: "fritak",
  scale: "klage",
  chat: "kontakt",
  globe: "utland",
  truck: "tunge",
  toll: "bomstasjon",
};

export type TaskGridProps = {
  tasks: Task[];
  headingLevel?: 2 | 3;
  /**
   * The first n tasks are top tasks: wider tiles with their illustration. Order the tasks most
   * common first (P2). Two top tasks and six others fill whole rows on a wide screen.
   */
  featured?: number;
  "aria-labelledby"?: string;
};

export function TaskGrid({ tasks, headingLevel = 3, featured = 0, ...rest }: TaskGridProps) {
  const grid = (
    <ul className="pass-task-grid" data-featured={featured > 0 ? "" : undefined} {...rest}>
      {tasks.map((task, i) => (
        <li key={task.id} data-featured={i < featured ? "" : undefined}>
          <TaskTile {...task} headingLevel={headingLevel} featured={i < featured} />
        </li>
      ))}
    </ul>
  );
  // With top tasks the grid lays out from its own width, so it needs a container around it.
  return featured > 0 ? <div className="pass-task-board">{grid}</div> : grid;
}

// Egenart (HjemDesktop2): Prikken icon in a white square, title in the user's words, and the
// signal arcs rolling out of the corner on hover and focus. The whole tile is one link.
// A top task (featured) trades the icon for its spot illustration, whose own signal lights up.
export function TaskTile({
  href,
  title,
  description,
  icon,
  illustration,
  lang,
  headingLevel = 3,
  featured = false,
}: Omit<Task, "id"> & { headingLevel?: 2 | 3; featured?: boolean }) {
  const spot = featured && illustration;
  return (
    <Card
      asChild
      variant="default"
      className="pass-task-tile"
      data-featured={featured ? "" : undefined}
    >
      <a href={href} lang={lang} hrefLang={lang}>
        {spot ? null : <CornerArcs className="pass-task-tile__arcs" />}
        {icon && !spot ? (
          <span className="pass-task-tile__icon" aria-hidden>
            {icon}
          </span>
        ) : null}
        {/* A div, not a span: it holds a heading and a paragraph (flow content). */}
        <div className="pass-task-tile__text">
          <Heading level={headingLevel} data-size={featured ? "sm" : "xs"}>
            {title}
          </Heading>
          {description ? (
            <Paragraph data-size={featured ? "md" : "sm"}>{description}</Paragraph>
          ) : null}
        </div>
        {spot ? (
          <span className="pass-task-tile__spot" aria-hidden>
            {illustration}
          </span>
        ) : null}
      </a>
    </Card>
  );
}
