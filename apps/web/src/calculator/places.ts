import type { RoutesFixture } from "@autopass/toll-engine";
import routesJson from "@autopass/toll-engine/fixtures/routes.json";

// The calculator's places with the names people type in «Søk eller spør» (PLAN §6.7, step 2):
// the fixture's own name first, then short forms and the airports' everyday names. A short form
// belongs to one place only («Bergen» is the city centre, «Bergen lufthavn» the airport).
// Server-only, like the fixtures in result.tsx.

const PLACES = (routesJson as unknown as RoutesFixture).places;

const ALIASES: Readonly<Record<string, readonly string[]>> = {
  "oslo-sentrum": ["Oslo"],
  "oslo-lufthavn": ["Oslo lufthavn", "Gardermoen", "Oslo airport", "OSL"],
  kristiansand: ["Kristiansand"],
  stavanger: ["Stavanger"],
  "bergen-sentrum": ["Bergen"],
  "bergen-lufthavn": ["Bergen lufthavn", "Flesland", "Bergen airport", "BGO"],
  "trondheim-sentrum": ["Trondheim"],
  "trondheim-lufthavn": ["Trondheim lufthavn", "Værnes", "Trondheim airport", "TRD"],
  bodo: ["Bodø"],
  "tromso-sentrum": ["Tromsø"],
  "tromso-lufthavn": ["Langnes", "Tromsø airport", "TOS"],
};

/** The fixture's name for a place id («Bergen lufthavn Flesland»); the id when unknown. */
export function placeName(id: string): string {
  return PLACES.find((p) => p.id === id)?.name ?? id;
}

/** Input for matchRouteQuery() in @autopass/core/search. */
export const CALC_PLACE_NAMES: ReadonlyArray<{ id: string; names: readonly string[] }> = PLACES.map(
  (p) => ({ id: p.id, names: [p.name, ...(ALIASES[p.id] ?? [])] }),
);
