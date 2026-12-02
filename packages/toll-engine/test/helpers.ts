import type { LonLat, Route, TollStation, Trip } from "../src";

// A straight road due north from 60°N 10°E. 1 km ≈ 0.008993° latitude. With durationS equal to
// the distance in metres × 0.06, the car does 1 km per minute, so km 20 is passed 20 minutes
// after departure.
export const KM = 1 / 111.195;
const ORIGIN: LonLat = [10, 60];

export function northRoute(km: number, direction: "north" | "south" = "north"): Route {
  const steps = Math.max(2, Math.ceil(km));
  const coordinates: LonLat[] = Array.from({ length: steps + 1 }, (_, i) => [
    ORIGIN[0],
    ORIGIN[1] + (km * KM * i) / steps,
  ]);
  if (direction === "south") coordinates.reverse();
  return {
    from: "a",
    to: "b",
    coordinates,
    distanceM: km * 1000,
    durationS: km * 60,
  };
}

/** A station on the road `km` from the origin, `eastM` metres to the side. */
export function station(km: number, over: Partial<TollStation> = {}, eastM = 0): TollStation {
  const lon = ORIGIN[0] + (eastM / 1000) * (KM / Math.cos((60 * Math.PI) / 180));
  return {
    id: `nvdb-${Math.round(km * 1000)}-${eastM}`,
    name: `Stasjon km ${km}`,
    project: "Testringen",
    position: [lon, ORIGIN[1] + km * KM],
    direction: "both",
    roadBearing: 0,
    tariffs: { small: 38, large: 88 },
    ...over,
  };
}

/** Tuesday 1 and Saturday 5 December 2026. */
export const TUESDAY = "2026-12-01";
export const SATURDAY = "2026-12-05";

export function trip(over: Partial<Trip> & { time?: string; date?: string } = {}): Trip {
  const { time = "12:00", date = TUESDAY, ...rest } = over;
  return { departure: { date, time }, vehicle: "personbil", fuel: "fossil", ...rest };
}

export const BERGEN_RUSH = {
  rushTariffs: { small: 70, large: 154 },
  rushWindows: [
    { from: "06:30", to: "08:59" },
    { from: "14:30", to: "16:29" },
  ],
} satisfies Partial<TollStation>;
