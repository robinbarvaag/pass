import { Card, Heading, Paragraph } from "@digdir/designsystemet-react";
import type { ReactNode } from "react";
import { CornerArcs } from "../frame/corner-arcs";

export type Task = {
  id: string;
  href: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  /** Language of title and description when it differs from the page (a nb fallback). */
  lang?: string;
};

export type TaskGridProps = {
  tasks: Task[];
  headingLevel?: 2 | 3;
  "aria-labelledby"?: string;
};

export function TaskGrid({ tasks, headingLevel = 3, ...rest }: TaskGridProps) {
  return (
    <ul className="pass-task-grid" {...rest}>
      {tasks.map((task) => (
        <li key={task.id}>
          <TaskTile {...task} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}

// Egenart (HjemDesktop2): Prikken icon in a white square, title in the user's words, and the
// signal arcs rolling out of the corner on hover and focus. The whole tile is one link.
export function TaskTile({
  href,
  title,
  description,
  icon,
  lang,
  headingLevel = 3,
}: Omit<Task, "id"> & { headingLevel?: 2 | 3 }) {
  return (
    <Card asChild variant="default" className="pass-task-tile">
      <a href={href} lang={lang} hrefLang={lang}>
        <CornerArcs className="pass-task-tile__arcs" />
        {icon ? (
          <span className="pass-task-tile__icon" aria-hidden>
            {icon}
          </span>
        ) : null}
        {/* A div, not a span: it holds a heading and a paragraph (flow content). */}
        <div className="pass-task-tile__text">
          <Heading level={headingLevel} data-size="xs">
            {title}
          </Heading>
          {description ? <Paragraph data-size="sm">{description}</Paragraph> : null}
        </div>
      </a>
    </Card>
  );
}
