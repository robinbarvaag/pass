import type {
  ActorId,
  ActorKind,
  HandoffPurpose,
  RouteContext,
  RouteResult,
  RoutingData,
} from "./types";

const SVALBARD = { from: 9170, to: 9179 };
const POSTCODE = /^\d{4}$/;

export function resolveActor(ctx: RouteContext, data: RoutingData): RouteResult {
  switch (ctx.task) {
    case "finn-bps":
      return byResidence(ctx, data, "fritak");
    case "fritak":
      return fritak(ctx, data);
    case "faktura":
      return faktura(ctx, data);
    case "klage":
      return byAgreement(ctx, data, "klage");
    case "kontakt":
      return byAgreement(ctx, data, "kontakt");
    case "brikke":
      return chooseIssuer(ctx, data, "avtale");
  }
}

function actorsOfKind(data: RoutingData, kind: ActorKind): ActorId[] {
  return Object.entries(data.actors)
    .filter(([, a]) => a.kind === kind)
    .map(([id]) => id);
}

function isKind(data: RoutingData, id: ActorId, kind: ActorKind): boolean {
  return data.actors[id]?.kind === kind;
}

function byResidence(ctx: RouteContext, data: RoutingData, handoff: HandoffPurpose): RouteResult {
  const { postcode, kommunenr } = ctx;

  if (postcode === undefined) {
    if (kommunenr === undefined) return { kind: "ask", question: "postcode", options: [] };
    const kommune = data.kommuner[kommunenr];
    if (!kommune) return { kind: "none", reason: "unmappedKommune" };
    return { kind: "actor", actor: kommune.bps, reason: "bosted", handoff, via: { kommunenr } };
  }

  const pc = postcode.trim();
  if (!POSTCODE.test(pc)) return { kind: "none", reason: "invalidPostcode" };
  const n = Number(pc);
  if (n >= SVALBARD.from && n <= SVALBARD.to) return { kind: "none", reason: "svalbard" };

  const entry = data.postcodes[pc];
  if (!entry) return { kind: "none", reason: "unknownPostcode" };
  if (entry.category === "P" || entry.category === "S") return { kind: "none", reason: "poBox" };

  const override = data.postcodeOverrides[pc];
  if (override) {
    return {
      kind: "actor",
      actor: override,
      reason: "postcodeOverride",
      handoff,
      via: { postcode: pc },
    };
  }

  const chosen =
    kommunenr !== undefined && entry.kommuner.includes(kommunenr) ? [kommunenr] : entry.kommuner;
  const bpsIds: ActorId[] = [];
  for (const nr of chosen) {
    const bps = data.kommuner[nr]?.bps;
    if (bps === undefined) return { kind: "none", reason: "unmappedKommune" };
    if (!bpsIds.includes(bps)) bpsIds.push(bps);
  }

  // Ask only when the answer changes the result: several kommuner under one BPS resolve directly.
  const [bps] = bpsIds;
  if (bps === undefined || bpsIds.length > 1) {
    return { kind: "ask", question: "kommune", options: [...entry.kommuner] };
  }

  const [only] = chosen;
  return {
    kind: "actor",
    actor: bps,
    reason: "bosted",
    handoff,
    via: chosen.length === 1 && only ? { postcode: pc, kommunenr: only } : { postcode: pc },
  };
}

function byStation(ctx: RouteContext, data: RoutingData, handoff: HandoffPurpose): RouteResult {
  const station = ctx.stationId === undefined ? undefined : data.stations[ctx.stationId];
  if (!station || ctx.stationId === undefined) {
    return { kind: "ask", question: "station", options: Object.keys(data.stations) };
  }
  return {
    kind: "actor",
    actor: station.owner,
    reason: "stationOwner",
    handoff,
    via: { stationId: ctx.stationId },
  };
}

