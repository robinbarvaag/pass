import {
  type Fuel,
  findPlace,
  findRoute,
  GENERAL_ASSUMPTIONS,
  isLocalDate,
  isLocalTime,
  type PriceLine,
  type Route,
  type RoutesFixture,
  type Scenario,
  type StationsFixture,
  type TripQuote,
  type VehicleKind,
} from "@autopass/toll-engine";
import routesJson from "@autopass/toll-engine/fixtures/routes.json";
import stationsJson from "@autopass/toll-engine/fixtures/stations.json";
import { CALC_PARAM } from "@/calculator/params";
import type { ParamError } from "./http";
import { oneOf, type ParamSpec, type QueryResult, readQuery } from "./validate";

// /api/v1/toll-estimate: the calculator's engine over HTTP, on the same fixtures as the page
// (PLAN §6.8). No external service is called, and never an existing toll API (AGENTS.md). Only
// the example routes are supported; anything else is a 400 listing the ones that exist.

export const TOLL_ROUTES = routesJson as unknown as RoutesFixture;
export const TOLL_STATIONS = stationsJson as unknown as StationsFixture;

export const VEHICLES: readonly VehicleKind[] = ["personbil", "varebil", "tung"];
export const FUELS: readonly Fuel[] = ["fossil", "el", "hydrogen", "hybrid"];
export const DEFAULT_TIME = "07:30";

export const PLACE_IDS: readonly string[] = TOLL_ROUTES.places.map((p) => p.id);

/** The calculator's own URL names (fra, til, dato …), so a site link and an API call match. */
export const TOLL_PARAMS = {
  [CALC_PARAM.from]: { check: oneOf(PLACE_IDS), required: true },
  [CALC_PARAM.to]: { check: oneOf(PLACE_IDS), required: true },
  [CALC_PARAM.date]: {
    check: (v: string) => (isLocalDate(v) ? null : "Bruk datoformatet ÅÅÅÅ-MM-DD."),
  },
  [CALC_PARAM.time]: {
    check: (v: string) => (isLocalTime(v) ? null : "Bruk klokkeslett på formen TT:MM (24 timer)."),
    fallback: DEFAULT_TIME,
  },
  [CALC_PARAM.vehicle]: { check: oneOf(VEHICLES), fallback: "personbil" },
  [CALC_PARAM.fuel]: { check: oneOf(FUELS), fallback: "fossil" },
} as const satisfies Record<string, ParamSpec>;

export type TollParamName = keyof typeof TOLL_PARAMS;

export function readTollQuery(params: URLSearchParams): QueryResult<TollParamName> {
  return readQuery(params, TOLL_PARAMS);
}

export type TollRequest = {
  from: string;
  to: string;
  date: string;
  time: string;
  vehicle: VehicleKind;
  fuel: Fuel;
};

export type TollCheck =
  | { ok: true; request: TollRequest; route: Route }
  | { ok: false; kind: "invalid"; errors: ParamError[] }
  | { ok: false; kind: "unsupported"; supportedRoutes: { from: string; to: string }[] };

export function supportedRoutes(): { from: string; to: string }[] {
  return TOLL_ROUTES.routes.map((r) => ({ from: r.from, to: r.to }));
}

/** Validated values → a trip the engine can price, or why not. `today` is «YYYY-MM-DD» in Norway. */
export function checkToll(
  values: Partial<Record<TollParamName, string>>,
  today: string,
): TollCheck {
  const from = values.fra ?? "";
  const to = values.til ?? "";
  if (from === to) {
    return {
      ok: false,
      kind: "invalid",
      errors: [{ parameter: CALC_PARAM.to, detail: "Fra og til kan ikke være samme sted." }],
    };
  }
  const route = findRoute(TOLL_ROUTES, from, to);
  if (!route) return { ok: false, kind: "unsupported", supportedRoutes: supportedRoutes() };
  return {
    ok: true,
    route,
    request: {
      from,
      to,
      date: values.dato ?? today,
      time: values.tid ?? DEFAULT_TIME,
      vehicle: (values.kjoretoy ?? "personbil") as VehicleKind,
      fuel: (values.drivstoff ?? "fossil") as Fuel,
    },
  };
}

type PublicRule = { code: string; text: string; assumption: boolean };

