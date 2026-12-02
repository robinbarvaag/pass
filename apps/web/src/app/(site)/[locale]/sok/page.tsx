import "@/styles/search.css";
import { type DynamicFetchOptions, getDynamicFetchOptions, PUBLISHED } from "@autopass/cms/live";
import {
  classifyQuery,
  MAX_QUERY_LENGTH,
  matchRouteQuery,
  type QueryClass,
  type RouteMatch,
} from "@autopass/core/search";
import {
  Alert,
  Button,
  Card,
  CardBlock,
  Heading,
  isPrikkenIconName,
  Link,
  Paragraph,
  PrikkenIcon,
  type Task,
  TaskGrid,
} from "@autopass/ui";
import type { Metadata } from "next";
import { draftMode } from "next/headers";
import NextLink from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AssistantSection } from "@/assistant/assistant-section";
import { looksLikeQuestion } from "@/assistant/question";
import { SEE_ANSWER } from "@/assistant/strings";
import { calcHref } from "@/calculator/params";
import { CALC_PLACE_NAMES, placeName } from "@/calculator/places";
import { PARAM } from "@/flows/state";
import { localePath } from "@/lib/i18n";
import { STOPPED_PARAM, STOPPED_VALUE } from "@/lib/search-guard";
import {
  allTasks,
  engineHrefs,
  loadSearchData,
  type PageResult,
  search,
  type TaskResult,
} from "./results";
import { SearchForm } from "./search-form";
import { type SearchStrings, searchStrings } from "./strings";

// «Søk eller spør» (PLAN §6.7): a deterministic ladder without AI. Personal data stops the
// search, a postcode goes to «Finn ditt bompengeselskap», a trip («fra Bergen til Flesland») gets
// a shortcut to the toll calculator, everything else is ranked in @autopass/core/search. The query is read per request and never cached, stored or logged.
// Like [slug], the page blocks instead of streaming, so it works without JavaScript (P5).
export const instant = false;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ params }: PageProps<"/[locale]/sok">): Promise<Metadata> {
  const s = searchStrings((await params).locale);
  // Never the query in the title: it ends up in history, bookmarks and tab lists.
  return {
    title: s.title,
    description: s.description,
    robots: { index: false, follow: true },
    // Links out of the page must not carry ?q= to other sites in the Referer header.
    referrer: "same-origin",
  };
}

export default async function SearchPage({ params, searchParams }: PageProps<"/[locale]/sok">) {
  const [{ locale }, { isEnabled }] = await Promise.all([params, draftMode()]);
  if (isEnabled) {
    return (
      <Suspense fallback={null}>
        <DynamicSearch locale={locale} searchParams={searchParams} />
      </Suspense>
    );
  }
  return <Search locale={locale} searchParams={searchParams} {...PUBLISHED} />;
}

async function DynamicSearch({
  locale,
  searchParams,
}: {
  locale: string;
  searchParams: SearchParams;
}) {
  return (
    <Search locale={locale} searchParams={searchParams} {...(await getDynamicFetchOptions())} />
  );
}

const firstString = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.slice(0, MAX_QUERY_LENGTH) ?? "";

async function Search({
  locale,
  searchParams,
  ...opts
}: { locale: string; searchParams: SearchParams } & DynamicFetchOptions) {
  const s = searchStrings(locale);
  const all = await searchParams;
  const raw = firstString(all.q);
  const classified = classifyQuery(raw);
  // Without JavaScript the form cannot stop personal data in the browser. The proxy redirects
  // such a request before rendering (lib/search-guard.ts); this is the fallback if it ever gets
  // here, and it never renders the query into the page.
  if (classified.kind === "personal") {
    redirect(`${localePath(locale, "sok")}?${STOPPED_PARAM}=${STOPPED_VALUE}`);
  }
  const query: QueryClass =
    classified.kind === "empty" && firstString(all[STOPPED_PARAM]) === STOPPED_VALUE
      ? { kind: "personal", reason: "number" }
      : classified;
  // Only $lang goes into the cached fetch. The query is ranked below, per request.
  const data = await loadSearchData(locale, opts);

  const hrefs = engineHrefs(data);
  const contactHref = hrefs.get("kontakt") ?? localePath("nb", "kontakt");
  const suggestions = allTasks(data);
  const shown = raw.trim().replace(/\s+/g, " ");
  // Opsjon 2 (PLAN §6.9): a question typed in «Søk eller spør» also goes to the assistant, under
  // the results. Personal data never gets here (the proxy stops it), and the browser masks again.
  const asks = query.kind === "text" && looksLikeQuestion(shown);
  // Ladder step 2: a trip between two known places. Only our own place list, no toll API.
  const trip = query.kind === "text" ? matchRouteQuery(shown, CALC_PLACE_NAMES) : null;

  return (
    <div className="pass-container site-search">
      <header className="site-search__header">
        <Heading level={1} data-size="xl" className="pass-page-title">
          {s.title}
        </Heading>
        {query.kind === "personal" ? (
          <Alert data-color="warning">
            <Heading level={2} data-size="xs">
              {s.personal}
            </Heading>
            <Paragraph>{s.personalHint}</Paragraph>
          </Alert>
        ) : null}
        <SearchForm
          action={localePath(locale, "sok")}
          label={s.label}
          hint={s.hint}
          submitLabel={s.submit}
          personalMessage={s.personal}
          // Personal data is never echoed back, not even into the field.
          {...(query.kind === "text" || query.kind === "postcode" ? { defaultValue: shown } : {})}
        />
        <Paragraph data-size="sm" className="site-search__privacy">
          {s.privacy}
        </Paragraph>
      </header>

      {query.kind === "postcode" ? (
        <PostcodeShortcut s={s} postcode={query.postcode} href={hrefs.get("finn-bps")} />
      ) : null}

      {trip ? (
        <TripShortcut
          s={s}
          trip={trip}
          href={calcHref(localePath(locale, "bompengekalkulator"), trip)}
        />
      ) : null}

      {query.kind === "text" ? (
        <Results
          s={s}
          locale={locale}
          shown={shown}
          {...search(data, query.query, locale)}
          suggestions={suggestions}
          {...(asks ? { assistantLink: SEE_ANSWER[locale] ?? SEE_ANSWER.nb } : {})}
        />
      ) : null}

      {query.kind === "empty" || query.kind === "personal" ? (
        <TaskSection
          id="search-suggestions"
          heading={s.suggestionsHeading}
          tasks={suggestions}
          locale={locale}
        />
      ) : null}

      <AssistantSection
        id={ASSISTANT_ID}
        locale={locale}
        {...(query.kind === "text" ? { initialQuestion: shown, autoStart: asks } : {})}
      />

      <section aria-labelledby="search-not-found" className="site-search__contact">
        <Heading level={2} data-size="sm" id="search-not-found">
          {s.notFoundHeading}
        </Heading>
        <Paragraph>{s.notFoundText}</Paragraph>
        <Link asChild>
          <NextLink href={contactHref}>{s.notFoundAction}</NextLink>
        </Link>
      </section>
    </div>
  );
}

