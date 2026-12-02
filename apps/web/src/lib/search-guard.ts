import { classifyQuery, MAX_QUERY_LENGTH } from "@autopass/core/search";

// A search that looks like personal data (fødselsnummer, phone, e-mail, plate) must leave the
// address bar before anything is rendered: the proxy redirects it to the search page with only
// this marker. In a production build the page's static shell is already streaming when the page
// itself runs, so a redirect() there would arrive too late (status 200, the query in the RSC
// payload, and no redirect at all without JavaScript).

/** Where a search with personal data lands: the same page with this and nothing else. */
export const STOPPED_PARAM = "stoppet";
export const STOPPED_VALUE = "personopplysninger";

const SEARCH_PATH = /^\/(?:(nb|en|es|de|pl)\/)?sok\/?$/;

/**
 * The URL to send a search request to instead, or null when it may go ahead. Bokmål lives at the
 * root, so /nb/sok lands on /sok.
 */
export function personalSearchRedirect(
  pathname: string,
  params: URLSearchParams,
): { pathname: string; search: string } | null {
  const match = SEARCH_PATH.exec(pathname);
  if (!match) return null;
  const q = params.get("q");
  if (!q || classifyQuery(q.slice(0, MAX_QUERY_LENGTH)).kind !== "personal") return null;
  const locale = match[1];
  return {
    pathname: !locale || locale === "nb" ? "/sok" : `/${locale}/sok`,
    search: `?${STOPPED_PARAM}=${STOPPED_VALUE}`,
  };
}
