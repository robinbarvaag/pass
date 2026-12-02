import type {
  HandoffPurpose,
  Question,
  ReasonCode,
  RouteResult,
  RoutingData,
  TaskId,
} from "@autopass/core/routing";
import { journeyPurpose, pickHandoff } from "@/flows/outcome-model";
import { type FlowContent, projectStationIds } from "@/flows/routing-data";
import { type FlowParams, PARAM, toParamValue, UNKNOWN, type Walk, walk } from "@/flows/state";
import { type ActorSummary, type PublicActor, summarizeActor } from "./content";
import type { ParamError } from "./http";
import {
  FOUR_DIGITS,
  ID_PATTERN,
  langParam,
  matches,
  oneOf,
  type ParamSpec,
  type QueryResult,
  readQuery,
} from "./validate";

// /api/v1/route: the site's own wizard engine over HTTP. The answers have the same names as the
// wizard's URL parameters (postnummer, kommune, avsender …), and walk() replays them through
// resolveActor exactly as the wizard does, so the API and the site can never disagree
// (AGENTS.md: routing only via resolveActor).

export const ROUTE_TASKS: readonly TaskId[] = [
  "finn-bps",
  "fritak",
  "faktura",
  "klage",
  "kontakt",
  "brikke",
];

const ID_MESSAGE = "Bruk en id med små bokstaver, tall og bindestrek.";

export const ROUTE_PARAMS = {
  task: { check: oneOf(ROUTE_TASKS), required: true },
  lang: langParam,
  // The wizard's names (PARAM and HEAVY_PARAM in flows/state.ts); a unit test keeps them equal.
  postnummer: { check: matches(FOUR_DIGITS, "Postnummeret må ha fire sifre.") },
  kommune: { check: matches(FOUR_DIGITS, "Kommunenummeret må ha fire sifre.") },
  avsender: { check: matches(ID_PATTERN, ID_MESSAGE) },
  avtale: { check: oneOf(["ja", "nei", UNKNOWN]) },
  utsteder: { check: matches(ID_PATTERN, ID_MESSAGE) },
  bomstasjon: { check: matches(ID_PATTERN, ID_MESSAGE) },
  fritak: { check: matches(ID_PATTERN, ID_MESSAGE) },
  kjoretoy: { check: oneOf(["norsk", "utenlandsk"]) },
  tung: { check: oneOf(["ja", "nei"]) },
} as const satisfies Record<string, ParamSpec>;

export type RouteParamName = keyof typeof ROUTE_PARAMS;

export function readRouteQuery(params: URLSearchParams): QueryResult<RouteParamName> {
  return readQuery(params, ROUTE_PARAMS);
}

/** The answers only: everything but task and lang, in the wizard's own names. */
export function answersOf(values: Partial<Record<RouteParamName, string>>): FlowParams {
  const answers: FlowParams = {};
  for (const [name, value] of Object.entries(values)) {
    if (name !== "task" && name !== "lang" && value !== undefined) answers[name] = value;
  }
  return answers;
}

/**
 * Runs the engine. An answer the engine does not accept for its question (an issuer that is
 * not an issuer, a station that does not exist) is a 400, like the wizard's «Velg ett av
 * alternativene». An answer to a question the engine never asks is ignored and not listed.
 */
export function runRoute(
  task: TaskId,
  answers: FlowParams,
  data: RoutingData,
  content: FlowContent | null,
): { ok: true; walk: Walk } | { ok: false; errors: ParamError[] } {
  const w = walk(task, answers, data);
  if (!w.invalid) return { ok: true, walk: w };
  const allowed = routeOptions(w, data, content).map((o) => o.value);
  return {
    ok: false,
    errors: [
      {
        parameter: PARAM[w.invalid],
        detail: allowed.length
          ? `Verdien ble ikke godtatt. Gyldige verdier: ${allowed.join(", ")}.`
          : "Verdien ble ikke godtatt.",
      },
    ],
  };
}

export type RouteOption = { value: string; label: string | null };

export type PublicAction = {
  /** The handoff purpose the site's card uses for this journey. */
  purpose: HandoffPurpose;
  /** The company's link for exactly this purpose, else its contact link, else its website. */
  url: string | null;
  /** The company's own text for the link, when it has one for this purpose. */
  label: string | null;
  whatYouNeed: string[];
};

export type PublicRouteResult =
  | {
      kind: "actor";
      reason: ReasonCode;
      handoff: HandoffPurpose;
      via: { postnummer?: string; kommune?: string; bomstasjon?: string } | null;
      /** The company's public details; only id, name and kind when it has no document yet. */
      actor: PublicActor;
      action: PublicAction | null;
    }
  | {
      kind: "choose";
      reason: "chooseIssuer" | "heavyVehicleTagRequired";
      handoff: HandoffPurpose;
      actors: ActorSummary[];
    }
  | { kind: "ask"; question: Question; parameter: string; options: RouteOption[] }
  | { kind: "none"; reason: string };

export type RouteAnswer = { question: Question; parameter: string; value: string };

export type PublicRoute = {
  task: TaskId;
  lang: string;
  answers: RouteAnswer[];
  heavyVehicle: boolean | null;
  result: PublicRouteResult;
  notice: string;
};

