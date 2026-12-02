import { cachedSanity, PUBLISHED } from "@autopass/cms/live";
import { ACTOR_BY_ID_QUERY, FLOW_QUERY } from "@autopass/cms/queries";
import type { TaskId } from "@autopass/core/routing";
import { connection, type NextRequest } from "next/server";
import { stegaClean } from "next-sanity";
import { type FlowContent, routingDataFor } from "@/flows/routing-data";
import { shapeActor } from "@/lib/public-api/content";
import { jsonResponse, preflightResponse, problemResponse } from "@/lib/public-api/http";
import { answersOf, readRouteQuery, runRoute, shapeRoute } from "@/lib/public-api/routing";

// GET /api/v1/route?task=…&postnummer=… — «who can help me?» from resolveActor, the one routing
// engine (AGENTS.md), on the same data as the wizards: the demo routing fixture with the fritak
// types and projects editors own in Sanity on top (flows/routing-data.ts).
export async function GET(request: NextRequest) {
  // Reads the query string: rendered per request, while the Sanity reads below stay cached.
  await connection();
  const { pathname, searchParams } = request.nextUrl;
  const query = readRouteQuery(searchParams);
  if (!query.ok) return problemResponse("invalid-parameter", pathname, { errors: query.errors });
  const lang = query.values.lang ?? "nb";
  // readRouteQuery only lets the six engine tasks through.
  const task = query.values.task as TaskId;

  let content: FlowContent | null;
  try {
    const { data } = await cachedSanity({ query: FLOW_QUERY, params: { lang }, ...PUBLISHED });
    content = data ? stegaClean(data) : null;
  } catch {
    return problemResponse("content-unavailable", pathname);
  }

  const routing = routingDataFor(content);
  const run = runRoute(task, answersOf(query.values), routing, content);
  if (!run.ok) return problemResponse("invalid-parameter", pathname, { errors: run.errors });

  const { walk } = run;
  let actor = null;
  if (walk.result.kind === "actor") {
    try {
      const { data } = await cachedSanity({
        query: ACTOR_BY_ID_QUERY,
        params: { actorId: walk.result.actor, lang },
        ...PUBLISHED,
      });
      actor = shapeActor(data ? stegaClean(data) : null);
    } catch {
      // The engine's answer stands; the company is then given by id, name and kind only.
    }
  }
  return jsonResponse(shapeRoute(walk, lang, routing, content, actor));
}

export function OPTIONS() {
  return preflightResponse();
}
