import { Avatar, Button, Card, Heading, Link, Paragraph, Tag } from "@digdir/designsystemet-react";
import { ExternalLinkIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";
import { HandoffNotice } from "../patterns/handoff-notice";

// «Velg en utsteder» (KONSEPT §5 «Utstederkort: nøytrale kort med Godkjent AutoPASS-utsteder»):
// a responsive grid of calm, neutral cards. One pill button per card, the handoff notice under it.
// No company colour: responsibility has not passed to anyone yet (P8). Styles: layout.css.

export const ISSUER_AUDIENCES = ["privatperson", "bedrift", "utenlandsk", "tunge"] as const;
export type IssuerAudience = (typeof ISSUER_AUDIENCES)[number];

/** For Sanity's actor.customerTypes (strings): keeps the values a card can show. */
export function isIssuerAudience(value: unknown): value is IssuerAudience {
  return typeof value === "string" && (ISSUER_AUDIENCES as readonly string[]).includes(value);
}

export type Issuer = {
  id: string;
  name: string;
  /** The issuer's own page. Without it the card shows no button. */
  href?: string | null;
  /** Host for the handoff notice, e.g. «flytpass.no». */
  destination?: string;
  /** One line from the content: who it is for or a reservation. Leave it out if unknown. */
  description?: ReactNode;
  /** Language of `description` when it differs from the page (nb fallback). */
  descriptionLang?: string;
  /** Only audiences the content states. Unknown stays out. */
  audiences?: IssuerAudience[];
  /**
   * The issuer's real logo, decorative (the name is next to it). Without one a monogram tile is
   * shown: plain initials on a neutral tile, never a look-alike of the company's logo.
   */
  logo?: ReactNode;
  /** Overrides the grid's eyebrow for this card (e.g. a toll company in a mixed list). */
  eyebrow?: ReactNode;
};

export type IssuerGridLabels = {
  /**
   * Thin capitals above the name. Empty by default: «Godkjent AutoPASS-utsteder» belongs in the
   * section heading once, not on every card (it was noise when repeated seven times).
   */
  eyebrow: string;
  /** Accessible name of the tag list. */
  audiences: string;
  audience: Record<IssuerAudience, string>;
  go: (name: string) => string;
  leaving: (destination: string) => string;
};

const nb: IssuerGridLabels = {
  eyebrow: "",
  audiences: "Passer for",
  audience: {
    privatperson: "Privat",
    bedrift: "Bedrift",
    utenlandsk: "Utenlandsk",
    tunge: "Tunge kjøretøy",
  },
  go: (name) => `Gå til ${name}`,
  leaving: (destination) => `Du forlater autopass.no og går til ${destination}.`,
};

export type IssuerGridProps = {
  issuers: Issuer[];
  headingLevel?: 2 | 3 | 4;
  /**
   * `full`: card with tags, pill button and handoff notice (3 / 2 / 1 columns).
   * `compact`: the name is the link, for lists inside running text (2 / 1 columns).
   */
  variant?: "full" | "compact";
  labels?: Partial<Omit<IssuerGridLabels, "audience">> & {
    audience?: Partial<IssuerGridLabels["audience"]>;
  };
  className?: string;
};

export function IssuerGrid({
  issuers,
  headingLevel = 3,
  variant = "full",
  labels,
  className,
}: IssuerGridProps) {
  const t: IssuerGridLabels = {
    ...nb,
    ...labels,
    audience: { ...nb.audience, ...labels?.audience },
  };
  if (!issuers.length) return null;
  return (
    <ul
      className={["pass-issuer-grid", className].filter(Boolean).join(" ")}
      data-variant={variant}
    >
      {issuers.map((issuer) => (
        <li key={issuer.id}>
          <IssuerCard issuer={issuer} headingLevel={headingLevel} variant={variant} t={t} />
        </li>
      ))}
    </ul>
  );
}

function IssuerCard({
  issuer,
  headingLevel,
  variant,
  t,
}: {
  issuer: Issuer;
  headingLevel: 2 | 3 | 4;
  variant: "full" | "compact";
  t: IssuerGridLabels;
}) {
  const noticeId = useId();
  const { name, href, audiences, description } = issuer;
  const destination = issuer.destination ?? (href ? hostOf(href) : "");
  const eyebrow = issuer.eyebrow ?? (t.eyebrow || null);
  const compact = variant === "compact";

  return (
    <Card variant="default" data-color="neutral" className="pass-issuer">
      <div className="pass-issuer__head">
        <div className="pass-issuer__logo">
          {issuer.logo ?? (
            <Avatar
              variant="square"
              initials={monogram(name)}
              aria-hidden
              className="pass-issuer__monogram"
            />
          )}
        </div>
        <div className="pass-issuer__title">
          {eyebrow ? <p className="pass-issuer__eyebrow">{eyebrow}</p> : null}
          <Heading level={headingLevel} data-size={compact ? "2xs" : "xs"}>
            {compact && href ? (
              <Link href={href}>
                {name}
                <span className="ds-sr-only"> ({t.leaving(destination)})</span>
              </Link>
            ) : (
              name
            )}
          </Heading>
        </div>
      </div>

      {description ? (
        <Paragraph
          data-size="sm"
          className="pass-issuer__description"
          lang={issuer.descriptionLang}
        >
          {description}
        </Paragraph>
      ) : null}

      {!compact && audiences?.length ? (
        <ul className="pass-issuer__tags" aria-label={t.audiences}>
          {audiences.map((a) => (
            <li key={a}>
              <Tag data-size="sm" data-color="neutral">
                {t.audience[a]}
              </Tag>
            </li>
          ))}
        </ul>
      ) : null}

      {!compact && href ? (
        <div className="pass-issuer__action">
          <Button asChild data-size="md" data-color="accent">
            <a href={href} aria-describedby={noticeId}>
              {t.go(name)}
              <ExternalLinkIcon aria-hidden />
            </a>
          </Button>
          <div id={noticeId}>
            <HandoffNotice destination={destination} icon={false}>
              {t.leaving(destination)}
            </HandoffNotice>
          </div>
        </div>
      ) : null}
    </Card>
  );
}

/**
 * Initials for the monogram tile: the capitals in a compound name («SkyttelPASS» → «SP»), else the
 * first letters of the first two words («Ayvens Norge AS» → «AN»), else the first letter.
 */
export function monogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0] ?? "";
  const capitals = first.match(/\p{Lu}/gu) ?? [];
  if (capitals.length >= 2 && first.length > 3) return `${capitals[0]}${capitals[1]}`;
  const second = words[1];
  if (second && /^\p{Lu}/u.test(second) && !/^(AS|ASA)$/.test(second)) {
    return `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();
  }
  return first.charAt(0).toUpperCase();
}

function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}
