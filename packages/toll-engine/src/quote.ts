import { type MatchOptions, matchStations } from "./match";
import {
  AGREEMENT_DISCOUNT,
  type AppliedRule,
  RULE_SUMMARY,
  type RuleCode,
  rule,
  ZERO_EMISSION_SHARE,
} from "./rules";
import { fromMinutes, inWindow, isoWeekday, toMinutes } from "./time";
import type {
  Fuel,
  LocalDateTime,
  Route,
  Takstgruppe,
  TimeWindow,
  TollStation,
  Trip,
  VehicleKind,
} from "./types";

/** Used for passing times when the route has no driving time. */
export const DEFAULT_SPEED_KMH = 60;

/** Personbil and varebil up to 3.5 t are takstgruppe 1; trucks and buses over 3.5 t group 2. */
export function takstgruppeFor(vehicle: VehicleKind): Takstgruppe {
  return vehicle === "tung" ? 2 : 1;
}

export type PriceLine = {
  /** Whole kroner, or null when NVDB has no tariff for this vehicle. */
  kroner: number | null;
  /** Øre before rounding, after every rule. */
  exactOre: number | null;
  rules: AppliedRule[];
};

export type PassageQuote = {
  station: TollStation;
  alongM: number;
  /** Estimated passing time, local. */
  passing: LocalDateTime;
  /** Days after the departure date (a drive past midnight). */
  dayOffset: number;
  withAgreement: PriceLine;
  withoutAgreement: PriceLine;
};

export type RuleSummary = { code: RuleCode; text: string; assumption: boolean };

export type Scenario = {
  kroner: number;
  /** Every rule used at least once, in a stable order, for «Slik regnet vi». */
  rules: RuleSummary[];
};

export type TripQuote = {
  takstgruppe: Takstgruppe;
  fuel: Fuel;
  departure: LocalDateTime;
  arrival: LocalDateTime;
  distanceM: number;
  durationMin: number;
  passages: PassageQuote[];
  withAgreement: Scenario;
  withoutAgreement: Scenario;
  /** Kroner saved with tag and agreement on this trip (never negative). */
  savings: number;
  /** True when at least one passage has no tariff and is left out of the totals. */
  incomplete: boolean;
};

/** Assumptions that hold for every quote; listed under «Slik regnet vi». */
export const GENERAL_ASSUMPTIONS = [
  "Rushtid gjelder mandag til fredag. Helligdager er ikke tatt med.",
  "Passeringstidene er beregnet ut fra kjøretiden for ruten, uten kø og pauser.",
  "Månedstak og andre passeringstak er ikke regnet med.",
  "Takstene er hentet fra NVDB og kan avvike fra bompengeselskapenes gjeldende priser.",
] as const;

export type QuoteInput = {
  route: Route;
  stations: readonly TollStation[];
  trip: Trip;
  match?: MatchOptions;
};

/** The whole calculation: which stations, when, and what they cost with and without agreement. */
export function quoteTrip({ route, stations, trip, match }: QuoteInput): TripQuote {
  const takstgruppe = takstgruppeFor(trip.vehicle);
  const start = toMinutes(trip.departure);
  const durationMin =
    route.durationS !== undefined
      ? route.durationS / 60
      : route.distanceM / ((DEFAULT_SPEED_KMH * 1000) / 60);
  const minutesAt = (alongM: number) =>
    start + (route.distanceM > 0 ? (alongM / route.distanceM) * durationMin : 0);

  const hits = matchStations(route, stations, match);
  const timed = hits.map((hit) => {
    const at = minutesAt(hit.alongM);
    return { hit, at: Math.round(at), passing: fromMinutes(at) };
  });

  const priced = (agreement: boolean) =>
    applyHourRule(
      timed.map(({ hit, at, passing }) => ({
        station: hit.station,
        at,
        passing,
        ...priceOne(hit.station, { takstgruppe, fuel: trip.fuel, agreement, passing }),
      })),
      agreement,
    );

  const withA = priced(true);
  const withoutA = priced(false);
  const startDay = toMinutes({ date: trip.departure.date, time: "00:00" });

  const passages: PassageQuote[] = timed.map(({ hit, at, passing }, i) => ({
    station: hit.station,
    alongM: Math.round(hit.alongM),
    passing,
    dayOffset: Math.floor((at - startDay) / 1440),
    withAgreement: line(withA[i]),
    withoutAgreement: line(withoutA[i]),
  }));

  const withAgreement = scenario(passages.map((p) => p.withAgreement));
  const withoutAgreement = scenario(passages.map((p) => p.withoutAgreement));

  return {
    takstgruppe,
    fuel: trip.fuel,
    departure: trip.departure,
    arrival: fromMinutes(start + durationMin),
    distanceM: Math.round(route.distanceM),
    durationMin: Math.round(durationMin),
    passages,
    withAgreement,
    withoutAgreement,
    savings: Math.max(0, withoutAgreement.kroner - withAgreement.kroner),
    incomplete: passages.some((p) => p.withAgreement.kroner === null),
  };
}

// --- one passage ---------------------------------------------------------------------------

type PriceContext = {
  takstgruppe: Takstgruppe;
  fuel: Fuel;
  agreement: boolean;
  passing: LocalDateTime;
};

type Priced = { ore: number | null; rules: AppliedRule[] };

const toOre = (kroner: number) => Math.round(kroner * 100);