export const ROUTING_NOTICE =
  "Eksempeldata: kommuner, postnummer og bomstasjoner kommer fra prototypens demodata (Bring-postnummer og en forenklet tildeling til bompengeselskap), ikke fra et autoritativt register.";

function actorName(content: FlowContent | null, data: RoutingData, id: string): string {
  return content?.actors.find((a) => a.actorId === id)?.name ?? data.actors[id]?.name ?? id;
}

/** The engine's options as the values the API takes, with names where the site has them. */
export function routeOptions(
  w: Walk,
  data: RoutingData,
  content: FlowContent | null,
): RouteOption[] {
  if (w.result.kind !== "ask") return [];
  const { question, options } = w.result;
  const option = (value: string, label: string | null): RouteOption => ({ value, label });
  switch (question) {
    case "kommune":
      return options.map((nr) => option(nr, data.kommuner[nr]?.name ?? null));
    case "invoiceSender":
      return [
        ...options.map((id) => option(id, actorName(content, data, id))),
        option(UNKNOWN, null),
      ];
    case "issuer":
      return options.map((id) => option(id, actorName(content, data, id)));
    case "station": {
      // As in the wizard: for a fritak type, only the projects Sanity lists under that type.
      const fritakId = w.ctx.fritakType;
      const allowed =
        w.task === "fritak" && typeof fritakId === "string" && fritakId !== "unknown"
          ? new Set(projectStationIds(content, fritakId))
          : null;
      return options
        .filter((id) => !allowed || allowed.has(id))
        .map((id) => option(id, data.stations[id]?.name ?? null))
        .sort((a, b) => (a.label ?? a.value).localeCompare(b.label ?? b.value, "nb"));
    }
    case "fritakType":
      return [
        ...options.map((id) =>
          option(id, content?.fritakTypes.find((f) => f.fritakId === id)?.title ?? null),
        ),
        option(UNKNOWN, null),
      ];
    default:
      return options.map((o) => option(toParamValue(question, o), null));
  }
}

function viaOf(result: Extract<RouteResult, { kind: "actor" }>) {
  const via = result.via;
  if (!via) return null;
  return {
    ...(via.postcode ? { postnummer: via.postcode } : {}),
    ...(via.kommunenr ? { kommune: via.kommunenr } : {}),
    ...(via.stationId ? { bomstasjon: via.stationId } : {}),
  };
}

function bareActor(id: string, content: FlowContent | null, data: RoutingData): PublicActor {
  return {
    id,
    name: actorName(content, data, id),
    kind: data.actors[id]?.kind ?? "bps",
    url: null,
    phone: null,
    email: null,
    openingHours: null,
    note: null,
    logo: null,
    reviewedAt: null,
    handoffs: [],
  };
}

/** The card's button, with the same choice of handoff as «Ditt kort» (outcome-model.ts). */
export function actionOf(actor: PublicActor | null, w: Walk): PublicAction | null {
  if (w.result.kind !== "actor") return null;
  const purpose = journeyPurpose(w.task, w.result);
  if (!actor) return { purpose, url: null, label: null, whatYouNeed: [] };
  const handoffs = actor.handoffs.map((h) => ({
    purpose: h.purpose,
    fritakId: h.fritakType,
    label: h.label,
    url: h.url,
    whatYouNeed: h.whatYouNeed.map((text) => ({ text })),
  }));
  const exact = pickHandoff({ handoffs }, purpose, w.ctx);
  const contact = exact ? null : pickHandoff({ handoffs }, "kontakt", w.ctx);
  return {
    purpose,
    url: exact?.url ?? contact?.url ?? actor.url,
    label: exact?.label ?? null,
    whatYouNeed: (exact?.whatYouNeed ?? []).flatMap((i) => (i.text ? [i.text] : [])),
  };
}

/** The whole /route response. `actor` is the chosen company's public details, when loaded. */
export function shapeRoute(
  w: Walk,
  lang: string,
  data: RoutingData,
  content: FlowContent | null,
  actor: PublicActor | null,
): PublicRoute {
  const { result } = w;
  let shaped: PublicRouteResult;
  switch (result.kind) {
    case "actor":
      shaped = {
        kind: "actor",
        reason: result.reason,
        handoff: result.handoff,
        via: viaOf(result),
        actor: actor ?? bareActor(result.actor, content, data),
        action: actionOf(actor, w),
      };
      break;
    case "choose":
      shaped = {
        kind: "choose",
        reason: result.reason,
        handoff: result.handoff,
        actors: result.actors.map((id) =>
          summarizeActor(
            id,
            content?.actors.find((a) => a.actorId === id),
            actorName(content, data, id),
          ),
        ),
      };
      break;
    case "ask":
      shaped = {
        kind: "ask",
        question: result.question,
        parameter: PARAM[result.question],
        options: routeOptions(w, data, content),
      };
      break;
    case "none":
      shaped = { kind: "none", reason: result.reason };
      break;
  }
  return {
    task: w.task,
    lang,
    answers: w.steps.map((s) => ({ question: s.question, parameter: s.param, value: s.value })),
    heavyVehicle: w.heavy ?? null,
    result: shaped,
    notice: ROUTING_NOTICE,
  };
}
