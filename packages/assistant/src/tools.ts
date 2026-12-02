// The assistant's tools (PLAN §6.9). Our route handler runs them, never the browser and never the
// model provider. Routing is resolveActor only (AGENTS.md); toll estimates are our own engine on
// our own fixtures, never an existing toll API. Every input is validated before it runs: with
// eager input streaming the API no longer validates tool input for us.
import type Anthropic from "@anthropic-ai/sdk";
import {
  type HandoffPurpose,
  type Question,
  type RouteContext,
  type RoutingData,
  resolveActor,
  type TaskId,
} from "@autopass/core/routing";
import {
  type Fuel,
  findRoute,
  isLocalDate,
  isLocalTime,
  quoteTrip,
  type RoutesFixture,
  type StationsFixture,
  type VehicleKind,
} from "@autopass/toll-engine";
import routesJson from "@autopass/toll-engine/fixtures/routes.json";
import stationsJson from "@autopass/toll-engine/fixtures/stations.json";
import { z } from "zod";
import type { AssistantCard, FlowCardData } from "./protocol";
import { type ServerStrings, serverStrings } from "./strings";

const ROUTES = routesJson as unknown as RoutesFixture;
const STATIONS = stationsJson as unknown as StationsFixture;

export const TASKS = ["finn-bps", "fritak", "faktura", "klage", "kontakt", "brikke"] as const;
const VEHICLES = ["personbil", "varebil", "tung"] as const;
const FUELS = ["fossil", "el", "hydrogen", "hybrid"] as const;

/** A company as the site shows it: from Sanity, for the handoff purpose the engine chose. */
export type ActorContact = {
  actorId: string;
  name: string;
  /** Designsystemet colour key (data-color). */
  color?: string | undefined;
  logo?: string | undefined;
  website?: string | undefined;
  phone?: string | undefined;
  email?: string | undefined;
  openingHours?: string | undefined;
  note?: string | undefined;
  /** The company's own page for this purpose («Søk fritak hos Ferde»). */
  handoff?: { url: string; label?: string | undefined } | undefined;
};

export type FlowPrefill = Partial<Record<Question, string>>;

export type CalculatorQuery = {
  from: string;
  to: string;
  date: string;
  time: string;
  vehicle: VehicleKind;
  fuel: Fuel;
  agreement: boolean;
};

/** What the tools need from the site. The web app implements it with Sanity and its URL rules. */
export type AssistantPorts = {
  routing: RoutingData;
  actor(actorId: string, purpose: HandoffPurpose): Promise<ActorContact | null>;
  /** The wizard for a task with answers filled in (engine values: «yes», «unknown», ids). */
  flowHref(task: TaskId, prefill: FlowPrefill): string | null;
  flowTitle(task: TaskId): string | null;
  calculatorHref(query: CalculatorQuery): string;
  /** Today in Norway, «YYYY-MM-DD». */
  today(): string;
};

export type ToolOutcome = {
  /** JSON for the model. */
  result: string;
  isError?: boolean;
  cards: AssistantCard[];
};

// --- Input schemas (validated in code; the JSON Schema below tells the model the same) -------

const postcode = z.string().regex(/^\d{4}$/);
const answer = z.enum(["yes", "no", "unknown"]);

const routeInput = z
  .object({
    task: z.enum(TASKS),
    postcode: postcode.optional(),
    invoice_sender: z.string().max(40).optional(),
    has_agreement: answer.optional(),
    issuer: z.string().max(40).optional(),
    vehicle_origin: z.enum(["no", "foreign"]).optional(),
    heavy_vehicle: z.boolean().optional(),
    fritak_type: z.string().max(60).optional(),
  })
  .strict();

export const resolveActorInput = routeInput;
export const startFlowInput = z
  .object({ flow_id: z.enum(TASKS), prefill: routeInput.omit({ task: true }).optional() })
  .strict();
export const estimateTollInput = z
  .object({
    from: z.string().min(2).max(60),
    to: z.string().min(2).max(60),
    vehicle: z.enum(VEHICLES).optional(),
    fuel: z.enum(FUELS).optional(),
    agreement: z.boolean().optional(),
    date: z.string().optional(),
    time: z.string().optional(),
  })
  .strict();

type RouteInput = z.infer<typeof routeInput>;

// --- Tool definitions -------------------------------------------------------------------------

