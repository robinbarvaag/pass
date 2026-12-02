import {
  Button,
  Card,
  CardBlock,
  Heading,
  Link,
  ListItem,
  ListUnordered,
  Paragraph,
} from "@digdir/designsystemet-react";
import type { Color } from "@digdir/designsystemet-react/colors";
import { ExternalLinkIcon, PhoneIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";
import { HandoffNotice } from "./handoff-notice";

export type ActorCardLabels = {
  eyebrow: string;
  why: string;
  prepare: string;
  wrongCompany: string;
};

const nb: ActorCardLabels = {
  eyebrow: "Dette selskapet kan hjelpe deg",
  why: "Hvorfor",
  prepare: "Dette trenger du",
  wrongCompany: "Feil selskap?",
};

export type ActorCardProps = {
  name: string;
  /**
   * The card's heading. Defaults to the name. On «Ditt kort» it is the page's h1, «Ferde kan
   * hjelpe deg» (Kort.dc.html), so the answer and the company sit in one place.
   */
  title?: string;
  color: Color;
  logo?: ReactNode;
  reason: ReactNode;
  prepare?: string[];
  /** `notice` replaces «Du forlater autopass.no og går til <destination>.» (other languages). */
  action: { href: string; label: string; destination: string; notice?: string };
  contact?: { phone?: string; hours?: string };
  wrongCompanyHref?: string;
  headingLevel?: 1 | 2 | 3;
  labels?: Partial<ActorCardLabels>;
  /** The AutoPASS mark in the top-right corner: the sender acts within the AutoPASS scheme. */
  endorsement?: ReactNode;
  /** «Sist kontrollert 1. desember 2026 av Ferde» */
  reviewed?: string;
};

// Colour marks the sender, never alone: logo and name always carry the identity (WCAG 1.4.1).
export function ActorCard({
  name,
  title,
  color,
  logo,
  reason,
  prepare,
  action,
  contact,
  wrongCompanyHref,
  headingLevel = 2,
  labels,
  endorsement,
  reviewed,
}: ActorCardProps) {
  const t = { ...nb, ...labels };
  const headingId = useId();
  const labelLevel = (headingLevel + 1) as 2 | 3 | 4;

  return (
    <Card data-color={color} className="pass-actor-card" asChild>
      <section aria-labelledby={headingId}>
        <CardBlock className="pass-actor-card__band">
          <div className="pass-actor-card__band-main">
            {logo ? <div className="pass-actor-card__logo">{logo}</div> : null}
            <Paragraph data-size="sm" className="pass-actor-card__eyebrow">
              {t.eyebrow}
            </Paragraph>
          </div>
          {endorsement ? <div className="pass-actor-card__endorsement">{endorsement}</div> : null}
        </CardBlock>

        {/* Profil «Signal»: the company colour marks the band and the edge only (KONSEPT §4).
            The body stays navy, so the next step looks the same for every company. */}
        <CardBlock className="pass-actor-card__body" data-color="accent">
          <Heading
            level={headingLevel}
            data-size={headingLevel === 1 ? "lg" : "md"}
            id={headingId}
            className="pass-actor-card__title"
          >
            {title ?? name}
          </Heading>

          <div className="pass-actor-card__why">
            <Heading level={labelLevel} data-size="2xs" className="pass-actor-card__label">
              {t.why}
            </Heading>
            <Paragraph>{reason}</Paragraph>
          </div>

          {prepare?.length ? (
            <div className="pass-actor-card__prepare">
              <Heading level={labelLevel} data-size="2xs" className="pass-actor-card__label">
                {t.prepare}
              </Heading>
              <ListUnordered>
                {prepare.map((item) => (
                  <ListItem key={item}>{item}</ListItem>
                ))}
              </ListUnordered>
            </div>
          ) : null}

          <div className="pass-actor-card__action">
            <Button asChild>
              <a href={action.href}>
                {action.label}
                <ExternalLinkIcon aria-hidden />
              </a>
            </Button>
            {/* The button already shows the way out; the notice under it says where to. */}
            <HandoffNotice destination={action.destination} icon={false}>
              {action.notice}
            </HandoffNotice>
          </div>

          {contact?.phone || wrongCompanyHref ? (
            <div className="pass-actor-card__footer">
              {contact?.phone ? (
                <Paragraph data-size="sm">
                  <PhoneIcon aria-hidden />{" "}
                  <Link
                    href={`tel:${contact.phone.replace(/\s/g, "")}`}
                    className="pass-actor-card__phone"
                  >
                    {contact.phone}
                  </Link>
                  {contact.hours ? <> · {contact.hours}</> : null}
                </Paragraph>
              ) : null}
              {wrongCompanyHref ? (
                <Paragraph data-size="sm">
                  <Link href={wrongCompanyHref}>{t.wrongCompany}</Link>
                </Paragraph>
              ) : null}
            </div>
          ) : null}
          {reviewed ? (
            <Paragraph data-size="xs" className="pass-actor-card__reviewed">
              {reviewed}
            </Paragraph>
          ) : null}
        </CardBlock>
      </section>
    </Card>
  );
}
