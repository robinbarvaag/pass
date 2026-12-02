import { cachedSanity, PUBLISHED } from "@autopass/cms/live";
import { FLOW_QUERY } from "@autopass/cms/queries";
import { stegaClean } from "next-sanity";
import { routingDataFor } from "./routing-data";
import { hasInputError, isEngineTask, readParams, walk } from "./state";
import { errorTitle } from "./strings";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * The document title for a task or page URL: the title as is, or «Feil: …» when a wizard step
 * comes back with a validation error, so a screen reader hears the error before anything else.
 * Published content, like the rest of generateMetadata. Only wizard tasks read searchParams;
 * reference pages and plain tasks stay static.
 *
 * Use in generateMetadata of [slug]/page.tsx:
 * `flowMetadataTitle({ title, task: page ? null : task, locale, searchParams })`.
 */
export async function flowMetadataTitle({
  title,
  task,
  locale,
  searchParams,
}: {
  title: string | null | undefined;
  /** The task document behind the URL, or null when it is a reference page. */
  task: { engineTask?: string | null } | null | undefined;
  locale: string;
  searchParams: SearchParams;
}): Promise<string | undefined> {
  if (!title) return undefined;
  const engineTask = stegaClean(task?.engineTask);
  if (!isEngineTask(engineTask)) return title;

  // The same data TaskFlow walks with (cached), so the title and the step always agree.
  const [raw, { data }] = await Promise.all([
    searchParams,
    cachedSanity({ query: FLOW_QUERY, params: { lang: locale }, ...PUBLISHED }),
  ]);
  const routing = routingDataFor(data ? stegaClean(data) : null);
  const w = walk(engineTask, readParams(raw), routing);
  return hasInputError(w) ? errorTitle(title, locale) : title;
}
