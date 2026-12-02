import { cachedSanity, PUBLISHED } from "@autopass/cms/live";
import { SEARCH_QUERY } from "@autopass/cms/queries";
import { connection, type NextRequest } from "next/server";
import { stegaClean } from "next-sanity";
import { shapeTasks } from "@/lib/public-api/content";
import { jsonResponse, preflightResponse, problemResponse } from "@/lib/public-api/http";
import { langParam, readQuery } from "@/lib/public-api/validate";

// GET /api/v1/tasks?lang= — the published tasks, as on the home page and in search (K19).
// SEARCH_QUERY is the site's own cached read (sanity-content tag), so publishing renews it.
export async function GET(request: NextRequest) {
  // Reads the query string: rendered per request, while the Sanity reads below stay cached.
  await connection();
  const { pathname, searchParams } = request.nextUrl;
  const query = readQuery(searchParams, { lang: langParam });
  if (!query.ok) return problemResponse("invalid-parameter", pathname, { errors: query.errors });
  const lang = query.values.lang ?? "nb";

  try {
    const { data } = await cachedSanity({ query: SEARCH_QUERY, params: { lang }, ...PUBLISHED });
    return jsonResponse({ lang, tasks: shapeTasks(data ? stegaClean(data) : null, lang) });
  } catch {
    return problemResponse("content-unavailable", pathname);
  }
}

export function OPTIONS() {
  return preflightResponse();
}