export type PublicPrice = {
  /** Whole kroner, or null when NVDB has no tariff for this vehicle at this station. */
  kroner: number | null;
  rules: PublicRule[];
};

export type PublicScenario = { kroner: number; rules: PublicRule[] };

export type PublicPlace = { id: string; name: string; area: string };

export type PublicTollEstimate = {
  from: PublicPlace;
  to: PublicPlace;
  vehicle: VehicleKind;
  fuel: Fuel;
  takstgruppe: 1 | 2;
  departure: { date: string; time: string };
  arrival: { date: string; time: string };
  distanceM: number;
  durationMin: number;
  currency: "NOK";
  withAgreement: PublicScenario;
  withoutAgreement: PublicScenario;
  /** Kroner saved with tag and agreement on this trip (never negative). */
  savings: number;
  /** True when a passage has no tariff and is left out of the totals. */
  incomplete: boolean;
  passages: {
    station: {
      id: string;
      name: string;
      project: string;
      operator: string | null;
      /** [longitude, latitude], WGS 84. */
      position: [number, number];
    };
    passing: { date: string; time: string };
    dayOffset: number;
    withAgreement: PublicPrice;
    withoutAgreement: PublicPrice;
  }[];
  assumptions: readonly string[];
  source: TollSource;
};

export type TollSource = {
  label: "Eksempeldata";
  notice: string;
  stations: {
    source: string;
    licence: string;
    attribution: string;
    fetchedAt: string;
  };
  routes: { label: string; source: string; licence: string; fetchedAt: string };
};

export const TOLL_NOTICE =
  "Eksempeldata og estimat: rutene er beregnet én gang på forhånd, og takstene kommer fra NVDB. Prisen er ikke bindende og kan avvike fra bompengeselskapenes gjeldende priser.";

export function tollSource(): TollSource {
  return {
    label: "Eksempeldata",
    notice: TOLL_NOTICE,
    stations: {
      source: TOLL_STATIONS.source,
      licence: TOLL_STATIONS.licence,
      // NLOD requires the attribution wherever the stations are shown.
      attribution: TOLL_STATIONS.attribution,
      fetchedAt: TOLL_STATIONS.fetchedAt,
    },
    routes: {
      label: TOLL_ROUTES.label,
      source: TOLL_ROUTES.source,
      licence: TOLL_ROUTES.licence,
      fetchedAt: TOLL_ROUTES.fetchedAt,
    },
  };
}

function place(id: string): PublicPlace {
  const p = findPlace(TOLL_ROUTES, id);
  return { id, name: p?.name ?? id, area: p?.area ?? "" };
}

const rules = (list: ReadonlyArray<{ code: string; text: string; assumption: boolean }>) =>
  list.map(({ code, text, assumption }) => ({ code, text, assumption }));

const price = (line: PriceLine): PublicPrice => ({ kroner: line.kroner, rules: rules(line.rules) });
const scenario = (s: Scenario): PublicScenario => ({ kroner: s.kroner, rules: rules(s.rules) });

/** The engine's quote without internals (øre before rounding, rule parameters, route geometry). */
export function shapeQuote(request: TollRequest, quote: TripQuote): PublicTollEstimate {
  return {
    from: place(request.from),
    to: place(request.to),
    vehicle: request.vehicle,
    fuel: quote.fuel,
    takstgruppe: quote.takstgruppe,
    departure: quote.departure,
    arrival: quote.arrival,
    distanceM: quote.distanceM,
    durationMin: quote.durationMin,
    currency: "NOK",
    withAgreement: scenario(quote.withAgreement),
    withoutAgreement: scenario(quote.withoutAgreement),
    savings: quote.savings,
    incomplete: quote.incomplete,
    passages: quote.passages.map((p) => ({
      station: {
        id: p.station.id,
        name: p.station.name,
        project: p.station.project,
        operator: p.station.bps ?? null,
        position: [p.station.position[0], p.station.position[1]],
      },
      passing: p.passing,
      dayOffset: p.dayOffset,
      withAgreement: price(p.withAgreement),
      withoutAgreement: price(p.withoutAgreement),
    })),
    assumptions: GENERAL_ASSUMPTIONS,
    source: tollSource(),
  };
}
