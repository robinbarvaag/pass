import { cachedSanity, type DynamicFetchOptions } from "@autopass/cms/live";
import { SEARCH_QUERY } from "@autopass/cms/queries";
import { makeSnippet, rankDocuments, type SearchDocument } from "@autopass/core/search";
import { stegaClean } from "next-sanity";
import { PARAM } from "@/flows/state";
import { hrefFor } from "@/lib/links";

/**
 * Everything the search can find for a locale. Only the locale is a parameter, so the cached
 * entry never holds what anyone searched for; ranking happens per request in search().
 */
export async function loadSearchData(locale: string, opts: DynamicFetchOptions) {
  const { data } = await cachedSanity({ query: SEARCH_QUERY, params: { lang: locale }, ...opts });
  return data;
}

export type SEARCH_QUERY_RESULT = NonNullable<Awaited<ReturnType<typeof loadSearchData>>>;

/** A task tile in the results. Text as it came from Sanity (stega intact for visual editing). */
export type TaskResult = {
  id: string;
  href: string;
  title: string;
  description?: string;
  icon?: string;
  /** Language of the text when it is a nb fallback. */
  lang: string;
};

export type PageResult = {
  id: string;
  kind: "page" | "rule" | "fritak";
  href: string;
  title: string;
  snippet?: string;
  lang: string;
};

type Candidate<T> = SearchDocument & { result: T };

const clean = (value: string | null | undefined): string | undefined =>
  stegaClean(value)?.trim() || undefined;
const cleanAll = (values: readonly (string | null)[] | null | undefined): string[] =>
  (values ?? []).flatMap((v) => clean(v) ?? []);
const lines = (values: readonly (string | null)[] | null | undefined): string[] =>
  cleanAll(values).flatMap((v) =>
    v
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean),
  );
const langOf = (value: unknown, fallback = "nb"): string => {
  const lang = stegaClean(value);
  return typeof lang === "string" && lang ? lang : fallback;
};

/** Task hrefs by engine id, for the postcode shortcut and the contact link. */
export function engineHrefs(data: SEARCH_QUERY_RESULT | null): Map<string, string> {
  const map = new Map<string, string>();
  for (const task of data?.tasks ?? []) {
    const engine = stegaClean(task.engineTask);
    const href = hrefFor({ slug: task.slug, language: task.language });
    if (engine && href) map.set(engine, href);
  }
  return map;
}

/** Every task as a tile, in Studio order: the suggestions for an empty or fruitless search. */
export function allTasks(data: SEARCH_QUERY_RESULT | null): TaskResult[] {
  return (data?.tasks ?? []).flatMap((task) => {
    const result = toTaskResult(task);
    return result ? [result] : [];
  });
}

function toTaskResult(task: SEARCH_QUERY_RESULT["tasks"][number]): TaskResult | null {
  const href = hrefFor({ slug: task.slug, language: task.language });
  if (!href || !task.title) return null;
  const icon = stegaClean(task.icon) ?? undefined;
  return {
    id: task._id,
    href,
    title: task.title,
    ...(task.description ? { description: task.description } : {}),
    ...(icon ? { icon } : {}),
    lang: langOf(task.titleLang),
  };
}

/**
 * Pages for $locale: a nb page is dropped when it has a $locale translation, so each page shows
 * once, in the visitor's language when it exists.
 */
export function visiblePages(data: SEARCH_QUERY_RESULT, locale: string) {
  if (locale === "nb") return data.pages.filter((p) => stegaClean(p.language) === "nb");
  const own = data.pages.filter((p) => stegaClean(p.language) === locale);
  const translated = new Set(own.flatMap((p) => cleanAll(p.translations)));
  return [
    ...own,
    ...data.pages.filter((p) => stegaClean(p.language) === "nb" && !translated.has(p._id)),
  ];
}

export type SearchResults = { tasks: TaskResult[]; pages: PageResult[] };

