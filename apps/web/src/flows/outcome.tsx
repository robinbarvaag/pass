import { cachedSanity, type DynamicFetchOptions } from "@autopass/cms/live";
import { ACTOR_BY_ID_QUERY } from "@autopass/cms/queries";
import type { ACTOR_BY_ID_QUERY_RESULT } from "@autopass/cms/types";
import type { RouteContext, RouteResult, RoutingData } from "@autopass/core/routing";
import { ActorCard, bpsCompanies, Heading, Paragraph } from "@autopass/ui";
import { stegaClean } from "next-sanity";
import { useId } from "react";
import { formatDate } from "@/lib/i18n";
import { hostOf, InternalLink } from "./steps";
import type { FlowStrings } from "./strings";

type ActorResult = Extract<RouteResult, { kind: "actor" }>;
type ActorDoc = NonNullable<ACTOR_BY_ID_QUERY_RESULT>;

export async function loadActor(actorId: string, lang: string, opts: DynamicFetchOptions) {
  const { data } = await cachedSanity({
    query: ACTOR_BY_ID_QUERY,
    params: { actorId, lang },
    ...opts,
  });
  // The card compares purposes and ids, so stega markers must go (preview only).
  return data ? stegaClean(data) : null;
}

/** The handoff for the engine's purpose, the one for this fritak type first. */
export function pickHandoff(actor: ActorDoc, result: ActorResult, ctx: RouteContext) {
  const fritakId =
    typeof ctx.fritakType === "string" && ctx.fritakType !== "unknown" ? ctx.fritakType : null;
  const matching = (actor.handoffs ?? []).filter(
    (h) => stegaClean(h.purpose) === result.handoff && h.url,
  );
  return (
    (fritakId ? matching.find((h) => stegaClean(h.fritakId) === fritakId) : undefined) ??
    matching.find((h) => !h.fritakId) ??
    matching[0] ??
    null
  );
}

/** «Hvorfor Ferde»: the engine's ReasonCode in words, with the place or station it used. */
export function reasonText(
  s: FlowStrings,
  result: ActorResult,
  name: string,
  data: RoutingData,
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
      return place ? `${s.reasons.bosted(place)} ${s.reasons.bostedWhy}` : s.reasons.bostedWhy;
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

/** S3 «Ditt kort» (Kort.dc.html). Returns null when the actor has no document or no address. */
export function ActorOutcome({
  s,
  locale,
  actor,
  result,
  ctx,
  data,
  changeHref,
  agreementTask,
}: {
  s: FlowStrings;
  locale: string;
  actor: ActorDoc;
  result: ActorResult;
  ctx: RouteContext;
  data: RoutingData;
  changeHref: string;
  agreementTask?: { href: string; title: string } | null;
}) {
  const asideId = useId();
  const name = actor.name ?? data.actors[result.actor]?.name ?? result.actor;
  const handoff = pickHandoff(actor, result, ctx);
  const href = handoff?.url ?? actor.url;
  if (!href) return null;

  const checked = formatDate(actor.reviewedAt, locale);
  const prepare = (handoff?.whatYouNeed ?? []).flatMap((i) => (i.text ? [i.text] : []));
  const phone = stegaClean(actor.phone);
  const colorKey = stegaClean(actor.colorKey);
  // Until the logos are uploaded to Sanity (seed --apply), BPS cards use the local brand files.
  const localLogo =
    actor.kind === "bps" ? bpsCompanies("/brand/bps").find((c) => c.color === colorKey) : undefined;
  const logoSrc = actor.logo?.url ? `${actor.logo.url}?h=96` : localLogo?.logoSrc;
  const isHome =
    actor.kind === "bps" && (result.reason === "bosted" || result.reason === "postcodeOverride");

  return (
    <>
      <ActorCard
        name={name}
        color={colorKey ?? "accent"}
        reason={reasonText(s, result, name, data)}
        action={{
          href: stegaClean(href),
          label: handoff?.label ?? s.card.action[result.handoff](name),
          destination: hostOf(stegaClean(href)),
        }}
        wrongCompanyHref={changeHref}
        headingLevel={2}
        labels={{
          eyebrow: isHome ? s.card.eyebrowBps : s.card.eyebrow,
          why: s.card.why(name),
          prepare: s.card.prepare,
          wrongCompany: s.card.wrongCompany,
        }}
        // biome-ignore lint/performance/noImgElement: small SVG mark, sized by ActorCard's CSS
        endorsement={<img src="/brand/autopass-logo.svg" alt="AutoPASS" />}
        {...(logoSrc
          ? {
              // biome-ignore lint/performance/noImgElement: Sanity CDN resizes (?h=); size unknown
              logo: <img src={logoSrc} alt={actor.logo?.alt ?? name} />,
            }
          : {})}
        {...(prepare.length ? { prepare } : {})}
        {...(phone
          ? { contact: { phone, ...(actor.openingHours ? { hours: actor.openingHours } : {}) } }
          : {})}
        {...(checked ? { reviewed: s.card.reviewed(checked) } : {})}
      />
      {result.handoff === "fritak" && agreementTask ? (
        <section aria-labelledby={asideId} className="site-flow__aside">
          <Heading level={2} data-size="sm" id={asideId}>
            {s.card.noAgreementTitle}
          </Heading>
          <Paragraph>{s.card.noAgreementBody}</Paragraph>
          <InternalLink href={agreementTask.href}>{agreementTask.title}</InternalLink>
        </section>
      ) : null}
    </>
  );
}
