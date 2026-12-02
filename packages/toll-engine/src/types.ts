import type { LonLat } from "./geometry";

/** The five regional toll road companies, with the actor ids @autopass/core uses. */
export type BpsId = "fjellinjen" | "vegfinans" | "ferde" | "vegamot" | "bpsnord";

/** Takstgruppe 1: up to 3.5 tonnes. Takstgruppe 2: over 3.5 tonnes. */
export type Takstgruppe = 1 | 2;

/** The vehicle in plain words, as the user picks it. */
export type VehicleKind = "personbil" | "varebil" | "tung";

/** What the vehicle runs on. `hybrid` is a plug-in hybrid. */
export type Fuel = "fossil" | "el" | "hydrogen" | "hybrid";

/** Which way the station charges, relative to the road's metering direction in NVDB. */
export type ChargeDirection = "with" | "against" | "both";

/** «HH:MM» local time; both ends inclusive, as NVDB writes them («06:30»–«08:59»). */
export type TimeWindow = { from: string; to: string };

/** Kroner per passage. Missing means NVDB does not carry the value for that group. */
export type Tariffs = {
  /** Takstgruppe 1, petrol/diesel/hybrid («Takst liten bil»). */
  small?: number;
  /** Takstgruppe 1, zero-emission («Takst liten elbil»). Rarely filled in NVDB. */
  smallZeroEmission?: number;
  /** Takstgruppe 2 («Takst stor bil»). */
  large?: number;
};

/** «Timesregel»: several passages in one group within `minutes` count as one. */
export type HourRule = {
  /** `first`: the first passage is charged, the rest are free. `max`: the dearest one counts. */
  kind: "first" | "max";
  minutes: number;
  /** NVDB «Timesregel, passeringsgruppe»: stations that share the rule. */
  group: string;
};

export type TollStation = {
  /** `nvdb-<objekt-id>`; no dots (AGENTS.md: dots make Sanity ids private). */
  id: string;
  name: string;
  /** NVDB «Navn bompengeanlegg», e.g. «Ferde AS - Bomringen Bergen». */
  project: string;
  /** Operating toll company, when the project name or link names it. */
  bps?: BpsId;
  position: LonLat;
  direction: ChargeDirection;
  /** Bearing of the road's metering direction at the station, when it could be measured. */
  roadBearing?: number;
  tariffs: Tariffs;
  rushTariffs?: Tariffs;
  /** Weekday rush windows, morning and/or afternoon. */
  rushWindows?: TimeWindow[];
  hourRule?: HourRule;
};

export type Place = {
  id: string;
  name: string;
  /** Short context shown with the name, e.g. «Vestland». */
  area: string;
  position: LonLat;
};

export type Route = {
  from: string;
  to: string;
  /** Simplified polyline from start to end. */
  coordinates: LonLat[];
  distanceM: number;
  /** Driving time from the router; used for the passing times. */
  durationS?: number;
};

/** Local wall-clock time in Norway. Kept as text so no time zone can shift it. */
export type LocalDateTime = {
  /** «YYYY-MM-DD» */
  date: string;
  /** «HH:MM» */
  time: string;
};

export type Trip = {
  departure: LocalDateTime;
  vehicle: VehicleKind;
  fuel: Fuel;
};
