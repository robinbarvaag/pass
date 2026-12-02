import { type Fuel, isLocalDate, isLocalTime, type VehicleKind } from "@autopass/toll-engine";
import type { TollCalculatorField, TollCalculatorValues } from "@autopass/ui";

// The calculator's state lives in the URL (P4): /bompengekalkulator?fra=…&til=…&dato=…&tid=…
// Short Norwegian names, the same in every language, so a shared link works everywhere.
export const CALC_PARAM = {
  from: "fra",
  to: "til",
  date: "dato",
  time: "tid",
  vehicle: "kjoretoy",
  fuel: "drivstoff",
  agreement: "avtale",
} as const satisfies Record<keyof TollCalculatorValues, string>;

const VEHICLES: readonly VehicleKind[] = ["personbil", "varebil", "tung"];
const FUELS: readonly Fuel[] = ["fossil", "el", "hydrogen", "hybrid"];

type Raw = Record<string, string | string[] | undefined>;

const one = (raw: Raw, key: string): string => {
  const v = raw[key];
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
};

export type CalcInput = {
  values: TollCalculatorValues;
  vehicle: VehicleKind;
  fuel: Fuel;
  /** True once the form has been sent (from or to is in the URL). */
  submitted: boolean;
};

/** Today and a sensible departure time in Norway, for an empty form. */
export function defaultDeparture(now = new Date()): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Oslo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return { date: parts, time: "07:30" };
}

export function readCalcParams(raw: Raw, fallback: { date: string; time: string }): CalcInput {
  const vehicleRaw = one(raw, CALC_PARAM.vehicle);
  const fuelRaw = one(raw, CALC_PARAM.fuel);
  const vehicle = (VEHICLES as readonly string[]).includes(vehicleRaw)
    ? (vehicleRaw as VehicleKind)
    : "personbil";
  const fuel = (FUELS as readonly string[]).includes(fuelRaw) ? (fuelRaw as Fuel) : "fossil";
  const from = one(raw, CALC_PARAM.from);
  const to = one(raw, CALC_PARAM.to);
  const submitted = CALC_PARAM.from in raw || CALC_PARAM.to in raw;

  return {
    values: {
      from,
      to,
      date: one(raw, CALC_PARAM.date) || fallback.date,
      time: one(raw, CALC_PARAM.time) || fallback.time,
      vehicle,
      fuel,
      agreement: one(raw, CALC_PARAM.agreement) === "ja",
    },
    vehicle,
    fuel,
    submitted,
  };
}

export type CalcErrorKey = "from" | "to" | "same" | "date" | "time";

/** Field → which message, for the fields that are wrong. */
export function validateCalc(
  values: TollCalculatorValues,
  knownPlace: (id: string) => boolean,
): Partial<Record<TollCalculatorField, CalcErrorKey>> {
  const errors: Partial<Record<TollCalculatorField, CalcErrorKey>> = {};
  if (!knownPlace(values.from)) errors.from = "from";
  if (!knownPlace(values.to)) errors.to = "to";
  else if (values.from === values.to) errors.to = "same";
  if (!isLocalDate(values.date)) errors.date = "date";
  if (!isLocalTime(values.time)) errors.time = "time";
  return errors;
}

/** A link that fills in the form, for examples and the «try these routes» list. */
export function calcHref(base: string, v: Partial<TollCalculatorValues>): string {
  const q = new URLSearchParams();
  if (v.from) q.set(CALC_PARAM.from, v.from);
  if (v.to) q.set(CALC_PARAM.to, v.to);
  if (v.date) q.set(CALC_PARAM.date, v.date);
  if (v.time) q.set(CALC_PARAM.time, v.time);
  if (v.vehicle) q.set(CALC_PARAM.vehicle, v.vehicle);
  if (v.fuel) q.set(CALC_PARAM.fuel, v.fuel);
  if (v.agreement) q.set(CALC_PARAM.agreement, "ja");
  return `${base}?${q.toString()}#resultat`;
}
