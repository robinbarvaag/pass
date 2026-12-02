import type { PAGE_QUERY_RESULT } from "@autopass/cms/types";
import {
  Alert,
  Callout,
  Heading,
  type Issuer,
  IssuerGrid,
  Link,
  Paragraph,
  Prose,
} from "@autopass/ui";
import NextLink from "next/link";
import { PortableText, type PortableTextComponents, stegaClean } from "next-sanity";
import { fallbackLang, t } from "@/lib/i18n";
import { anchorSlug, hrefFor, withAnchor } from "@/lib/links";

type Body = NonNullable<NonNullable<PAGE_QUERY_RESULT>["body"]>;
type ActorListBlock = Extract<Body[number], { _type: "actorList" }>;
type ActorItem = NonNullable<ActorListBlock["items"]>[number];

/** Warnings and errors keep the Designsystemet Alert (colour + icon carry the severity). */
const ALERT_COLOR = { warning: "warning", danger: "danger" } as const;

type SpanLike = { _type?: string; text?: unknown };
type BlockLike = { _type?: string; _key?: string; style?: unknown; children?: unknown };

/** Plain text of a block, without stega markers. The same text gives the anchor id. */
function blockText(block: BlockLike | undefined): string {
  if (!block || !Array.isArray(block.children)) return "";
  return stegaClean(
    (block.children as SpanLike[])
      .map((c) => (c._type === "span" && typeof c.text === "string" ? c.text : ""))
      .join(""),
  );
}

export type BodyHeading = { id: string; label: string };

/** The h2s in a body, for «På denne siden». Ids match the ones RichText puts on the headings. */
export function headingsOf(value: unknown): BodyHeading[] {
  if (!Array.isArray(value)) return [];
  return (value as BlockLike[]).flatMap((block) => {
    if (block._type !== "block" || stegaClean(block.style) !== "h2") return [];
    const label = blockText(block);
    const id = anchorSlug(label);
    return id ? [{ id, label }] : [];
  });
}

function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

// Card labels for actor lists. es, de and pl fall back to nb and say so with lang (WCAG 3.1.2).
const ACTOR_LIST = {
  nb: {
    bps: "Bompengeselskap",
    issuer: "Godkjent AutoPASS-utsteder",
    leaving: (destination: string) => `Du forlater autopass.no og går til ${destination}.`,
  },
  en: {
    bps: "Toll road company",
    issuer: "Approved AutoPASS issuer",
    leaving: (destination: string) => `You are leaving autopass.no for ${destination}.`,
  },
};

function actorListStrings(locale: string) {
  return locale === "en" ? ACTOR_LIST.en : ACTOR_LIST.nb;
}

function actorIssuers(items: ActorItem[], locale: string): Issuer[] {
  const a = actorListStrings(locale);
  const lang = fallbackLang(locale);
  return items.map((actor) => {
    const href = stegaClean(actor.url);
    const logo = actor.logo?.url;
    const kind = stegaClean(actor.kind);
    const eyebrow = kind === "bps" ? a.bps : kind === "issuer" ? a.issuer : null;
    return {
      id: actor._id,
      name: actor.name ?? "",
      ...(href ? { href, destination: hostOf(href) } : {}),
      ...(actor.note ? { description: actor.note } : {}),
      ...(logo
        ? {
            // biome-ignore lint/performance/noImgElement: Sanity CDN resizes (?h=); size unknown
            logo: <img src={`${logo}?h=96`} alt="" />,
          }
        : {}),
      ...(eyebrow ? { eyebrow: lang ? <span lang={lang}>{eyebrow}</span> : eyebrow } : {}),
    };
  });
}

function components(locale: string): PortableTextComponents {
  const s = t(locale);
  const id = (value: unknown) => anchorSlug(blockText(value as BlockLike)) || undefined;
  const leavingLang = fallbackLang(locale);
  return {
    block: {
      normal: ({ children }) => <Paragraph>{children}</Paragraph>,
      h2: ({ children, value }) => (
        <Heading level={2} data-size="md" id={id(value)}>
          {children}
        </Heading>
      ),
      h3: ({ children, value }) => (
        <Heading level={3} data-size="sm" id={id(value)}>
          {children}
        </Heading>
      ),
    },
    list: {
      bullet: ({ children }) => <ul>{children}</ul>,
      number: ({ children }) => <ol>{children}</ol>,
    },
    hardBreak: () => <br />,
    marks: {
      link: ({ children, value }) => <Link href={value?.href ?? "#"}>{children}</Link>,
      internalLink: ({ children, value }) => (
        <Link asChild>
          <NextLink href={withAnchor(hrefFor(value?.target), value?.anchor)}>{children}</NextLink>
        </Link>
      ),
      handoffLink: ({ children, value }) => {
        const name = value?.actor?.name ?? "";
        const href = value?.href ?? value?.actor?.url ?? "#";
        return (
          <Link href={href}>
            {children}
            <span className="ds-sr-only" lang={leavingLang}>
              {" "}
              ({s.leaving(name)})
            </span>
          </Link>
        );
      },
    },
    types: {
      callout: ({ value }) => {
        const tone = stegaClean(value?.tone) as string | undefined;
        const body = <PortableText value={value?.body ?? []} components={components(locale)} />;
        if (tone === "warning" || tone === "danger") {
          return (
            <Alert data-color={ALERT_COLOR[tone]}>
              {value?.title ? (
                <Heading level={2} data-size="xs">
                  {value.title}
                </Heading>
              ) : null}
              {body}
            </Alert>
          );
        }
        // Info and success: a signal-is card (Flater), calm next to the running text.
        return (
          <Callout {...(value?.title ? { title: value.title } : {})} headingLevel={3}>
            {body}
          </Callout>
        );
      },
      actorList: ({ value }: { value: ActorListBlock }) => (
        <IssuerGrid
          variant="compact"
          headingLevel={3}
          issuers={actorIssuers(value.items ?? [], locale)}
          labels={{ eyebrow: "", leaving: actorListStrings(locale).leaving }}
        />
      ),
    },
  };
}

export function RichText({ value, locale }: { value: unknown; locale: string }) {
  if (!Array.isArray(value)) return null;
  return (
    <Prose>
      <PortableText value={value} components={components(locale)} />
    </Prose>
  );
}
