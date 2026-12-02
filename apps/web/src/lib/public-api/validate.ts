import { isLocale, LOCALES } from "@autopass/cms/languages";
import type { ParamError } from "./http";

// Small query-string validators. zod is not a dependency of apps/web, and the rules are few:
// every parameter is a short string, known by name, given at most once.

/** Longest value any parameter takes (place ids and engine ids are far shorter). */
export const MAX_VALUE_LENGTH = 64;

/** Returns an error text in bokmål, or null when the value is fine. */
export type Check = (value: string) => string | null;

export type ParamSpec = {
  check: Check;
  required?: boolean;
  /** Used when the parameter is left out. */
  fallback?: string;
};

export type QueryResult<K extends string> =
  | { ok: true; values: Partial<Record<K, string>> }
  | { ok: false; errors: ParamError[] };

export function oneOf(allowed: readonly string[]): Check {
  return (value) =>
    allowed.includes(value) ? null : `Ugyldig verdi. Gyldige verdier: ${allowed.join(", ")}.`;
}

export function matches(pattern: RegExp, message: string): Check {
  return (value) => (pattern.test(value) ? null : message);
}

/** Stable ids in Sanity and the engine: lower-case letters, digits and hyphens. */
export const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
export const FOUR_DIGITS = /^\d{4}$/;

export const langParam: ParamSpec = {
  check: (value) =>
    isLocale(value) ? null : `Ukjent språk. Gyldige verdier: ${LOCALES.join(", ")}.`,
  fallback: "nb",
};

/**
 * Reads exactly the parameters in `spec`. Unknown names, repeats, empty values and missing
 * required ones are errors, so a typo («postnr») is reported instead of silently ignored.
 */
export function readQuery<K extends string>(
  params: URLSearchParams,
  spec: Readonly<Record<K, ParamSpec>>,
): QueryResult<K> {
  const errors: ParamError[] = [];
  const known = new Set<string>(Object.keys(spec));
  const seen = new Set<string>();

  for (const name of params.keys()) {
    if (seen.has(name)) continue;
    seen.add(name);
    if (!known.has(name)) {
      errors.push({ parameter: name, detail: "Ukjent parameter." });
      continue;
    }
    const all = params.getAll(name);
    if (all.length > 1) {
      errors.push({ parameter: name, detail: "Parameteren er oppgitt mer enn én gang." });
    }
  }

  const values: Partial<Record<K, string>> = {};
  for (const name of Object.keys(spec) as K[]) {
    const rule = spec[name];
    const raw = params.get(name);
    if (raw === null) {
      if (rule.required) errors.push({ parameter: name, detail: "Parameteren mangler." });
      else if (rule.fallback !== undefined) values[name] = rule.fallback;
      continue;
    }
    if (params.getAll(name).length > 1) continue;
    const value = raw.trim();
    if (!value) {
      errors.push({ parameter: name, detail: "Parameteren har ingen verdi." });
      continue;
    }
    if (value.length > MAX_VALUE_LENGTH) {
      errors.push({
        parameter: name,
        detail: `Verdien er for lang (høyst ${MAX_VALUE_LENGTH} tegn).`,
      });
      continue;
    }
    const problem = rule.check(value);
    if (problem) errors.push({ parameter: name, detail: problem });
    else values[name] = value;
  }

  return errors.length ? { ok: false, errors } : { ok: true, values };
}
