import type { FLOW_QUERY_RESULT } from "@autopass/cms/types";
import demo from "@autopass/core/fixtures/demo-routing.json";
import { fritakBasisSchema, type RoutingData, routingDataSchema } from "@autopass/core/routing";

// Validated once per server process. The fixture is generated from Bring (tooling/scripts).
const BASE: RoutingData = routingDataSchema.parse(demo);

export type FlowContent = NonNullable<FLOW_QUERY_RESULT>;

/** Stable station id from a project name: «Bomring Bergen» → «bomring-bergen». */
export function stationIdOf(name: string): string {
  return name
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .replace(/å/g, "a")
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * The engine's data with what editors own in Sanity laid on top: the fritak types (id and basis)
 * and the toll projects named under them, as stations owned by their BPS. The engine still makes
 * every routing decision (AGENTS.md); Sanity only says which types and projects exist.
 * Entries that would break the schema's rules (unknown basis, owner that is not a BPS) are skipped.
 */
export function routingDataFor(content: FlowContent | null): RoutingData {
  if (!content) return BASE;
  const fritakTypes = { ...BASE.fritakTypes };
  const stations = { ...BASE.stations };

  for (const type of content.fritakTypes) {
    const basis = fritakBasisSchema.safeParse(type.basis);
    if (basis.success) fritakTypes[type.fritakId] = { basis: basis.data };
    for (const project of type.projects ?? []) {
      const owner = project.owner;
      if (!project.name || !owner || BASE.actors[owner]?.kind !== "bps") continue;
      const id = stationIdOf(project.name);
      if (id && !stations[id]) stations[id] = { name: project.name, owner };
    }
  }
  return { ...BASE, fritakTypes, stations };
}

/** Station ids of the projects listed under one fritak type in Sanity. */
export function projectStationIds(content: FlowContent | null, fritakId: string): string[] {
  const type = content?.fritakTypes.find((f) => f.fritakId === fritakId);
  return (type?.projects ?? []).flatMap((p) => (p.name ? [stationIdOf(p.name)] : []));
}
