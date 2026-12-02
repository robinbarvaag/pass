// What «Ditt kort» says for each journey: the purpose, the handoff, the button text, «Dette
// trenger du», the reason and the extra boxes. Pure, so it is unit-tested without React or Sanity.
import type {
  HandoffPurpose,
  RouteContext,
  RouteResult,
  RoutingData,
  TaskId,
} from "@autopass/core/routing";
import type { FlowStrings } from "./strings";

export type ActorResult = Extract<RouteResult, { kind: "actor" }>;

export type HandoffDoc = {
  purpose: string | null;
  fritakId?: string | null;
  label?: string | null;
  url?: string | null;
  whatYouNeed?: ReadonlyArray<{ text?: string | null }> | null;
};

export type OutcomeActor = {
  name?: string | null;
  url?: string | null;
  handoffs?: ReadonlyArray<HandoffDoc> | null;
};

/**
 * The purpose of the card, from the journey the visitor is on. The engine routes «Finn ditt
 * bompengeselskap» on residence like fritak, and a foreign vehicle in «Hvem skal jeg kontakte?» to
 * Epass24's registration; the visitor asked who to contact, so both cards are contact cards.
 */
export function journeyPurpose(task: TaskId, result: ActorResult): HandoffPurpose {
  if (task === "finn-bps" || task === "kontakt") return "kontakt";
  return result.handoff;
}

function fritakIdOf(ctx: RouteContext): string | null {
  return typeof ctx.fritakType === "string" && ctx.fritakType !== "unknown" ? ctx.fritakType : null;
}

/** The actor's handoff for exactly this purpose, the one for this fritak type first. */
export function pickHandoff(
  actor: OutcomeActor,
  purpose: HandoffPurpose,
  ctx: RouteContext,
): HandoffDoc | null {
  const matching = (actor.handoffs ?? []).filter((h) => h.purpose === purpose && h.url);
  const fritakId = purpose === "fritak" ? fritakIdOf(ctx) : null;
  return (
    (fritakId ? matching.find((h) => h.fritakId === fritakId) : undefined) ??
    matching.find((h) => !h.fritakId) ??
    matching[0] ??
    null
  );
}

export type OutcomeAction = {
  purpose: HandoffPurpose;
  href: string;
  label: string;
  /** «Dette trenger du»: only from a handoff for this very purpose. */
  prepare: string[];
  /** «Har du ikke avtale ennå?»: only where the outcome requires an agreement. */
  agreementNote: boolean;
};

/**
 * The button and what goes with it. An actor without a handoff for the purpose falls back to its
 * contact handoff, then its website, but keeps the journey's own button text and shows no
 * requirements: another purpose's label or «Dette trenger du» would answer a different question.
 */
export function outcomeAction(
  s: FlowStrings,
  actor: OutcomeActor,
  result: ActorResult,
  ctx: RouteContext,
  name: string,
): OutcomeAction | null {
  const purpose = journeyPurpose(ctx.task, result);
  const exact = pickHandoff(actor, purpose, ctx);
  const contact = exact ? null : pickHandoff(actor, "kontakt", ctx);
  const href = exact?.url ?? contact?.url ?? actor.url;
  if (!href) return null;
  return {
    purpose,
    href,
    label: exact?.label || s.card.action[purpose](name),
    prepare: (exact?.whatYouNeed ?? []).flatMap((i) => (i.text ? [i.text] : [])),
    // Every exemption needs an agreement (fritak.json). Brikke ends on the issuer list instead.
    agreementNote: purpose === "fritak",
  };
}

/** «Hvorfor Ferde»: the engine's ReasonCode in words, with the place or station it used. */
export function reasonText(
  s: FlowStrings,
  result: ActorResult,
  name: string,
  data: RoutingData,
  task: TaskId,
): string {
  const via = result.via ?? {};
  switch (result.reason) {
    case "bosted": {
      const kommune = via.kommunenr ? data.kommuner[via.kommunenr]?.name : undefined;
      const postcode = via.postcode ? data.postcodes[via.postcode] : undefined;
      const place = kommune
        ? s.reasons.kommune(kommune)
        : postcode && via.postcode
          ? `${via.postcode} ${postcode.place}`
          : "";
      // «Finn ditt bompengeselskap» has no case to handle, only a company to find.
      const why = task === "finn-bps" ? s.reasons.bostedCompany(name) : s.reasons.bostedWhy;
      return place ? `${s.reasons.bosted(place)} ${why}` : why;
    }
    case "postcodeOverride":
      return s.reasons.postcodeOverride(via.postcode ?? "", name);
    case "invoiceSender":
      return s.reasons.invoiceSender(name);
    case "agreementIssuer":
      return s.reasons.agreementIssuer(name);
    case "stationOwner": {
      const station = via.stationId ? data.stations[via.stationId]?.name : undefined;
      return s.reasons.stationOwner(station ?? "", name);
    }
    case "foreignNoAgreement":
      return s.reasons.foreignNoAgreement;
  }
}
