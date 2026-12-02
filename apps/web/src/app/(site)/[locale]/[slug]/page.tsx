import { BASE_LANGUAGE, isLocale, type Locale } from "@autopass/cms/languages";
import {
  cachedSanity,
  type DynamicFetchOptions,
  getDynamicFetchOptions,
  PUBLISHED,
} from "@autopass/cms/live";
import { NAVIGATION_QUERY, PAGE_QUERY, SLUGS_QUERY, TASK_QUERY } from "@autopass/cms/queries";
import {
  bpsCompanies,
  Callout,
  ContactBlock,
  Details,
  DetailsContent,
  DetailsSummary,
  Heading,
  Illustration,
  type IllustrationName,
  isPrikkenIconName,
  LastReviewed,
  Link,
  PageAsideSection,
  PageHeader,
  PageLayout,
  PageToc,
  Paragraph,
  PrikkenIcon,
  type PrikkenIconName,
  Prose,
  TaskGrid,
} from "@autopass/ui";
import type { Metadata } from "next";
import { draftMode } from "next/headers";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { PortableText, stegaClean } from "next-sanity";
import { Suspense } from "react";
import { Notices } from "@/components/notices";
import { headingsOf, RichText } from "@/components/portable-text";
import { TaskFlow } from "@/flows/flow";
import { flowMetadataTitle } from "@/flows/metadata";
import { isEngineTask } from "@/flows/state";
import { fallbackLang, formatDate, localePath, notFoundText, t } from "@/lib/i18n";
import { slugParams } from "@/lib/known-pages";
import { chromeLang, langMark, langOf } from "@/lib/lang";
import { resolveLink } from "@/lib/links";
import { NotFoundView } from "../not-found";

// Wizard steps read the query string, and each step must arrive as plain HTML so it works without
// JavaScript (P5). A <Suspense> around it would stream the step in hidden and swap it in with a
// script, so the wizard blocks instead. Reference pages never read searchParams and stay static.
export const instant = false;

type Params = { locale: string; slug: string };
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// Every published page and task slug in every language. proxy.ts checks a request against the
// same list (app/api/known-pages) and sends an unknown slug to the 404 route before rendering.
export async function generateStaticParams(): Promise<Params[]> {
  const { data } = await cachedSanity({ query: SLUGS_QUERY, params: {}, ...PUBLISHED });
  const all = slugParams(data);
  // cacheComponents needs at least one entry; an unknown slug renders not-found.
  return all.length ? all : [{ locale: BASE_LANGUAGE, slug: "ingen-innhold" }];
}

type Loaded = Awaited<ReturnType<typeof load>>;
type PageDoc = NonNullable<Loaded["page"]>;
type TaskDoc = NonNullable<Loaded["task"]>;

async function load(params: Params, opts: DynamicFetchOptions) {
  const query = { lang: params.locale, slug: params.slug };
  const [{ data: page }, { data: task }] = await Promise.all([
    cachedSanity({ query: PAGE_QUERY, params: query, ...opts }),
    cachedSanity({ query: TASK_QUERY, params: query, ...opts }),
  ]);
  return { page, task };
}

// «Feil: » before the title when a wizard step comes back with an input error (WCAG 3.3.1). Only
// wizard tasks await searchParams, so reference pages stay static.
export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/[locale]/[slug]">): Promise<Metadata> {
  const p = await params;
  const { page, task } = await load(p, PUBLISHED);
  if (!page && !task) return { title: notFoundText(p.locale).title };
  const title = await flowMetadataTitle({
    title: page?.title ?? task?.title,
    task: page ? null : task,
    locale: p.locale,
    searchParams,
  });
  const description = page?.lead ?? task?.intro;
  return { ...(title ? { title } : {}), ...(description ? { description } : {}) };
}

export default async function SlugPage({ params, searchParams }: PageProps<"/[locale]/[slug]">) {
  const [p, { isEnabled }] = await Promise.all([params, draftMode()]);
  if (isEnabled) {
    return (
      <Suspense fallback={null}>
        <DynamicContent params={p} searchParams={searchParams} />
      </Suspense>
    );
  }
  return <Content params={p} searchParams={searchParams} {...PUBLISHED} />;
}

