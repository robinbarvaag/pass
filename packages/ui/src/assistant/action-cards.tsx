import { Button, Heading, Link, Paragraph } from "@digdir/designsystemet-react";
import { ArrowRightIcon, PhoneIcon } from "@navikt/aksel-icons";
import { useId } from "react";
import { HandoffNotice } from "../patterns/handoff-notice";
import { SignalMark } from "../signal/signal-mark";
import type {
  AssistantActorCardView,
  AssistantCardView,
  AssistantFlowCardView,
  AssistantLabels,
  AssistantTollCardView,
} from "./types";

type CardProps<T> = { card: T; labels: AssistantLabels; headingLevel: 3 | 4 };

// Handlingskort i dialog (K43): what a tool decided, as a card under the answer. The words on a
// card come from the engine, never from the model, so the card is the part to trust.

/**
 * «Aktørkort-lite»: the company resolveActor chose, why, and the way onward. The company colour
 * is the card's edge only; logo and name carry the identity (WCAG 1.4.1, KONSEPT §4).
 */
export function AssistantActorCard({
  card,
  labels,
  headingLevel,
}: CardProps<AssistantActorCardView>) {
  const headingId = useId();
  return (
    <article
      className="pass-assistant-card"
      data-kind="actor"
      data-color={card.color}
      aria-labelledby={headingId}
    >
      <div className="pass-assistant-card__top">
        {card.logo ? (
          // biome-ignore lint/performance/noImgElement: a small logo; the name is the text
          <img className="pass-assistant-card__logo" src={card.logo} alt="" />
        ) : null}
        <p className="pass-assistant-card__eyebrow">{labels.actorEyebrow}</p>
        <SignalMark lit={3} size="xs" className="pass-assistant-card__mark" />
      </div>
      <div className="pass-assistant-card__body" data-color="accent">
        <Heading level={headingLevel} data-size="sm" id={headingId}>
          {card.name}
        </Heading>
        <Paragraph data-size="sm">
          <span className="pass-assistant-card__label">{labels.why}: </span>
          {card.reason}
        </Paragraph>
        {card.action ? (
          <div className="pass-assistant-card__action">
            <Button asChild data-size="sm">
              <a href={card.action.href}>
                {card.action.label}
                <ArrowRightIcon aria-hidden />
              </a>
            </Button>
            <HandoffNotice destination={card.action.destination}>
              {labels.leaving(card.action.destination)}
            </HandoffNotice>
          </div>
        ) : null}
        {card.phone || card.wrongCompanyHref ? (
          <p className="pass-assistant-card__footer">
            {card.phone ? (
              <span>
                <PhoneIcon aria-hidden />{" "}
                <span className="pass-assistant__sr">{labels.phone}: </span>
                <Link href={`tel:${card.phone.replace(/\s/g, "")}`}>{card.phone}</Link>
              </span>
            ) : null}
            {card.wrongCompanyHref ? (
              <Link href={card.wrongCompanyHref}>{labels.wrongCompany}</Link>
            ) : null}
          </p>
        ) : null}
      </div>
    </article>
  );
}

/** «Start veiviseren»: into the wizard with what the person already told us filled in. */
export function AssistantFlowCard({
  card,
  labels,
  headingLevel,
}: CardProps<AssistantFlowCardView>) {
  const headingId = useId();
  return (
    <article className="pass-assistant-card" data-kind="flow" aria-labelledby={headingId}>
      <div className="pass-assistant-card__body">
        <p className="pass-assistant-card__eyebrow">
          <SignalMark lit={1} size="xs" /> {labels.flowEyebrow}
        </p>
        <Heading level={headingLevel} data-size="sm" id={headingId}>
          {card.title}
        </Heading>
        {card.prefilled.length ? (
          <div className="pass-assistant-card__prefilled">
            <p className="pass-assistant-card__label">{labels.flowPrefilled}</p>
            <ul>
              {card.prefilled.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="pass-assistant-card__action">
          <Button asChild data-size="sm" variant="secondary">
            <a href={card.href}>
              {labels.flowAction}
              <ArrowRightIcon aria-hidden />
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}

/** A toll estimate: both totals, always (PLAN §6.8), and the way to the full calculation. */
export function AssistantTollCard({
  card,
  labels,
  headingLevel,
}: CardProps<AssistantTollCardView>) {
  const headingId = useId();
  const H = `h${headingLevel}` as const;
  return (
    <article
      className="pass-assistant-card pass-on-navy"
      data-kind="toll"
      aria-labelledby={headingId}
    >
      <div className="pass-assistant-card__body">
        <p className="pass-assistant-card__eyebrow">{labels.tollEyebrow}</p>
        <H id={headingId} className="pass-assistant-card__route">
          {card.from} → {card.to}
        </H>
        <p className="pass-assistant-card__trip">{card.trip}</p>
        <p className="pass-assistant-card__amount">
          <span className="pass-assistant-card__number">{labels.kroner(card.withAgreement)}</span>{" "}
          <span>{labels.withAgreement}</span>
        </p>
        <p className="pass-assistant-card__other">
          {labels.withoutAgreement}: {labels.kroner(card.withoutAgreement)}
          {card.savings > 0 ? <> · {labels.savings(labels.kroner(card.savings))}</> : null}
        </p>
        <p className="pass-assistant-card__trip">{labels.passages(card.passages)}</p>
        {card.incomplete ? <p className="pass-assistant-card__trip">{labels.incomplete}</p> : null}
        <p className="pass-assistant-card__link">
          <Link href={card.href}>
            {labels.tollAction}
            <ArrowRightIcon aria-hidden />
          </Link>
        </p>
      </div>
    </article>
  );
}

export function AssistantCard({ card, ...rest }: CardProps<AssistantCardView>) {
  switch (card.kind) {
    case "actor":
      return <AssistantActorCard card={card} {...rest} />;
    case "flow":
      return <AssistantFlowCard card={card} {...rest} />;
    case "toll":
      return <AssistantTollCard card={card} {...rest} />;
  }
}