function PostcodeShortcut({
  s,
  postcode,
  href,
}: {
  s: SearchStrings;
  postcode: string;
  href: string | undefined;
}) {
  if (!href) return null;
  const params = new URLSearchParams({ [PARAM.postcode]: postcode });
  return (
    <section aria-labelledby="search-postcode">
      <Card data-color="accent" variant="tinted" className="site-search__postcode">
        <CardBlock>
          <Heading level={2} data-size="md" id="search-postcode">
            {s.postcodeHeading(postcode)}
          </Heading>
          <Paragraph>{s.postcodeText}</Paragraph>
          <Button asChild>
            <NextLink href={`${href}?${params}`}>{s.postcodeAction(postcode)}</NextLink>
          </Button>
        </CardBlock>
      </Card>
    </section>
  );
}

function TripShortcut({ s, trip, href }: { s: SearchStrings; trip: RouteMatch; href: string }) {
  return (
    <section aria-labelledby="search-trip">
      <Card data-color="accent" variant="tinted" className="site-search__postcode">
        <CardBlock>
          <Heading level={2} data-size="md" id="search-trip">
            {s.tripHeading}
          </Heading>
          <Paragraph>{s.tripText}</Paragraph>
          <Button asChild>
            <NextLink href={href}>
              {s.tripAction(placeName(trip.from), placeName(trip.to))}
            </NextLink>
          </Button>
        </CardBlock>
      </Card>
    </section>
  );
}

const ASSISTANT_ID = "assistent";

function Results({
  s,
  locale,
  shown,
  tasks,
  pages,
  suggestions,
  assistantLink,
}: {
  s: SearchStrings;
  locale: string;
  shown: string;
  tasks: TaskResult[];
  pages: PageResult[];
  suggestions: TaskResult[];
  /** Link text to the assistant's answer further down, when the search was a question. */
  assistantLink?: string | undefined;
}) {
  const total = tasks.length + pages.length;
  return (
    <>
      {/* The count is plain text right after the form, so it is read straight after a search. */}
      <Paragraph data-size="lg" className="site-search__count">
        <strong>{s.count(total, shown)}</strong>
        {total === 0 ? (
          <>
            <br />
            {s.noHits}
          </>
        ) : null}
      </Paragraph>
      {assistantLink ? (
        <Paragraph data-size="sm" className="site-search__to-assistant">
          <Link href={`#${ASSISTANT_ID}`}>{assistantLink}</Link>
        </Paragraph>
      ) : null}

      {tasks.length ? (
        <TaskSection id="search-tasks" heading={s.tasksHeading} tasks={tasks} locale={locale} />
      ) : null}

      {pages.length ? (
        <section aria-labelledby="search-pages">
          <Heading level={2} data-size="sm" id="search-pages">
            {s.pagesHeading}
          </Heading>
          <ol className="site-search__list">
            {pages.map((page) => (
              <li key={page.id} lang={page.lang !== locale ? page.lang : undefined}>
                <Heading level={3} data-size="xs">
                  <Link asChild>
                    <NextLink href={page.href}>{page.title}</NextLink>
                  </Link>
                </Heading>
                <span
                  className="site-search__kind"
                  lang={page.lang !== locale ? locale : undefined}
                >
                  {s.kind[page.kind]}
                </span>
                {page.snippet ? <Paragraph data-size="sm">{page.snippet}</Paragraph> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {total === 0 ? (
        <TaskSection
          id="search-suggestions"
          heading={s.suggestionsHeading}
          tasks={suggestions}
          locale={locale}
        />
      ) : null}
    </>
  );
}

function TaskSection({
  id,
  heading,
  tasks,
  locale,
}: {
  id: string;
  heading: string;
  tasks: TaskResult[];
  locale: string;
}) {
  if (!tasks.length) return null;
  const tiles: Task[] = tasks.map(({ icon, lang, ...task }) => ({
    ...task,
    ...(lang !== locale ? { lang } : {}),
    ...(isPrikkenIconName(icon) ? { icon: <PrikkenIcon name={icon} /> } : {}),
  }));
  return (
    <section aria-labelledby={id}>
      <Heading level={2} data-size="sm" id={id}>
        {heading}
      </Heading>
      <TaskGrid tasks={tiles} headingLevel={3} />
    </section>
  );
}