async function DynamicContent({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  return (
    <Content params={params} searchParams={searchParams} {...(await getDynamicFetchOptions())} />
  );
}

async function Content({
  params,
  searchParams,
  ...opts
}: { params: Params; searchParams: SearchParams } & DynamicFetchOptions) {
  const { page, task } = await load(params, opts);
  if (page) return <ReferencePage page={page} locale={params.locale} {...opts} />;
  if (task) {
    const engineTask = stegaClean(task.engineTask);
    return (
      <>
        <Notices
          locale={params.locale}
          where={{ placement: "tasks", taskId: task._id }}
          {...opts}
        />
        {isEngineTask(engineTask) ? (
          <TaskFlow
            task={engineTask}
            taskTitle={stegaClean(task.title) ?? params.slug}
            slug={params.slug}
            locale={params.locale}
            searchParams={searchParams}
            {...opts}
          />
        ) : (
          <TaskPage task={task} locale={params.locale} slug={params.slug} {...opts} />
        )}
      </>
    );
  }
  // Unknown slug. proxy.ts normally sends these to /<locale>/404 with status 404 before rendering.
  // This is the fallback when it cannot (draft mode, or the slug list could not be read). The
  // prerendered shell has already been sent with 200, so a notFound() here cannot render server
  // HTML of its own (Next renders an empty error document and leaves the rest to JavaScript).
  // Inside a boundary the localised 404 text is the server HTML, Next adds noindex, and with
  // JavaScript the not-found boundary takes over (P5).
  return (
    <Suspense fallback={<NotFoundView locale={params.locale} />}>
      <NotFound />
    </Suspense>
  );
}

function NotFound(): never {
  notFound();
}

// --- shared ----------------------------------------------------------------------------------

type TemplateStrings = {
  onThisPage: string;
  related: string;
  referenceEyebrow: string;
  taskEyebrow: string;
  faq: string;
  website: (name: string) => string;
};

/** Interface strings for these templates, in every site language. */
const STRINGS: Record<Locale, TemplateStrings> = {
  nb: {
    onThisPage: "På denne siden",
    related: "Oppgaver",
    referenceEyebrow: "Om bompenger",
    taskEyebrow: "Bompenger i Norge",
    faq: "Spørsmål og svar",
    website: (name) => `Nettsiden til ${name}`,
  },
  en: {
    onThisPage: "On this page",
    related: "Tasks",
    referenceEyebrow: "About road tolls",
    taskEyebrow: "Road tolls in Norway",
    faq: "Questions and answers",
    website: (name) => `${name} website`,
  },
  es: {
    onThisPage: "En esta página",
    related: "Tareas",
    referenceEyebrow: "Sobre los peajes",
    taskEyebrow: "Peajes en Noruega",
    faq: "Preguntas y respuestas",
    website: (name) => `Sitio web de ${name}`,
  },
  de: {
    onThisPage: "Auf dieser Seite",
    related: "Aufgaben",
    referenceEyebrow: "Über die Maut",
    taskEyebrow: "Maut in Norwegen",
    faq: "Fragen und Antworten",
    website: (name) => `Website von ${name}`,
  },
  pl: {
    onThisPage: "Na tej stronie",
    related: "Zadania",
    referenceEyebrow: "O opłatach drogowych",
    taskEyebrow: "Opłaty drogowe w Norwegii",
    faq: "Pytania i odpowiedzi",
    website: (name) => `Strona internetowa firmy ${name}`,
  },
};

function strings(locale: string): TemplateStrings {
  return STRINGS[isLocale(locale) ? locale : BASE_LANGUAGE];
}

/** The Offset-strek motif for a task, by its Prikken icon. */
const ILLUSTRATION_BY_ICON: Partial<Record<PrikkenIconName, IllustrationName>> = {
  "map-pin": "postnummer",
  wheelchair: "fritak",
  receipt: "faktura",
  scale: "klage",
  chat: "kontakt",
  tag: "brikke",
  car: "ditt-kort",
  globe: "utland",
  truck: "tunge",
  coins: "bomstasjon",
  toll: "bomstasjon",
};

/** The motif for a menu group. «Fritak og rabatter» mixes topics, so its pages use their task. */
const ILLUSTRATION_BY_GROUP: Record<string, IllustrationName> = {
  "faktura-og-betaling": "faktura",
  "brikke-og-avtale": "brikke",
  klage: "klage",
  "utenlandsk-bilist": "utland",
  om: "bomstasjon",
  "om-nettstedet": "kontakt",
};

function illustrationFor(icon: unknown, groupId?: string | null): IllustrationName {
  const byGroup = groupId ? ILLUSTRATION_BY_GROUP[groupId] : undefined;
  if (byGroup) return byGroup;
  const clean = stegaClean(icon);
  return (isPrikkenIconName(clean) && ILLUSTRATION_BY_ICON[clean]) || "bomstasjon";
}

/** The menu group (primary first, then footer) that links to this path: the page's section. */
async function sectionOf(path: string, locale: string, opts: DynamicFetchOptions) {
  const { data: nav } = await cachedSanity({
    query: NAVIGATION_QUERY,
    params: { lang: locale },
    ...opts,
  });
  const groups = [...(nav?.primary ?? []), ...(nav?.footer ?? [])];
  const group = groups.find((g) => (g.links ?? []).some((l) => resolveLink(l)?.href === path));
  if (!group?.label) return null;
  const lang = langOf(group.labelLang);
  return {
    id: stegaClean(group.groupId) ?? null,
    label: group.label,
    lang: lang && lang !== locale ? lang : undefined,
  };
}

function dateLocale(locale: string) {
  return locale === "nb" ? "nb-NO" : locale === "en" ? "en-GB" : locale;
}

/** «Sist kontrollert» in the header. LastReviewed prints the date in the page language. */
function Reviewed({ date, locale }: { date: string | null | undefined; locale: string }) {
  const clean = stegaClean(date);
  if (!clean) return null;
  const s = t(locale);
  const lang = fallbackLang(locale);
  return (
    <div lang={lang}>
      <LastReviewed date={clean} locale={dateLocale(locale)} labels={{ prefix: s.lastChecked }} />
    </div>
  );
}

// --- reference page --------------------------------------------------------------------------

async function ReferencePage({
  page,
  locale,
  ...opts
}: { page: PageDoc; locale: string } & DynamicFetchOptions) {
  const s = t(locale);
  const section = await sectionOf(localePath(locale, stegaClean(page.slug) ?? ""), locale, opts);
  const l = strings(locale);
  const uiLang = fallbackLang(locale);
  // Målform only applies to nb pages (nynorsk source text). UI strings keep the page locale.
  const textLang = locale === "nb" ? stegaClean(page.textLang) : null;
  const contentLang = textLang && textLang !== locale ? textLang : undefined;
  const updated = formatDate(page.source?.lastUpdated, locale);
  const toc = headingsOf(page.body);
  const tasks = (page.tasks ?? []).flatMap((task) => {
    const slug = stegaClean(task.slug);
    const language = stegaClean(task.language);
    return slug && task.title
      ? [
          {
            id: task._id,
            title: task.title,
            icon: stegaClean(task.icon),
            href: localePath(typeof language === "string" ? language : locale, slug),
          },
        ]
      : [];
  });
  const contacts = page.contacts ?? [];
  const localLogos = bpsCompanies("/brand/bps");
  // Many contacts (a list of companies) get the reading column as a card grid; a few sit in the
  // aside next to the text.
  const contactsInMain = contacts.length > 3;
  const contactItems = contacts.map((c) => {
    const name = c.name ?? c.actor?.name ?? "";
    const url = stegaClean(c.url ?? c.actor?.url);
    const phone = stegaClean(c.phone ?? c.actor?.phone);
    const email = stegaClean(c.email ?? c.actor?.email);
    const color = stegaClean(c.actor?.colorKey);
    const isBps = stegaClean(c.actor?.kind) === "bps";
    const logoSrc = c.actor?.logo?.url
      ? `${c.actor.logo.url}?h=96`
      : isBps
        ? localLogos.find((x) => x.color === color)?.logoSrc
        : undefined;
    const description = c.role ?? c.actor?.note;
    return (
      <li key={c._key} lang={contentLang}>
        <ContactBlock
          name={name}
          headingLevel={3}
          labels={{ phone: s.phone, email: s.email }}
          {...(description ? { description } : {})}
          {...(phone ? { phone } : {})}
          {...(email ? { email } : {})}
          {...(url ? { link: { href: url, label: l.website(name) } } : {})}
          {...(isBps && color && color !== "accent" ? { color } : {})}
          {...(logoSrc
            ? {
                // biome-ignore lint/performance/noImgElement: small logo, sized by CSS
                logo: <img src={logoSrc} alt="" />,
              }
            : {})}
        />
      </li>
    );
  });

  const aside = (
    <>
      {contacts.length && !contactsInMain ? (
        <PageAsideSection title={s.contacts} lang={uiLang}>
          <ul>{contactItems}</ul>
        </PageAsideSection>
      ) : null}
      {tasks.length ? (
        <PageAsideSection title={l.related} lang={uiLang}>
          <ul className="site-related">
            {tasks.map((task) => (
              <li key={task.id}>
                <Link asChild>
                  <NextLink href={task.href}>
                    {isPrikkenIconName(task.icon) ? (
                      <PrikkenIcon name={task.icon} size="1.5rem" />
                    ) : null}
                    <span>{task.title}</span>
                  </NextLink>
                </Link>
              </li>
            ))}
          </ul>
        </PageAsideSection>
      ) : null}
      {updated ? (
        <Paragraph data-size="sm" className="site-source" lang={uiLang}>
          {s.sourceUpdated}: {updated}
        </Paragraph>
      ) : null}
    </>
  );

  return (
    <PageLayout
      header={
        <PageHeader
          eyebrow={
            section ? (
              <span lang={section.lang}>{section.label}</span>
            ) : (
              <span lang={uiLang}>{l.referenceEyebrow}</span>
            )
          }
          title={<span lang={contentLang}>{page.title}</span>}
          {...(page.lead ? { lead: <span lang={contentLang}>{page.lead}</span> } : {})}
          illustration={
            <Illustration name={illustrationFor(tasks[0]?.icon, section?.id)} surface="ice" />
          }
          meta={<Reviewed date={page.reviewedAt} locale={locale} />}
        />
      }
      {...(toc.length >= 3
        ? {
            toc: (
              <div lang={uiLang}>
                <PageToc items={toc} label={l.onThisPage} />
              </div>
            ),
          }
        : {})}
      aside={aside}
    >
      <div lang={contentLang}>
        <RichText value={page.body} locale={locale} />
      </div>
      {contactsInMain ? (
        <section aria-labelledby="contacts-heading" className="site-section">
          <Heading level={2} data-size="md" id="contacts-heading" lang={uiLang}>
            {s.contacts}
          </Heading>
          <ul className="site-contacts">{contactItems}</ul>
        </section>
      ) : null}
      {page.faqs?.length ? (
        <section aria-labelledby="faq-heading" className="site-faq">
          <Heading level={2} data-size="md" id="faq-heading" lang={uiLang}>
            {l.faq}
          </Heading>
          <div lang={contentLang}>
            {page.faqs.map((faq) => (
              <Details key={faq._key}>
                <DetailsSummary>{faq.question}</DetailsSummary>
                <DetailsContent>
                  <Prose>
                    <PortableText value={faq.answer ?? []} />
                  </Prose>
                </DetailsContent>
              </Details>
            ))}
          </div>
        </section>
      ) : null}
    </PageLayout>
  );
}

// --- task page without a wizard --------------------------------------------------------------

async function TaskPage({
  task,
  locale,
  slug,
  ...opts
}: { task: TaskDoc; locale: string; slug: string } & DynamicFetchOptions) {
  const s = t(locale);
  const section = await sectionOf(localePath(locale, slug), locale, opts);
  const l = strings(locale);
  const uiLang = fallbackLang(locale);
  const pages = (task.pages ?? []).flatMap((p) =>
    p.slug && p.title
      ? [
          {
            id: p._id,
            href: localePath(locale, stegaClean(p.slug)),
            title: p.title,
            ...(p.lead ? { description: p.lead } : {}),
          },
        ]
      : [],
  );
  const rules = task.rules ?? [];
  // Sanity texts fall back to nb when untranslated; mark them where the page is in another language.
  const around = chromeLang(locale);
  const mark = (value: unknown) => langMark(value, around);

  return (
    <PageLayout
      width="wide"
      header={
        <PageHeader
          eyebrow={
            section ? (
              <span lang={section.lang}>{section.label}</span>
            ) : (
              <span lang={uiLang}>{l.taskEyebrow}</span>
            )
          }
          title={<span lang={mark(task.titleLang)}>{task.title}</span>}
          {...(task.intro ? { lead: <span lang={mark(task.introLang)}>{task.intro}</span> } : {})}
          illustration={
            <Illustration name={illustrationFor(task.icon, section?.id)} surface="ice" />
          }
        />
      }
    >
      {pages.length ? (
        <section aria-labelledby="read-more" className="site-section">
          <Heading level={2} data-size="md" id="read-more" lang={uiLang}>
            {s.readMore}
          </Heading>
          <TaskGrid tasks={pages} headingLevel={3} />
        </section>
      ) : null}
      {rules.length ? (
        <section aria-labelledby="rules-heading" className="site-section">
          <Heading level={2} data-size="md" id="rules-heading" lang={uiLang}>
            {s.rules}
          </Heading>
          <ul className="site-rules">
            {rules.map((r) => (
              <li key={r._id}>
                <Callout title={<span lang={mark(r.titleLang)}>{r.title}</span>} headingLevel={3}>
                  {r.text ? <Paragraph lang={mark(r.textLang)}>{r.text}</Paragraph> : null}
                  {r.source ? (
                    <Paragraph data-size="sm">
                      <Link href={stegaClean(r.source)} lang={uiLang}>
                        {s.source}
                      </Link>
                    </Paragraph>
                  ) : null}
                </Callout>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </PageLayout>
  );
}