function fritak(ctx: RouteContext, data: RoutingData): RouteResult {
  const { fritakType } = ctx;
  if (fritakType === undefined) {
    return { kind: "ask", question: "fritakType", options: Object.keys(data.fritakTypes) };
  }
  // Unknown type: route on residence and let the actor card offer one deep link per type.
  if (fritakType === "unknown") return byResidence(ctx, data, "fritak");

  const type = data.fritakTypes[fritakType];
  if (!type) return { kind: "ask", question: "fritakType", options: Object.keys(data.fritakTypes) };
  return type.basis === "bosted"
    ? byResidence(ctx, data, "fritak")
    : byStation(ctx, data, "fritak");
}

function bySender(sender: ActorId, data: RoutingData, handoff: HandoffPurpose): RouteResult {
  if (!data.actors[sender]) return { kind: "none", reason: "unknownActor" };
  return { kind: "actor", actor: sender, reason: "invoiceSender", handoff };
}

function faktura(ctx: RouteContext, data: RoutingData): RouteResult {
  const sender = ctx.invoiceSender;
  if (sender === undefined) {
    return { kind: "ask", question: "invoiceSender", options: Object.keys(data.actors) };
  }
  if (sender !== "unknown") return bySender(sender, data, "faktura");

  if (ctx.hasAgreement === undefined || ctx.hasAgreement === "unknown") {
    return { kind: "ask", question: "hasAgreement", options: ["yes", "no"] };
  }
  return ctx.hasAgreement ? byIssuer(ctx, data, "faktura") : byStation(ctx, data, "faktura");
}

function byIssuer(ctx: RouteContext, data: RoutingData, handoff: HandoffPurpose): RouteResult {
  const candidate = ctx.issuer ?? (ctx.invoiceSender !== "unknown" ? ctx.invoiceSender : undefined);
  if (candidate !== undefined && isKind(data, candidate, "issuer")) {
    return { kind: "actor", actor: candidate, reason: "agreementIssuer", handoff };
  }
  return { kind: "ask", question: "issuer", options: actorsOfKind(data, "issuer") };
}

function byAgreement(
  ctx: RouteContext,
  data: RoutingData,
  handoff: "klage" | "kontakt",
): RouteResult {
  const { hasAgreement } = ctx;
  if (hasAgreement === undefined) {
    return { kind: "ask", question: "hasAgreement", options: ["yes", "no", "unknown"] };
  }
  if (hasAgreement === true) return byIssuer(ctx, data, handoff);

  if (hasAgreement === "unknown") {
    // The invoice letterhead settles it: issuer if they have an agreement, BPS if not.
    const sender = ctx.invoiceSender;
    if (sender === undefined || sender === "unknown") {
      return { kind: "ask", question: "invoiceSender", options: Object.keys(data.actors) };
    }
    return bySender(sender, data, handoff);
  }

  if (handoff === "klage") return byStation(ctx, data, handoff);

  if (ctx.vehicleOrigin === undefined) {
    return { kind: "ask", question: "vehicleOrigin", options: ["no", "foreign"] };
  }
  if (ctx.vehicleOrigin === "foreign") {
    if (ctx.heavyVehicle === true) return chooseIssuer(ctx, data, "avtale");
    const [epass] = actorsOfKind(data, "epass24");
    if (!epass) return { kind: "none", reason: "unknownActor" };
    return { kind: "actor", actor: epass, reason: "foreignNoAgreement", handoff: "registrering" };
  }

  const sender = ctx.invoiceSender;
  if (sender === undefined) {
    return { kind: "ask", question: "invoiceSender", options: Object.keys(data.actors) };
  }
  if (sender === "unknown") return byStation(ctx, data, handoff);
  return bySender(sender, data, handoff);
}

function chooseIssuer(ctx: RouteContext, data: RoutingData, handoff: HandoffPurpose): RouteResult {
  const issuers = actorsOfKind(data, "issuer");
  if (ctx.heavyVehicle === true) {
    return {
      kind: "choose",
      actors: issuers.filter((id) => data.actors[id]?.supportsHeavyVehicles),
      reason: "heavyVehicleTagRequired",
      handoff,
    };
  }
  return { kind: "choose", actors: issuers, reason: "chooseIssuer", handoff };
}
