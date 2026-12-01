import {
  Card,
  CardBlock,
  HandoffNotice,
  Heading,
  Link,
  Paragraph,
  PostcodeField,
  type QuestionOption,
  QuestionStep,
} from "@autopass/ui";
import NextLink from "next/link";
import { type ReactNode, useId } from "react";
import type { FlowContent } from "./routing-data";
import type { FlowStrings } from "./strings";

// Step bodies. StepFrame (h1, signal, back link, privacy) wraps each of them in flow.tsx.

export type FormTarget = { action: string; carry: Record<string, string> };

export function PostcodeStep({
  s,
  target,
  error,
  defaultValue,
}: {
  s: FlowStrings;
  target: FormTarget;
  error?: string | undefined;
  defaultValue?: string | undefined;
}) {
  return (
    <PostcodeField
      action={target.action}
      carry={target.carry}
      name="postnummer"
      label={s.postcodeLabel}
      description={s.postcodeDescription}
      submitLabel={s.postcodeSubmit}
      {...(error ? { error } : {})}
      {...(defaultValue ? { defaultValue } : {})}
    />
  );
}

/** A radio question. The h1 above already asks it, so the legend is only read by screen readers. */
export function RadioStep({
  s,
  target,
  name,
  question,
  hint,
  options,
  error,
}: {
  s: FlowStrings;
  target: FormTarget;
  name: string;
  question: string;
  hint?: string | undefined;
  options: QuestionOption[];
  error?: string | undefined;
}) {
  return (
    <div className="site-flow__ask">
      <QuestionStep
        name={name}
        question={question}
        options={options}
        action={target.action}
        carry={target.carry}
        labels={{ next: s.next, back: s.back }}
        {...(hint ? { hint } : {})}
        {...(error ? { error } : {})}
      />
    </div>
  );
}

export type IssuerChoice = {
  id: string;
  name: string;
  note?: string | null;
  href?: string | null;
};

/** {kind:"choose"}: the user picks among issuers; each goes straight to the issuer's site. */
export function ChooseList({ s, items }: { s: FlowStrings; items: IssuerChoice[] }) {
  return (
    <ul className="site-flow__choices">
      {items.map((item) => {
        const href = item.href ?? null;
        return (
          <li key={item.id}>
            <Card data-color="neutral">
              <CardBlock className="site-flow__choice">
                <Heading level={2} data-size="xs">
                  {item.name}
                </Heading>
                {item.note ? <Paragraph data-size="sm">{item.note}</Paragraph> : null}
                {href ? (
                  <>
                    <Paragraph data-size="sm">
                      <Link href={href}>{s.choose.go(item.name)}</Link>
                    </Paragraph>
                    <HandoffNotice destination={hostOf(href)} />
                  </>
                ) : null}
              </CardBlock>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

export type CompanyLink = { id: string; name: string; url?: string | null };

/** The five toll companies, for dead ends: there is always someone to ask. */
export function CompanyList({ heading, companies }: { heading: string; companies: CompanyLink[] }) {
  const id = useId();
  if (!companies.length) return null;
  return (
    <section aria-labelledby={id} className="site-flow__companies">
      <Heading level={2} data-size="sm" id={id}>
        {heading}
      </Heading>
      <ul>
        {companies.map((c) => (
          <li key={c.id}>{c.url ? <Link href={c.url}>{c.name}</Link> : c.name}</li>
        ))}
      </ul>
    </section>
  );
}

export function InternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link asChild>
      <NextLink href={href} prefetch={false}>
        {children}
      </NextLink>
    </Link>
  );
}

export function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function bpsCompanies(content: FlowContent | null): CompanyLink[] {
  return (content?.actors ?? [])
    .filter((a) => a.kind === "bps")
    .map((a) => ({ id: a.actorId, name: a.name ?? a.actorId, url: a.url }));
}