/** Tool definitions for the model. Deterministic for the same routing data (cache-friendly). */
export function toolDefinitions(routing: RoutingData): Anthropic.Beta.BetaTool[] {
  const actorIds = Object.keys(routing.actors).sort();
  const issuers = actorIds.filter((id) => routing.actors[id]?.kind === "issuer");
  const fritakTypes = Object.keys(routing.fritakTypes).sort();
  const routeProps = {
    postcode: {
      type: "string",
      description: "Four-digit Norwegian postcode where the person lives.",
    },
    invoice_sender: {
      type: "string",
      enum: [...actorIds, "unknown"],
      description: "The company named on the invoice letterhead, or unknown.",
    },
    has_agreement: {
      type: "string",
      enum: ["yes", "no", "unknown"],
      description: "Whether the person has a toll tag (brikke) with an agreement.",
    },
    issuer: { type: "string", enum: issuers, description: "Their tag issuer, if they have one." },
    vehicle_origin: { type: "string", enum: ["no", "foreign"] },
    heavy_vehicle: { type: "boolean", description: "Vehicle over 3.5 tonnes." },
    fritak_type: { type: "string", enum: [...fritakTypes, "unknown"] },
  } as const;

  return [
    {
      name: "resolve_actor",
      description:
        "Finds which company the person must contact, using the official routing engine. Use it whenever the answer depends on who to contact (invoice, complaint, exemption, agreement, contact). Pass only facts the person has stated. If the engine needs one more answer, the result says which question to ask. The result is shown to the person as a company card, so do not repeat contact details at length.",
      eager_input_streaming: true,
      input_schema: {
        type: "object",
        properties: {
          task: {
            type: "string",
            enum: [...TASKS],
            description:
              "finn-bps: which toll company covers where I live. fritak: exemption. faktura: I got an invoice. klage: complaint. kontakt: who to contact. brikke: get a tag and agreement.",
          },
          ...routeProps,
        },
        required: ["task"],
        additionalProperties: false,
      },
    },
    {
      name: "start_flow",
      description:
        "Gives the person a link into the step-by-step guide (veiviser) for a task, with what they have already told you filled in. Use it when the person should answer a few more questions themselves, or wants to do the task now.",
      eager_input_streaming: true,
      input_schema: {
        type: "object",
        properties: {
          flow_id: { type: "string", enum: [...TASKS] },
          prefill: { type: "object", properties: routeProps, additionalProperties: false },
        },
        required: ["flow_id"],
        additionalProperties: false,
      },
    },
    {
      name: "estimate_toll",
      description: `Estimates the toll cost of a trip with our own toll calculator, with and without a tag and agreement. The prototype only knows these places: ${ROUTES.places.map((p) => `${p.id} (${p.name})`).join(", ")}. Only some pairs have a route; the result says when a trip is not supported.`,
      eager_input_streaming: true,
      input_schema: {
        type: "object",
        properties: {
          from: { type: "string", description: "Place id or name." },
          to: { type: "string", description: "Place id or name." },
          vehicle: { type: "string", enum: [...VEHICLES] },
          fuel: { type: "string", enum: [...FUELS] },
          agreement: { type: "boolean" },
          date: { type: "string", description: "YYYY-MM-DD, local time. Default today." },
          time: { type: "string", description: "HH:MM, local time. Default 07:30." },
        },
        required: ["from", "to"],
        additionalProperties: false,
      },
    },
  ];
}

// --- Execution --------------------------------------------------------------------------------

function contextOf(input: RouteInput & { task: TaskId }): RouteContext {
  const yesNo = (v: "yes" | "no" | "unknown") => (v === "unknown" ? "unknown" : v === "yes");
  return {
    task: input.task,
    ...(input.postcode ? { postcode: input.postcode } : {}),
    ...(input.invoice_sender ? { invoiceSender: input.invoice_sender } : {}),
    ...(input.has_agreement ? { hasAgreement: yesNo(input.has_agreement) } : {}),
    ...(input.issuer ? { issuer: input.issuer } : {}),
    ...(input.vehicle_origin ? { vehicleOrigin: input.vehicle_origin } : {}),
    ...(input.heavy_vehicle === undefined ? {} : { heavyVehicle: input.heavy_vehicle }),
    ...(input.fritak_type ? { fritakType: input.fritak_type } : {}),
  };
}

function prefillOf(input: Omit<RouteInput, "task">): FlowPrefill {
  const prefill: FlowPrefill = {};
  if (input.postcode) prefill.postcode = input.postcode;
  if (input.invoice_sender) prefill.invoiceSender = input.invoice_sender;
  if (input.has_agreement) prefill.hasAgreement = input.has_agreement;
  if (input.issuer) prefill.issuer = input.issuer;
  if (input.vehicle_origin) prefill.vehicleOrigin = input.vehicle_origin;
  if (input.fritak_type) prefill.fritakType = input.fritak_type;
  return prefill;
}

