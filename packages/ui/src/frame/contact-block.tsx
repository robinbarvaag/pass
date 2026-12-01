import { Card, Heading, Link, Paragraph } from "@digdir/designsystemet-react";
import type { Color } from "@digdir/designsystemet-react/colors";
import { ArrowRightIcon, EnvelopeClosedIcon, PhoneIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";

export type ContactBlockLabels = {
  phone: string;
  email: string;
};

const nb: ContactBlockLabels = { phone: "Telefon", email: "E-post" };

export type ContactBlockProps = {
  name: string;
  /** What this company or role can help with, in the user's words. */
  description?: ReactNode;
  phone?: string;
  hours?: string;
  email?: string;
  link?: { href: string; label: string };
  /** Sender colour as a stripe. Only for a company that takes over responsibility (P8). */
  color?: Color;
  logo?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  labels?: Partial<ContactBlockLabels>;
};

export function ContactBlock({
  name,
  description,
  phone,
  hours,
  email,
  link,
  color,
  logo,
  headingLevel = 3,
  labels,
}: ContactBlockProps) {
  const t = { ...nb, ...labels };
  const headingId = useId();

  return (
    <Card
      asChild
      variant="default"
      className="pass-contact"
      {...(color ? { "data-color": color } : {})}
    >
      <section aria-labelledby={headingId}>
        <div className="pass-contact__head">
          {logo ? <div className="pass-contact__logo">{logo}</div> : null}
          <Heading level={headingLevel} data-size="xs" id={headingId}>
            {name}
          </Heading>
          {description ? <Paragraph data-size="sm">{description}</Paragraph> : null}
        </div>
        {phone || email ? (
          <dl className="pass-contact__list">
            {phone ? (
              <div>
                <dt>
                  <PhoneIcon aria-hidden />
                  {t.phone}
                </dt>
                <dd>
                  <Link href={`tel:${phone.replace(/\s/g, "")}`} className="pass-contact__number">
                    {phone}
                  </Link>
                  {hours ? <span className="pass-contact__hours">{hours}</span> : null}
                </dd>
              </div>
            ) : null}
            {email ? (
              <div>
                <dt>
                  <EnvelopeClosedIcon aria-hidden />
                  {t.email}
                </dt>
                <dd>
                  <Link href={`mailto:${email}`}>{email}</Link>
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}
        {link ? (
          <Paragraph>
            <Link href={link.href}>
              {link.label}
              <ArrowRightIcon aria-hidden />
            </Link>
          </Paragraph>
        ) : null}
      </section>
    </Card>
  );
}
