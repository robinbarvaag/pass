import { quoteTrip } from "@autopass/toll-engine";
import { connection, type NextRequest } from "next/server";
import { defaultDeparture } from "@/calculator/params";
import {
  jsonResponse,
  preflightResponse,
  problemResponse,
  STATIC_CACHE,
} from "@/lib/public-api/http";
import { checkToll, readTollQuery, shapeQuote, TOLL_STATIONS } from "@/lib/public-api/toll";

// GET /api/v1/toll-estimate?fra=…&til=… — the calculator's engine on the calculator's fixtures
// (PLAN §6.8). Runs on this server only; no toll API is called (AGENTS.md).
export async function GET(request: NextRequest) {
  // Today's date is the default departure, so the answer is computed per request.
  await connection();
  const { pathname, searchParams } = request.nextUrl;
  const query = readTollQuery(searchParams);
  if (!query.ok) return problemResponse("invalid-parameter", pathname, { errors: query.errors });

  const checked = checkToll(query.values, defaultDeparture().date);
  if (!checked.ok) {
    return checked.kind === "invalid"
      ? problemResponse("invalid-parameter", pathname, { errors: checked.errors })
      : problemResponse("unsupported-route", pathname, {
          supportedRoutes: checked.supportedRoutes,
        });
  }

  const { request: trip, route } = checked;
  const quote = quoteTrip({
    route,
    stations: TOLL_STATIONS.stations,
    trip: {
      departure: { date: trip.date, time: trip.time },
      vehicle: trip.vehicle,
      fuel: trip.fuel,
    },
  });
  // Without dato the answer depends on today; with it, only on the fixtures.
  return jsonResponse(
    shapeQuote(trip, quote),
    searchParams.has("dato") ? STATIC_CACHE : "public, max-age=300",
  );
}

export function OPTIONS() {
  return preflightResponse();
}
