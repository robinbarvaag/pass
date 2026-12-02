import { cachedSanity, PUBLISHED } from "@autopass/cms/live";
import { SLUGS_QUERY } from "@autopass/cms/queries";
import { pageKey, slugParams } from "@/lib/known-pages";

// The published [slug] URLs as «locale/slug» keys, for the real 404 in proxy.ts. Proxy cannot
// use 'use cache', so it reads this instead. With cacheComponents a GET handler that only reads
// cached data is prerendered, and the sanity-content tag (/api/revalidate) renews it on publish.
// Public on purpose: the same URLs are in the site's menus and search.
export async function GET() {
  const { data } = await cachedSanity({ query: SLUGS_QUERY, params: {}, ...PUBLISHED });
  const keys = [...new Set(slugParams(data).map((p) => pageKey(p.locale, p.slug)))].sort();
  return Response.json(keys);
}
