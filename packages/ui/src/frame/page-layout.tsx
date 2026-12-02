import { Heading, Link, Paragraph } from "@digdir/designsystemet-react";
import { type ReactNode, useId } from "react";
import { RoadLine } from "../signal/road-line";
import { Surface } from "../signal/surface";

// Page templates for everything that is not a wizard step (KONSEPT §2 «Referanse», «Steg for
// steg»): one container with the same edges as the header, and a 12-column grid inside it with
// a reading column (8) and an aside (4). On phones the aside follows the content.
// Styles: layout.css.

const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");

export type PageLayoutProps = {
  /** Usually PageHeader. Spans the whole grid, so the h1 starts on the logo's left edge. */
  header?: ReactNode;
  /** The reading column. */
  children?: ReactNode;
  /**
   * «Kontakt», «Sist kontrollert», «På denne siden», related tasks, PrivacyNote. Not a landmark:
   * the page already sits in <main>, and every section in it names itself with a heading.
   */
  aside?: ReactNode;
  /**
   * «På denne siden» (PageToc). At the top of the aside on wide screens; before the content on
   * phones, where an aside after a long text would be found too late to help.
   */
  toc?: ReactNode;
  /** `wide` lets the main column span all 12 columns when there is no aside (card grids). */
  width?: "reading" | "wide";
  lang?: string | undefined;
  className?: string;
};

export function PageLayout({
  header,
  children,
  aside,
  toc,
  width = "reading",
  lang,
  className,
}: PageLayoutProps) {
  const side = Boolean(aside || toc);
  return (
    <div className={cx("pass-container", "pass-page", className)} lang={lang}>
      {header}
      {children || side ? (
        <div
          className="pass-page__grid"
          data-aside={side ? "" : undefined}
          data-width={side ? undefined : width}
        >
          {toc ? <div className="pass-page__toc">{toc}</div> : null}
          <div className="pass-page__main">{children}</div>
          {aside ? <div className="pass-page__aside">{aside}</div> : null}
        </div>
      ) : null}
    </div>
  );
}

export type PageHeaderProps = {
  title: ReactNode;
  /** The section or group, in thin spaced capitals like «PASS» in the logo. */
  eyebrow?: ReactNode;
  lead?: ReactNode;
  /** Offset-strek illustration on the right from 64rem. Decoration: hidden from screen readers. */
  illustration?: ReactNode;
  /** A line under the lead, e.g. LastReviewed. */
  meta?: ReactNode;
  /** «Rett vei-linjen» under the header, ending in the dot. Decoration. */
  road?: boolean;
  headingId?: string;
  /** Actions or a short explainer under the lead. */
  children?: ReactNode;
  lang?: string | undefined;
};

export function PageHeader({
  title,
  eyebrow,
  lead,
  illustration,
  meta,
  road = true,
  headingId,
  children,
  lang,
}: PageHeaderProps) {
  return (
    <header
      className="pass-page-header"
      data-illustration={illustration ? "" : undefined}
      lang={lang}
    >
      <div className="pass-page-header__text">
        {eyebrow ? <p className="pass-page-header__eyebrow">{eyebrow}</p> : null}
        <Heading level={1} data-size="xl" id={headingId} className="pass-page-header__title">
          {title}
        </Heading>
        {lead ? (
          <Paragraph data-size="lg" className="pass-page-header__lead">
            {lead}
          </Paragraph>
        ) : null}
        {meta ? <div className="pass-page-header__meta">{meta}</div> : null}
        {children ? <div className="pass-page-header__slot">{children}</div> : null}
      </div>
      {illustration ? (
        <div className="pass-page-header__visual" aria-hidden="true">
          {illustration}
        </div>
      ) : null}
      {road ? (
        <RoadLine orientation="horizontal" band={false} className="pass-page-header__road" />
      ) : null}
    </header>
  );
}

export type PageTocItem = { id: string; label: ReactNode };

export type PageTocProps = {
  items: PageTocItem[];
  /** E.g. «På denne siden». */
  label?: string;
  headingLevel?: 2 | 3;
};

/** «På denne siden»: the page's h2s as stops on a short road. Sticky in the aside on desktop. */
export function PageToc({ items, label = "På denne siden", headingLevel = 2 }: PageTocProps) {
  const id = useId();
  if (!items.length) return null;
  return (
    <nav className="pass-toc" aria-labelledby={id}>
      <Heading level={headingLevel} data-size="2xs" id={id} className="pass-aside-section__title">
        {label}
      </Heading>
      <ol className="pass-toc__list">
        {items.map((item) => (
          <li key={item.id} className="pass-toc__item">
            <Link href={`#${item.id}`}>{item.label}</Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export type PageAsideSectionProps = {
  title: ReactNode;
  headingLevel?: 2 | 3;
  children: ReactNode;
  lang?: string | undefined;
};

/** One titled block in the aside («Hvem kan hjelpe?», «Les også»). */
export function PageAsideSection({
  title,
  headingLevel = 2,
  children,
  lang,
}: PageAsideSectionProps) {
  const id = useId();
  return (
    <section className="pass-aside-section" aria-labelledby={id} lang={lang}>
      <Heading level={headingLevel} data-size="2xs" id={id} className="pass-aside-section__title">
        {title}
      </Heading>
      {children}
    </section>
  );
}

export type ProseProps = {
  children: ReactNode;
  lang?: string | undefined;
  className?: string;
};

export type CalloutProps = {
  title?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  children: ReactNode;
  lang?: string | undefined;
};

/**
 * A fact to notice in running text: a rounded signal-is Surface (Flater). For warnings and
 * errors use the Designsystemet Alert; its colour and icon carry the severity.
 */
export function Callout({ title, headingLevel = 3, children, lang }: CalloutProps) {
  const id = useId();
  return (
    <Surface
      as={title ? "section" : "div"}
      tone="signal-is"
      shape="rounded"
      padding="sm"
      contained={false}
      className="pass-callout"
      {...(title ? { labelledBy: id } : {})}
    >
      <div className="pass-callout__body" lang={lang}>
        {title ? (
          <Heading level={headingLevel} data-size="xs" id={id}>
            {title}
          </Heading>
        ) : null}
        {children}
      </div>
    </Surface>
  );
}

/** Running text: DS sizes, ~70 characters per line, air between sections. */
export function Prose({ children, lang, className }: ProseProps) {
  return (
    <div className={cx("pass-prose", className)} lang={lang}>
      {children}
    </div>
  );
}