function activeRushWindow(station: TollStation, passing: LocalDateTime): TimeWindow | undefined {
  if (isoWeekday(passing.date) > 5) return undefined;
  return station.rushWindows?.find((w) => inWindow(passing.time, w));
}

/** Base tariff → rush hour → zero-emission → agreement discount, for one station. */
export function priceOne(station: TollStation, ctx: PriceContext): Priced {
  const { takstgruppe, fuel, agreement } = ctx;
  const key = takstgruppe === 1 ? "small" : "large";
  const base = station.tariffs[key];
  if (base === undefined)
    return { ore: null, rules: [rule.tariffMissing(station.name, takstgruppe)] };

  const rules: AppliedRule[] = [rule.base(station.name, takstgruppe, toOre(base))];
  let ore = toOre(base);

  const window = activeRushWindow(station, ctx.passing);
  const rushTariff = station.rushTariffs?.[key];
  const isRush = window !== undefined && rushTariff !== undefined;
  if (isRush) {
    rules.push(rule.rush(window.from, window.to, ore, toOre(rushTariff)));
    ore = toOre(rushTariff);
  }

  const zeroEmission = fuel === "el" || fuel === "hydrogen";
  if (fuel === "hybrid") rules.push(rule.hybridAsFossil());

  if (zeroEmission && takstgruppe === 2) {
    rules.push(rule.zeroEmissionHeavy(fuel));
  } else if (zeroEmission && !agreement) {
    rules.push(rule.zeroEmissionNeedsAgreement(fuel));
  } else if (zeroEmission) {
    // The zero-emission price is the price with agreement; the 20 % does not come on top.
    const own = isRush ? station.rushTariffs?.smallZeroEmission : station.tariffs.smallZeroEmission;
    if (own !== undefined) {
      ore = toOre(own);
      rules.push(rule.zeroEmissionTariff(fuel, ore));
    } else {
      ore = Math.round(ore * ZERO_EMISSION_SHARE);
      rules.push(rule.zeroEmission(fuel, ore));
    }
    return { ore, rules };
  }

  if (agreement && takstgruppe === 1) {
    const after = Math.round(ore * (1 - AGREEMENT_DISCOUNT));
    rules.push(rule.agreementDiscount(ore, after));
    ore = after;
  } else if (agreement && takstgruppe === 2) {
    rules.push(rule.noDiscountHeavy());
  }
  return { ore, rules };
}

// --- timesregel ------------------------------------------------------------------------------

type Timed = Priced & { station: TollStation; at: number; passing: LocalDateTime };

/**
 * Within a project's hour-rule window only one passage is paid: the first one (`first`), or the
 * dearest one, paying the difference as it rises (`max`). The window opens at the first paid
 * passage. Without agreement the rule does not apply; the passage says so.
 */
export function applyHourRule(passages: Timed[], agreement: boolean): Priced[] {
  const open = new Map<string, { start: number; maxOre: number; name: string; time: string }>();

  return passages.map((p) => {
    const hr = p.station.hourRule;
    if (!hr || p.ore === null) return { ore: p.ore, rules: p.rules };

    const current = open.get(hr.group);
    const inside = current !== undefined && p.at - current.start < hr.minutes;
    if (!inside) {
      open.set(hr.group, {
        start: p.at,
        maxOre: p.ore,
        name: p.station.name,
        time: p.passing.time,
      });
      return { ore: p.ore, rules: p.rules };
    }
    if (!agreement) {
      return { ore: p.ore, rules: [...p.rules, rule.hourRuleNeedsAgreement(hr.minutes)] };
    }
    if (hr.kind === "max" && p.ore > current.maxOre) {
      const difference = p.ore - current.maxOre;
      current.maxOre = p.ore;
      return {
        ore: difference,
        rules: [...p.rules, rule.hourRuleDifference(current.name, hr.minutes, difference)],
      };
    }
    return {
      ore: 0,
      rules: [...p.rules, rule.hourRuleFree(current.name, current.time, hr.minutes)],
    };
  });
}

// --- totals ----------------------------------------------------------------------------------

function line(priced: Priced | undefined): PriceLine {
  const ore = priced?.ore ?? null;
  return {
    kroner: ore === null ? null : Math.round(ore / 100),
    exactOre: ore,
    rules: priced?.rules ?? [],
  };
}

const ORDER: RuleCode[] = [
  "BASE_TARIFF",
  "RUSH_HOUR",
  "ZERO_EMISSION_TARIFF",
  "ZERO_EMISSION",
  "ZERO_EMISSION_NEEDS_AGREEMENT",
  "ZERO_EMISSION_HEAVY",
  "HYBRID_AS_FOSSIL",
  "AGREEMENT_DISCOUNT",
  "NO_DISCOUNT_HEAVY",
  "HOUR_RULE_FREE",
  "HOUR_RULE_DIFFERENCE",
  "HOUR_RULE_NEEDS_AGREEMENT",
  "TARIFF_MISSING",
  "ROUNDING",
];

function scenario(lines: PriceLine[]): Scenario {
  const kroner = lines.reduce((sum, l) => sum + (l.kroner ?? 0), 0);
  const used = new Map<RuleCode, boolean>();
  for (const l of lines)
    for (const r of l.rules) used.set(r.code, used.get(r.code) || r.assumption);
  if (lines.length) used.set("ROUNDING", false);
  const rules = ORDER.filter((code) => used.has(code)).map((code) => ({
    code,
    text: RULE_SUMMARY[code],
    assumption: used.get(code) ?? false,
  }));
  return { kroner, rules };
}