const MAX_TASKS = 6;
const MAX_PAGES = 12;

/** Rank everything for one query. Runs per request; nothing here is cached or logged. */
export function search(
  data: SEARCH_QUERY_RESULT | null,
  query: string,
  locale: string,
): SearchResults {
  if (!data) return { tasks: [], pages: [] };

  const tasks: Candidate<TaskResult>[] = data.tasks.flatMap((task) => {
    const result = toTaskResult(task);
    if (!result) return [];
    return [
      {
        id: task._id,
        title: clean(task.title) ?? "",
        synonyms: lines(task.synonyms),
        summary: [clean(task.description), clean(task.intro)].filter(Boolean).join(" "),
        result,
      },
    ];
  });

  const pages = visiblePages(data, locale);
  const pageById = new Map(data.pages.map((p) => [p._id, p]));
  /** The page in $locale when it is translated, else the page itself. */
  const localized = (id: string) => {
    const page = pageById.get(id);
    if (!page || locale === "nb") return page;
    return pages.find((p) => p._id === id || cleanAll(p.translations).includes(id)) ?? page;
  };
  const taskHref = new Map(
    data.tasks.map((t) => [t._id, hrefFor({ slug: t.slug, language: t.language })]),
  );

  const others: Candidate<PageResult>[] = [];
  for (const page of pages) {
    const href = hrefFor({ slug: page.slug, language: page.language });
    if (!href || !page.title) continue;
    const lead = clean(page.lead);
    const text = clean(page.text);
    others.push({
      id: page._id,
      title: clean(page.title) ?? "",
      summary: lead,
      headings: [...cleanAll(page.headings), ...cleanAll(page.questions)],
      body: text,
      result: {
        id: page._id,
        kind: "page",
        href,
        title: page.title,
        ...(lead || text ? { snippet: [lead, text].filter(Boolean).join(" ") } : {}),
        // A nb page may be written in nynorsk (målform); mark it so it is read as nn.
        lang: langOf(stegaClean(page.language) === "nb" ? page.textLang || "nb" : page.language),
      },
    });
  }

  for (const rule of data.rules) {
    const sourcePage = clean(rule.sourcePage);
    const page = sourcePage ? localized(sourcePage) : undefined;
    const href =
      (page ? hrefFor({ slug: page.slug, language: page.language }) : null) ??
      cleanAll(rule.taskIds)
        .map((id) => taskHref.get(id))
        .find(Boolean);
    if (!href || !rule.title) continue;
    const text = clean(rule.text);
    others.push({
      id: rule._id,
      title: clean(rule.title) ?? "",
      body: text,
      result: {
        id: rule._id,
        kind: "rule",
        href,
        title: rule.title,
        ...(text ? { snippet: text } : {}),
        lang: langOf(rule.titleLang),
      },
    });
  }

  const fritakHref = engineHrefs(data).get("fritak");
  if (fritakHref) {
    for (const type of data.fritakTypes) {
      const fritakId = stegaClean(type.fritakId);
      if (!type.title || !fritakId) continue;
      const description = clean(type.description);
      const params = new URLSearchParams({ [PARAM.fritakType]: fritakId });
      others.push({
        id: type._id,
        title: clean(type.title) ?? "",
        summary: description,
        result: {
          id: type._id,
          kind: "fritak",
          href: `${fritakHref}?${params}`,
          title: type.title,
          ...(description ? { snippet: description } : {}),
          lang: langOf(type.titleLang),
        },
      });
    }
  }

  return {
    tasks: rankDocuments(query, tasks, { limit: MAX_TASKS }).map((h) => h.doc.result),
    pages: rankDocuments(query, others, { limit: MAX_PAGES }).map(({ doc }) => ({
      ...doc.result,
      ...(doc.result.snippet ? { snippet: makeSnippet(doc.result.snippet, query) } : {}),
    })),
  };
}
