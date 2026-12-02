import { cachedSanity, PUBLISHED } from "@autopass/cms/live";
import { ACTOR_BY_ID_QUERY, ACTORS_QUERY } from "@autopass/cms/queries";
import { connection, type NextRequest } from "next/server";
import { stegaClean } from "next-sanity";
import { type PublicActor, shapeActor } from "@/lib/public-api/content";
import { jsonResponse, preflightResponse, problemResponse } from "@/lib/public-api/http";
import { langParam, readQuery } from "@/lib/public-api/validate";

// GET /api/v1/actors?lang= — the companies with their public contact details and handoff links
// (K19, K35). One cached read per company with the query «Ditt kort» uses, so the API shows the
// same links as the site. Companies only: there is no data about drivers to expose.
export async function GET(request: NextRequest) {
  // Reads the query string: rendered per request, while the Sanity reads below stay cached.
  await connection();
  const { pathname, searchParams } = request.nextUrl;
  const query = readQuery(searchParams, { lang: langParam });
  if (!query.ok) return problemResponse("invalid-parameter", pathname, { errors: query.errors });
  const lang = query.values.lang ?? "nb";

  try {
    const { data: list } = await cachedSanity({
      query: ACTORS_QUERY,
      params: { lang },
      ...PUBLISHED,
    });
    const ids = [...new Set((list ?? []).flatMap((a) => (a.actorId ? [a.actorId] : [])))];
    const docs = await Promise.all(
      ids.map((actorId) =>
        cachedSanity({ query: ACTOR_BY_ID_QUERY, params: { actorId, lang }, ...PUBLISHED }),
      ),
    );
    const actors = docs
      .map(({ data }) => shapeActor(data ? stegaClean(data) : null))
      .filter((a): a is PublicActor => a !== null);
    return jsonResponse({ lang, actors });
  } catch {
    return problemResponse("content-unavailable", pathname);
  }
}

export function OPTIONS() {
  return preflightResponse();
}
