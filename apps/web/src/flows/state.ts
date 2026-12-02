// Wizard state lives in the query string (GET forms), so every step works without JavaScript and
// nothing is stored (P4, P5). walk() replays the answers through resolveActor one question at a
// time, which gives the trail for the step counter and the back links.
import {
  type NoneReason,
  type Question,
  type RouteContext,
  type RouteResult,
  type RoutingData,
  resolveActor,
  type TaskId,
} from "@autopass/core/routing";

export const PARAM: Record<Question, string> = {
  postcode: "postnummer",
  kommune: "kommune",
  invoiceSender: "avsender",
  hasAgreement: "avtale",
  issuer: "utsteder",
  station: "bomstasjon",
  fritakType: "fritak",
  vehicleOrigin: "kjoretoy",
};

/** Optional filter, not a question the engine asks: «tungt kjøretøy over 3,5 tonn». */
export const HEAVY_PARAM = "tung";
export const UNKNOWN = "vet-ikke";
/**
 * Hidden field in every step form, naming the question it answers. An unchecked radio group or
 * an empty field sends nothing, so without it «Neste» with no answer would reload the same step
 * without saying what is wrong (WCAG 3.3.1). Never carried on to later steps.
 */
export const SUBMITTED_PARAM = "sendt";

const ENGINE_TASKS: readonly TaskId[] = [
  "finn-bps",
  "fritak",
  "faktura",
  "klage",
  "kontakt",
  "brikke",
];

export function isEngineTask(value: unknown): value is TaskId {
  return typeof value === "string" && (ENGINE_TASKS as readonly string[]).includes(value);
}

/** Typical number of steps including the result, so the first step can say «Steg 1 av 2». */
const EXPECTED_STEPS: Record<TaskId, number> = {
  "finn-bps": 2,
  fritak: 3,
  faktura: 2,
  klage: 3,
  kontakt: 3,
  brikke: 1,
};

export type FlowParams = Record<string, string>;

/** First value of each search param, trimmed and capped. Unknown keys are kept but never used. */
export function readParams(raw: Record<string, string | string[] | undefined>): FlowParams {
  const out: FlowParams = {};
  for (const [key, value] of Object.entries(raw)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string" && first.trim()) out[key] = first.trim().slice(0, 64);
  }
  return out;
}

/** Engine option value → URL value («yes» → «ja»). */
export function toParamValue(question: Question, option: string): string {
  if (question === "hasAgreement") {
    return option === "yes" ? "ja" : option === "no" ? "nei" : UNKNOWN;
  }
  if (question === "vehicleOrigin") return option === "foreign" ? "utenlandsk" : "norsk";
  return option;
}

function applyAnswer(ctx: RouteContext, question: Question, raw: string): RouteContext | null {
  switch (question) {
    case "postcode":
      return { ...ctx, postcode: raw };
    case "kommune":
      return /^\d{4}$/.test(raw) ? { ...ctx, kommunenr: raw } : null;
    case "invoiceSender":
      return { ...ctx, invoiceSender: raw === UNKNOWN ? "unknown" : raw };
    case "hasAgreement": {
      const value = { ja: true, nei: false, [UNKNOWN]: "unknown" as const }[raw];
      return value === undefined ? null : { ...ctx, hasAgreement: value };
    }
    case "issuer":
      return { ...ctx, issuer: raw };
    case "station":
      return { ...ctx, stationId: raw };
    case "fritakType":
      return { ...ctx, fritakType: raw === UNKNOWN ? "unknown" : raw };
    case "vehicleOrigin":
      return raw === "norsk" || raw === "utenlandsk"
        ? { ...ctx, vehicleOrigin: raw === "norsk" ? "no" : "foreign" }
        : null;
  }
}

export type TrailStep = { question: Question; param: string; value: string };

export type Walk = {
  task: TaskId;
  steps: TrailStep[];
  result: RouteResult;
  ctx: RouteContext;
  /** The answer to this question was not accepted; ask again with an error. */
  invalid?: Question;
  heavy?: boolean;
};

export function walk(task: TaskId, params: FlowParams, data: RoutingData): Walk {
  const heavyRaw = params[HEAVY_PARAM];
  const heavy = heavyRaw === "ja" ? true : heavyRaw === "nei" ? false : undefined;
  let ctx: RouteContext = { task, ...(heavy === undefined ? {} : { heavyVehicle: heavy }) };
  const steps: TrailStep[] = [];
  const done = (result: RouteResult, invalid?: Question): Walk => ({
    task,
    steps,
    result,
    ctx,
    ...(invalid ? { invalid } : {}),
    ...(heavy === undefined ? {} : { heavy }),
  });

  // Every question is answered at most once, so the loop ends after at most |Question| rounds.
  for (;;) {
    const result = resolveActor(ctx, data);
    if (result.kind !== "ask") return done(result);
    const param = PARAM[result.question];
    const raw = params[param];
    if (raw === undefined) {
      return params[SUBMITTED_PARAM] === param ? done(result, result.question) : done(result);
    }

    if (steps.some((s) => s.question === result.question)) {
      // Asked again: the engine did not accept the answer. Drop it so the form starts clean.
      const at = steps.findIndex((s) => s.question === result.question);
      steps.splice(at);
      return done(result, result.question);
    }
    const next = applyAnswer(ctx, result.question, raw);
    if (!next) return done(result, result.question);
    steps.push({ question: result.question, param, value: raw });
    ctx = next;
  }
}

/** Engine «none» reasons that are a wrong postcode, not a dead end: ask again with the reason. */
const POSTCODE_ERRORS = ["invalidPostcode", "unknownPostcode", "poBox"] as const;
export type PostcodeError = (typeof POSTCODE_ERRORS)[number];

export function isPostcodeError(reason: NoneReason): reason is PostcodeError {
  return (POSTCODE_ERRORS as readonly NoneReason[]).includes(reason);
}

/**
 * The step comes back with an error message: an answer was missing or not accepted. The page
 * title then starts with «Feil:» (errorTitle in strings.ts), so it is heard first (WCAG 3.3.1).
 */
export function hasInputError(w: Walk): boolean {
  if (w.invalid) return true;
  return w.result.kind === "none" && isPostcodeError(w.result.reason);
}

export function stepNumbers(w: Walk): { current: number; total: number } {
  const current = w.steps.length + 1;
  if (w.result.kind === "ask")
    return { current, total: Math.max(EXPECTED_STEPS[w.task], current + 1) };
  return { current, total: current };
}

/** Query-string pairs for the answers so far (plus the heavy-vehicle filter). */
export function carryOf(steps: readonly TrailStep[], heavy?: boolean): Record<string, string> {
  const carry: Record<string, string> = {};
  for (const s of steps) carry[s.param] = s.value;
  if (heavy !== undefined) carry[HEAVY_PARAM] = heavy ? "ja" : "nei";
  return carry;
}

export function hrefWith(base: string, carry: Record<string, string>): string {
  const query = new URLSearchParams(carry).toString();
  return query ? `${base}?${query}` : base;
}

/** One step back: the same answers without the last one. */
export function backHref(w: Walk, base: string, first: string): string {
  if (!w.steps.length) return first;
  return hrefWith(base, carryOf(w.steps.slice(0, -1), w.heavy));
}
