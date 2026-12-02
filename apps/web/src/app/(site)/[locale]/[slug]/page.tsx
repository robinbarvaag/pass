import { BASE_LANGUAGE } from "@autopass/cms/languages";
import {
  cachedSanity,
  type DynamicFetchOptions,
  getDynamicFetchOptions,
  PUBLISHED,
} from "@autopass/cms/live";
import { PAGE_QUERY, SLUGS_QUERY, TASK_QUERY } from "@autopass/cms/queries";
import {
  Card,
  CardBlock,
  Heading,
  isPrikkenIconName,
  Link,
  Paragraph,
  PrikkenIcon,
  TaskGrid,
} from "@autopass/ui";
import type { Metadata } from "next";
import { draftMode } from "next/headers";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { stegaClean } from "next-sanity";
import { Suspense } from "react";
import { Notices } from "@/components/notices";
import { RichText } from "@/components/portable-text";
import { TaskFlow } from "@/flows/flow";
import { flowMetadataTitle } from "@/flows/metadata";
import { isEngineTask } from "@/flows/state";
import { formatDate, localePath, t } from "@/lib/i18n";

// Wizard steps read the query string, and each step must arrive as plain HTML so it works without
// JavaScript (P5). A <Suspense> around it would stream the step in hidden and swap it in with a
// script, so the wizard blocks instead. Reference pages never read searchParams and stay static.
export const instant = false;

type Params = { locale: string; slug: string };
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateStaticParams(): Promise<Params[]> {
  const { data } = await cachedSanity({ query: SLUGS_QUERY, params: {}, ...PUBLISHED });
  const pages = (data?.pages ?? []).flatMap((p) =>
    p.slug ? [{ locale: p.lang ?? BASE_LANGUAGE, slug: p.slug }] : [],
  );
  const tasks = (data?.tasks ?? []).flatMap((task) =>
    (task.slugs ?? []).flatMap((s) => (s.slug && s.lang ? [{ locale: s.lang, slug: s.slug }] : [])),
  );
  const all = [...pages, ...tasks];
  // cacheComponents needs at least one entry; an unknown slug renders not-found.
  return all.length ? all : [{ locale: BASE_LANGUAGE, slug: "ingen-innhold" }];
}

type Loaded = Awaited<ReturnType<typeof load>>;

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
  if (page) return <ReferencePage page={page} locale={params.locale} />;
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
          <TaskPage task={task} locale={params.locale} />
        )}
      </>
    );
  }
  notFound();
}

function ReferencePage({ page, locale }: { page: NonNullable<Loaded["page"]>; locale: string }) {
  const s = t(locale);
  // Målform only applies to nb pages (nynorsk source text). UI strings keep the page locale.
  const textLang = locale === "nb" ? stegaClean(page.textLang) : null;
  const contentLang = textLang && textLang !== locale ? textLang : undefined;
  const checked = formatDate(page.reviewedAt, locale);
  const updated = formatDate(page.source?.lastUpdated, locale);

  return (
    <div className="site-container">
      <article className="site-article">
        <header lang={contentLang}>
          <Heading level={1} data-size="lg">
            {page.title}
          </Heading>
          {page.lead ? <Paragraph data-size="lg">{page.lead}</Paragraph> : null}
        </header>

        <div lang={contentLang}>
          <RichText value={page.body} locale={locale} />
        </div>

        {page.contacts?.length ? (
          <section aria-labelledby="contacts-heading">
            <Heading level={2} data-size="md" id="contacts-heading">
              {s.contacts}
            </Heading>
            <ul className="site-contacts" lang={contentLang}>
              {page.contacts.map((c) => {
                const name = c.name ?? c.actor?.name ?? "";
                const url = c.url ?? c.actor?.url;
                const phone = c.phone ?? c.actor?.phone;
                const tel = stegaClean(phone)?.replace(/\s/g, "");
                const email = c.email ?? c.actor?.email;
                const color = stegaClean(c.actor?.colorKey);
                return (
                  <li key={c._key}>
                    <Card data-color={color && color !== "accent" ? color : "neutral"}>
                      <CardBlock>
                        <Heading level={3} data-size="xs">
                          {url ? <Link href={url}>{name}</Link> : name}
                        </Heading>
                        {c.role ? <Paragraph data-size="sm">{c.role}</Paragraph> : null}
                        {phone ? (
                          <Paragraph data-size="sm">
                            {s.phone}: <Link href={`tel:${tel}`}>{phone}</Link>
                          </Paragraph>
                        ) : null}
                        {email ? (
                          <Paragraph data-size="sm">
                            {s.email}: <Link href={`mailto:${stegaClean(email)}`}>{email}</Link>
                          </Paragraph>
                        ) : null}
                      </CardBlock>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <footer className="site-meta">
          {checked ? (
            <p>
              {s.lastChecked}: {checked}
            </p>
          ) : null}
          {updated ? (
            <p>
              {s.sourceUpdated}: {updated}
            </p>
          ) : null}
        </footer>
      </article>
    </div>
  );
}

function TaskPage({ task, locale }: { task: NonNullable<Loaded["task"]>; locale: string }) {
  const s = t(locale);
  const icon = stegaClean(task.icon);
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

  return (
    <div className="site-container">
      <article className="site-article">
        <header>
          {isPrikkenIconName(icon) ? <PrikkenIcon name={icon} size="3rem" /> : null}
          <Heading level={1} data-size="lg">
            {task.title}
          </Heading>
          {task.intro ? <Paragraph data-size="lg">{task.intro}</Paragraph> : null}
        </header>

        {pages.length ? (
          <section aria-labelledby="read-more">
            <Heading level={2} data-size="md" id="read-more">
              {s.readMore}
            </Heading>
            <TaskGrid tasks={pages} headingLevel={3} />
          </section>
        ) : null}

        {task.rules?.length ? (
          <section aria-labelledby="rules-heading" className="site-prose">
            <Heading level={2} data-size="md" id="rules-heading">
              {s.rules}
            </Heading>
            <ul>
              {task.rules.map((r) => (
                <li key={r._id}>
                  <strong>{r.title}</strong>
                  {r.text ? `: ${r.text}` : null}{" "}
                  {r.source ? (
                    <Link asChild>
                      <NextLink href={r.source}>({s.source})</NextLink>
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </div>
  );
}