function describePrefill(prefill: FlowPrefill, routing: RoutingData, s: ServerStrings): string[] {
  const name = (id: string) => (id === "unknown" ? s.unknown : (routing.actors[id]?.name ?? id));
  const yn = (v: string) => (v === "yes" ? s.yes : v === "no" ? s.no : s.unknown);
  const lines: string[] = [];
  for (const [q, v] of Object.entries(prefill) as [Question, string][]) {
    const value =
      q === "invoiceSender" || q === "issuer"
        ? name(v)
        : q === "hasAgreement"
          ? yn(v)
          : q === "vehicleOrigin"
            ? v === "foreign"
              ? s.foreign
              : s.norwegian
            : v;
    lines.push(`${s.prefill[q]}: ${value}`);
  }
  return lines;
}

function flowCard(
  ports: AssistantPorts,
  task: TaskId,
  prefill: FlowPrefill,
  s: ServerStrings,
): FlowCardData | null {
  const href = ports.flowHref(task, prefill);
  if (!href) return null;
  return {
    kind: "flow",
    flowId: task,
    title: ports.flowTitle(task) ?? task,
    href,
    prefilled: describePrefill(prefill, ports.routing, s),
  };
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

async function runResolveActor(
  input: RouteInput,
  ports: AssistantPorts,
  s: ServerStrings,
): Promise<ToolOutcome> {
  const ctx = contextOf(input);
  const result = resolveActor(ctx, ports.routing);
  const { task: _task, ...rest } = input;
  const prefill = prefillOf(rest);

  if (result.kind === "actor") {
    const contact = await ports.actor(result.actor, result.handoff);
    const name = contact?.name ?? ports.routing.actors[result.actor]?.name ?? result.actor;
    const via = result.via?.postcode;
    const reason = s.reason(result.reason, name, via);
    const actionUrl = contact?.handoff?.url ?? contact?.website;
    const card: AssistantCard = {
      kind: "actor",
      actorId: result.actor,
      name,
      color: contact?.color ?? "accent",
      ...(contact?.logo ? { logo: contact.logo } : {}),
      reason,
      ...(actionUrl
        ? {
            action: {
              href: actionUrl,
              label: contact?.handoff?.label ?? s.goTo(result.handoff, name),
              destination: hostOf(actionUrl),
            },
          }
        : {}),
      ...(contact?.phone ? { phone: contact.phone } : {}),
      ...(contact?.website ? { website: contact.website } : {}),
      ...(() => {
        const href = ports.flowHref(input.task, prefill);
        return href ? { wrongCompanyHref: href } : {};
      })(),
    };
    return {
      cards: [card],
      result: JSON.stringify({
        result: "company_found",
        company: name,
        reason,
        handoff_purpose: result.handoff,
        company_page: actionUrl,
        phone: contact?.phone,
        email: contact?.email,
        opening_hours: contact?.openingHours,
        note: contact?.note,
        shown_to_user: "A company card with the reason and a button to the company page.",
      }),
    };
  }

  if (result.kind === "ask") {
    const card = flowCard(ports, input.task, prefill, s);
    return {
      cards: card ? [card] : [],
      result: JSON.stringify({
        result: "needs_answer",
        question: result.question,
        options: result.options.slice(0, 15).map((o) => ports.routing.actors[o]?.name ?? o),
        guide_url: card?.href,
        shown_to_user: card
          ? "A link to the step-by-step guide with known answers filled in."
          : null,
        instruction:
          "Ask the person this one question in plain words, or let them use the guide. Do not guess.",
      }),
    };
  }

  if (result.kind === "choose") {
    const card = flowCard(ports, input.task, prefill, s);
    return {
      cards: card ? [card] : [],
      result: JSON.stringify({
        result: "choose_company",
        companies: result.actors.map((id) => ports.routing.actors[id]?.name ?? id),
        reason: result.reason,
        guide_url: card?.href,
      }),
    };
  }

  return { cards: [], result: JSON.stringify({ result: "no_company", reason: result.reason }) };
}

const normalizePlace = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/ø/g, "o")
    .replace(/æ/g, "ae")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** A place in the fixture by id, name or the start of its name («Bergen lufthavn», «Flesland»). */
export function findPlaceId(raw: string): string | null {
  const q = normalizePlace(raw);
  if (!q) return null;
  const places = ROUTES.places.map((p) => ({
    id: p.id,
    words: normalizePlace(`${p.id} ${p.name}`),
  }));
  const exact = places.find((p) => normalizePlace(p.id) === q || p.words.endsWith(` ${q}`));
  if (exact) return exact.id;
  const all = places.filter((p) => q.split(" ").every((w) => p.words.split(" ").includes(w)));
  // «Bergen» alone matches both Bergen places: prefer the centre.
  return (all.find((p) => p.id.endsWith("sentrum")) ?? all[0])?.id ?? null;
}

