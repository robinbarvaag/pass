import { Alert, Heading, Link, Paragraph } from "@digdir/designsystemet-react";
import type { ReactNode } from "react";

export type NoticeTone = "info" | "warning" | "danger";

export type NoticeBannerLabels = Record<NoticeTone, string>;

// Spoken before the notice so the tone is never carried by colour and icon alone (WCAG 1.4.1).
const nb: NoticeBannerLabels = {
  info: "Informasjon:",
  warning: "Advarsel:",
  danger: "Viktig:",
};

export type NoticeBannerProps = {
  tone?: NoticeTone;
  heading?: string;
  headingLevel?: 2 | 3;
  children: ReactNode;
  link?: { href: string; label: string };
  labels?: Partial<NoticeBannerLabels>;
};

// Site notice (Sanity `notice`). Wraps DS Alert. No live region: it is part of the page when it
// loads, not a change the user caused.
export function NoticeBanner({
  tone = "info",
  heading,
  headingLevel = 2,
  children,
  link,
  labels,
}: NoticeBannerProps) {
  const t = { ...nb, ...labels };
  const toneLabel = <span className="ds-sr-only">{t[tone]} </span>;

  return (
    <Alert data-color={tone} className="pass-notice">
      {heading ? (
        <Heading level={headingLevel} data-size="xs">
          {toneLabel}
          {heading}
        </Heading>
      ) : null}
      {typeof children === "string" ? (
        <Paragraph>
          {heading ? null : toneLabel}
          {children}
        </Paragraph>
      ) : (
        // Rich text (Portable Text) brings its own paragraphs, which cannot nest in a <p>.
        <div className="pass-notice__body">
          {heading ? null : toneLabel}
          {children}
        </div>
      )}
      {link ? (
        <Paragraph>
          <Link href={link.href}>{link.label}</Link>
        </Paragraph>
      ) : null}
    </Alert>
  );
}
