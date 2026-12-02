import { cachedSanity, type DynamicFetchOptions } from "@autopass/cms/live";
import { ACTOR_BY_ID_QUERY } from "@autopass/cms/queries";
import type { ACTOR_BY_ID_QUERY_RESULT } from "@autopass/cms/types";
import type { RouteContext, RoutingData } from "@autopass/core/routing";
import { ActorCard, bpsCompanies, Heading, Paragraph } from "@autopass/ui";
import { stegaClean } from "next-sanity";
import { useId } from "react";
import { formatDate } from "@/lib/i18n";
import { CardActions } from "./card-actions";
import { type ActorResult, outcomeAction, reasonText } from "./outcome-model";
import { hostOf, InternalLink } from "./steps";
import type { FlowStrings } from "./strings";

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

/**
 * S3 «Ditt kort» (Kort.dc.html). The card carries the page's h1, «Ferde kan hjelpe deg», so the
 * answer and the company are one thing. Returns null when the actor has no document or address.
 */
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
  const action = outcomeAction(s, actor, result, ctx, name);
  if (!action) return null;

  const checked = formatDate(actor.reviewedAt, locale);
  const { prepare } = action;
  const phone = stegaClean(actor.phone);
  const colorKey = stegaClean(actor.colorKey);
  // Until the logos are uploaded to Sanity (seed --apply), BPS cards use the local brand files.
  const localLogo =
    actor.kind === "bps" ? bpsCompanies("/brand/bps").find((c) => c.color === colorKey) : undefined;
  const logoSrc = actor.logo?.url ? `${actor.logo.url}?h=96` : localLogo?.logoSrc;
  const isHome =
    actor.kind === "bps" && (result.reason === "bosted" || result.reason === "postcodeOverride");

  const title = s.card.title(name);
  const href = stegaClean(action.href);
  const host = hostOf(href);

  return (
    <>
      <ActorCard
        name={name}
        title={title}
        headingLevel={1}
        color={colorKey ?? "accent"}
        reason={reasonText(s, result, name, data, ctx.task)}
        action={{
          href,
          label: action.label,
          destination: host,
          notice: s.card.leaving(host),
        }}
        wrongCompanyHref={changeHref}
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
      <CardActions
        title={title}
        labels={{ share: s.card.share, print: s.card.print, copied: s.card.copied }}
      />
      {action.agreementNote && agreementTask ? (
        <section aria-labelledby={asideId} className="site-flow__note">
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