function runEstimateToll(
  input: z.infer<typeof estimateTollInput>,
  ports: AssistantPorts,
  s: ServerStrings,
): ToolOutcome {
  const vehicle: VehicleKind = input.vehicle ?? "personbil";
  const fuel: Fuel = input.fuel ?? "fossil";
  const date = input.date && isLocalDate(input.date) ? input.date : ports.today();
  const time = input.time && isLocalTime(input.time) ? input.time : "07:30";
  const from = findPlaceId(input.from);
  const to = findPlaceId(input.to);
  const calculator = ports.calculatorHref({
    from: from ?? "",
    to: to ?? "",
    date,
    time,
    vehicle,
    fuel,
    agreement: input.agreement ?? false,
  });
  const route = from && to ? findRoute(ROUTES, from, to) : undefined;
  if (!from || !to || !route) {
    const pairs = ROUTES.routes
      .filter((r) => r.from < r.to)
      .map((r) => `${r.from} – ${r.to}`)
      .join(", ");
    return {
      cards: [],
      result: JSON.stringify({
        result: "unsupported_trip",
        from_found: from,
        to_found: to,
        supported_pairs: pairs,
        calculator_url: calculator,
        instruction:
          "Say the prototype cannot estimate this trip and link the calculator. Do not estimate a price yourself.",
      }),
    };
  }
  const quote = quoteTrip({
    route,
    stations: STATIONS.stations,
    trip: { departure: { date, time }, vehicle, fuel },
  });
  const placeName = (id: string) => ROUTES.places.find((p) => p.id === id)?.name ?? id;
  const card: AssistantCard = {
    kind: "toll",
    from: placeName(from),
    to: placeName(to),
    trip: `${s.vehicle[vehicle]}, ${s.fuel[fuel]}, ${s.at(date, time)}`,
    withAgreement: quote.withAgreement.kroner,
    withoutAgreement: quote.withoutAgreement.kroner,
    savings: quote.savings,
    passages: quote.passages.length,
    incomplete: quote.incomplete,
    href: calculator,
  };
  return {
    cards: [card],
    result: JSON.stringify({
      result: "estimate",
      from: card.from,
      to: card.to,
      departure: `${date} ${time}`,
      vehicle,
      fuel,
      kroner_with_agreement: card.withAgreement,
      kroner_without_agreement: card.withoutAgreement,
      savings_with_agreement: card.savings,
      toll_stations_passed: card.passages,
      incomplete: card.incomplete,
      calculator_url: calculator,
      note: "An estimate from example data. The card shows both totals and links to the full calculation.",
    }),
  };
}

function invalid(name: string, error: z.ZodError, raw: unknown): ToolOutcome {
  return {
    isError: true,
    cards: [],
    result: JSON.stringify({
      INVALID_INPUT: `${name}: ${error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`,
      received: JSON.stringify(raw).slice(0, 300),
    }),
  };
}

/** `null` from the model means «not given», the same as leaving the field out. */
function dropNulls(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(dropNulls);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, v]) => v !== null)
        .map(([k, v]) => [k, dropNulls(v)]),
    );
  }
  return value;
}

/** Validates and runs one tool call. Never throws for bad input: the model gets an error result. */
export async function runTool(
  name: string,
  input: unknown,
  ports: AssistantPorts,
  locale: string,
): Promise<ToolOutcome> {
  const s = serverStrings(locale);
  const raw = dropNulls(input);
  switch (name) {
    case "resolve_actor": {
      const parsed = resolveActorInput.safeParse(raw);
      if (!parsed.success) return invalid(name, parsed.error, raw);
      return runResolveActor(parsed.data, ports, s);
    }
    case "start_flow": {
      const parsed = startFlowInput.safeParse(raw);
      if (!parsed.success) return invalid(name, parsed.error, raw);
      const card = flowCard(ports, parsed.data.flow_id, prefillOf(parsed.data.prefill ?? {}), s);
      return card
        ? {
            cards: [card],
            result: JSON.stringify({
              result: "guide_link",
              guide_url: card.href,
              shown_to_user: "A «Start the guide» card.",
            }),
          }
        : {
            cards: [],
            isError: true,
            result: JSON.stringify({ error: "No guide for this task." }),
          };
    }
    case "estimate_toll": {
      const parsed = estimateTollInput.safeParse(raw);
      if (!parsed.success) return invalid(name, parsed.error, raw);
      return runEstimateToll(parsed.data, ports, s);
    }
    default:
      return {
        isError: true,
        cards: [],
        result: JSON.stringify({ error: `Unknown tool ${name}` }),
      };
  }
}
