import type { Place, Route, TollStation } from "./types";

/** Statens vegvesen's attribution, required by NLOD wherever the stations are shown. */
export const NLOD_ATTRIBUTION =
  "Inneholder data under norsk lisens for offentlige data (NLOD) gjort tilgjengelig av Statens vegvesen";

/** fixtures/stations.json, written by `bun run --cwd tooling/scripts toll-data`. */
export type StationsFixture = {
  source: string;
  licence: string;
  attribution: string;
  /** ISO date of the fetch. */
  fetchedAt: string;
  /** NVDB property → engine field, and the rules NVDB does not carry. */
  mapping: Record<string, string>;
  notes: string[];
  stations: TollStation[];
};

/** fixtures/routes.json: example routes computed once, offline. */
export type RoutesFixture = {
  /** «Eksempeldata — i produksjon: selvhostet Valhalla (PLAN §6.8)». */
  label: string;
  source: string;
  licence: string;
  fetchedAt: string;
  /** Douglas–Peucker tolerance used when the routes were stored. */
  simplifiedToleranceM: number;
  places: Place[];
  routes: Route[];
};

export function findRoute(
  fixture: Pick<RoutesFixture, "routes">,
  from: string,
  to: string,
): Route | undefined {
  return fixture.routes.find((r) => r.from === from && r.to === to);
}

export function findPlace(fixture: Pick<RoutesFixture, "places">, id: string): Place | undefined {
  return fixture.places.find((p) => p.id === id);
}
