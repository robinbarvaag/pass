import { Card, Heading } from "@digdir/designsystemet-react";
import { ArrowRightIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";
import { PrikkenIcon } from "../patterns/prikken-icon";

export type AudienceDoor = {
  id: string;
  href: string;
  label: string;
  /** Phrasing content only. Mark text in another language with lang (WCAG 3.1.2). */
  description?: ReactNode;
  icon?: ReactNode;
};

// The client's own audience model: privatperson, bedrift, utenlandsk bilist, fritak.
export const DEFAULT_AUDIENCE_DOORS: AudienceDoor[] = [
  {
    id: "privatperson",
    href: "/privatperson",
    label: "Privatperson",
    description: "Med eller uten avtale",
    icon: <PrikkenIcon name="car" />,
  },
  {
    id: "bedrift",
    href: "/bedrift",
    label: "Bedrift",
    description: "Firmabiler og tunge kjøretøy",
    icon: <PrikkenIcon name="truck" />,
  },
  {
    id: "utenlandsk",
    href: "/utenlandsk-bilist",
    label: "Utenlandsk bilist",
    description: (
      <>
        <span lang="en">Driving in Norway</span> · <span lang="pl">Jazda po Norwegii</span>
      </>
    ),
    icon: <PrikkenIcon name="globe" />,
  },
  {
    id: "fritak",
    href: "/fritak",
    label: "Fritak",
    description: "Forflytningshemmede og andre",
    icon: <PrikkenIcon name="wheelchair" />,
  },
];

export type AudienceDoorsProps = {
  heading?: string;
  headingLevel?: 2 | 3;
  doors?: AudienceDoor[];
};

export function AudienceDoors({
  heading = "Gjelder det deg?",
  headingLevel = 2,
  doors = DEFAULT_AUDIENCE_DOORS,
}: AudienceDoorsProps) {
  const headingId = useId();

  return (
    <section className="pass-doors" aria-labelledby={headingId}>
      <Heading level={headingLevel} data-size="sm" id={headingId}>
        {heading}
      </Heading>
      <ul className="pass-doors__list">
        {doors.map((door) => (
          <li key={door.id}>
            <Card asChild variant="default" className="pass-door">
              <a href={door.href}>
                {door.icon ? (
                  <span className="pass-door__icon" aria-hidden>
                    {door.icon}
                  </span>
                ) : null}
                <span className="pass-door__text">
                  <span className="pass-door__label">{door.label}</span>
                  {door.description ? (
                    <span className="pass-door__hint">{door.description}</span>
                  ) : null}
                </span>
                <ArrowRightIcon aria-hidden className="pass-door__arrow" />
              </a>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
