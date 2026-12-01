import { Card, Heading, Paragraph } from "@digdir/designsystemet-react";
import type { ReactNode } from "react";

export type Task = {
  id: string;
  href: string;
  title: string;
  description?: string;
  icon?: ReactNode;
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

export function TaskTile({
  href,
  title,
  description,
  icon,
  headingLevel = 3,
}: Omit<Task, "id"> & { headingLevel?: 2 | 3 }) {
  return (
    <Card asChild variant="default" className="pass-task-tile">
      <a href={href}>
        {icon ? (
          <span className="pass-task-tile__icon" aria-hidden>
            {icon}
          </span>
        ) : null}
        <Heading level={headingLevel} data-size="xs">
          {title}
        </Heading>
        {description ? <Paragraph data-size="sm">{description}</Paragraph> : null}
      </a>
    </Card>
  );
}
