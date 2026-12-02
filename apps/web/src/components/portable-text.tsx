import type { PAGE_QUERY_RESULT } from "@autopass/cms/types";
import { Alert, Heading, Link, Paragraph } from "@autopass/ui";
import NextLink from "next/link";
import { PortableText, type PortableTextComponents, stegaClean } from "next-sanity";
import type { ReactNode } from "react";
import { fallbackLang, t } from "@/lib/i18n";
import { anchorSlug, hrefFor, withAnchor } from "@/lib/links";

type Body = NonNullable<NonNullable<PAGE_QUERY_RESULT>["body"]>;
type ActorListBlock = Extract<Body[number], { _type: "actorList" }>;

const TONE_COLOR = {
  info: "info",
  warning: "warning",
  danger: "danger",
  success: "success",
} as const;

function textOf(children: ReactNode): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(textOf).join("");
  return "";
}

function components(locale: string): PortableTextComponents {
  const s = t(locale);
  return {
    block: {
      normal: ({ children }) => <Paragraph>{children}</Paragraph>,
      h2: ({ children }) => (
        <Heading level={2} data-size="md" id={anchorSlug(stegaClean(textOf(children)))}>
          {children}
        </Heading>
      ),
      h3: ({ children }) => (
        <Heading level={3} data-size="sm">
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
            <span className="ds-sr-only" lang={fallbackLang(locale)}>
              {" "}
              ({s.leaving(name)})
            </span>
          </Link>
        );
      },
    },
    types: {
      callout: ({ value }) => (
        <Alert
          data-color={TONE_COLOR[stegaClean(value?.tone) as keyof typeof TONE_COLOR] ?? "info"}
        >
          {value?.title ? (
            <Heading level={2} data-size="xs">
              {value.title}
            </Heading>
          ) : null}
          <PortableText value={value?.body ?? []} components={components(locale)} />
        </Alert>
      ),
      actorList: ({ value }: { value: ActorListBlock }) => (
        <ul>
          {(value.items ?? []).map((actor) => (
            <li key={actor._id}>
              {actor.url ? <Link href={actor.url}>{actor.name}</Link> : actor.name}
              {actor.note ? ` – ${actor.note}` : null}
            </li>
          ))}
        </ul>
      ),
    },
  };
}

export function RichText({ value, locale }: { value: unknown; locale: string }) {
  if (!Array.isArray(value)) return null;
  return (
    <div className="site-prose">
      <PortableText value={value} components={components(locale)} />
    </div>
  );
}
