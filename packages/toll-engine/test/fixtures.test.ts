import { describe, expect, it } from "vitest";
import routesJson from "../fixtures/routes.json";
import stationsJson from "../fixtures/stations.json";
import {
  findRoute,
  NLOD_ATTRIBUTION,
  quoteTrip,
  type RoutesFixture,
  type StationsFixture,
} from "../src";

const stations = stationsJson as unknown as StationsFixture;
const routes = routesJson as unknown as RoutesFixture;

const TUESDAY_0730 = { date: "2026-12-01", time: "07:30" };

function trip(from: string, to: string) {
  const route = findRoute(routes, from, to);
  if (!route) throw new Error(`no route ${from} → ${to}`);
  return quoteTrip({
    route,
    stations: stations.stations,
    trip: { departure: TUESDAY_0730, vehicle: "personbil", fuel: "fossil" },
  });
}

describe("NVDB stations fixture", () => {
  it("carries source, licence, attribution and fetch date", () => {
    expect(stations.attribution).toBe(NLOD_ATTRIBUTION);
    expect(stations.licence).toMatch(/NLOD/);
    expect(stations.fetchedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(stations.stations.length).toBeGreaterThan(300);
  });

  it("has ids without dots, positions in Norway and at least one tariff", () => {
    for (const s of stations.stations) {
      expect(s.id).toMatch(/^nvdb-\d+$/);
      const [lon, lat] = s.position;
      expect(lon).toBeGreaterThan(4);
      expect(lon).toBeLessThan(32);
      expect(lat).toBeGreaterThan(57);
      expect(lat).toBeLessThan(72);
      expect((s.tariffs.small ?? 0) + (s.tariffs.large ?? 0)).toBeGreaterThan(0);
    }
  });
});

describe("example routes fixture", () => {
  it("is marked as example data with the production plan", () => {
    expect(routes.label).toBe("Eksempeldata — i produksjon: selvhostet Valhalla (PLAN §6.8)");
    expect(routes.licence).toMatch(/OpenStreetMap/);
  });

  it("only joins known places, both ways", () => {
    const ids = new Set(routes.places.map((p) => p.id));
    for (const r of routes.routes) {
      expect(ids.has(r.from) && ids.has(r.to)).toBe(true);
      expect(findRoute(routes, r.to, r.from)).toBeDefined();
      expect(r.coordinates.length).toBeGreaterThan(10);
    }
  });
});

describe("real routes against real stations (golden)", () => {
  it("Flesland → Bergen sentrum passes the Bergen ring inbound; the way out is free", () => {
    const inbound = trip("bergen-lufthavn", "bergen-sentrum");
    expect(inbound.passages.length).toBeGreaterThanOrEqual(3);
    expect(new Set(inbound.passages.map((p) => p.station.project))).toEqual(
      new Set(["Ferde AS - Bomringen Bergen"]),
    );
    // One paid passage with agreement thanks to the hour rule.
    expect(inbound.withAgreement.kroner).toBe(30);
    expect(trip("bergen-sentrum", "bergen-lufthavn").passages).toEqual([]);
  });

  it("Hamar → Lillehammer pays the three E6 stations, the same both ways", () => {
    const north = trip("hamar", "lillehammer");
    const south = trip("lillehammer", "hamar");
    expect(north.passages.map((p) => p.station.name)).toEqual(
      [...south.passages.map((p) => p.station.name)].reverse(),
    );
    expect(north.passages).toHaveLength(3);
    expect(north.withoutAgreement.kroner).toBe(south.withoutAgreement.kroner);
  });
});
