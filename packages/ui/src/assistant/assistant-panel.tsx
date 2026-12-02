"use client";

import {
  Alert,
  Button,
  Field,
  FieldDescription,
  Heading,
  Input,
  Label,
  Paragraph,
  ValidationMessage,
} from "@digdir/designsystemet-react";
import {
  ArrowCirclepathIcon,
  EyeSlashIcon,
  PaperplaneIcon,
  SparklesIcon,
  StopIcon,
} from "@navikt/aksel-icons";
import { type FormEvent, type KeyboardEvent, type Ref, useId, useState } from "react";
import { PrivacyNote } from "../frame/privacy-note";
import { SignalMark } from "../signal/signal-mark";
import { AssistantCard } from "./action-cards";
import { AnswerText } from "./answer-text";
import { ASSISTANT_LABELS_NB, type AssistantLabels, type AssistantTurnView } from "./types";

/** Longest question; the server refuses longer ones. */
export const ASSISTANT_MAX_QUESTION = 500;

export type AssistantPanelProps = {
  turns: AssistantTurnView[];
  labels?: Partial<AssistantLabels>;
  /** False in the server HTML and until hydration: the composer needs JavaScript. */
  interactive: boolean;
  busy: boolean;
  value: string;
  onValueChange: (value: string) => void;
  onAsk: (question: string) => void;
  onStop: () => void;
  onReset: () => void;
  /**
   * Read by screen readers politely. Change it when an answer is complete («Svar klart»), never
   * per token, so the answer is not read in fragments while it streams.
   */
  announcement: string;
  inputRef?: Ref<HTMLInputElement>;
  /** The page language; sources in another language are marked. */
  lang?: string;
  id?: string;
  headingLevel?: 2 | 3;
};

// Opsjon 2 (PLAN §6.9, K42/K43): the assistant in the same place as «Søk eller spør», as a part
// of the page and not a chat bubble. A section with a heading, the conversation as an ordered
// list (each question a heading, so it can be skimmed), and the field at the bottom. Focus stays
// in the field while the answer streams; Escape or «Stopp» stops it.
export function AssistantPanel({
  turns,
  labels,
  interactive,
  busy,
  value,
  onValueChange,
  onAsk,
  onStop,
  onReset,
  announcement,
  inputRef,
  lang,
  id,
  headingLevel = 2,
}: AssistantPanelProps) {
  const t = { ...ASSISTANT_LABELS_NB, ...labels };
  const uid = useId();
  const headingId = `${uid}-heading`;
  const inputId = `${uid}-input`;
  const hintId = `${uid}-hint`;
  const errorId = `${uid}-error`;
  const [error, setError] = useState<string | null>(null);
  const sub = (headingLevel + 1) as 3 | 4;
  // Cards and sources sit under a question heading; a level-3 panel stops at h4 (DS Heading max).
  const cardLevel = 4 as const;
  const lastStatus = turns.at(-1)?.status;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const question = value.trim();
    if (!question) {
      setError(t.emptyQuestion);
      return;
    }
    setError(null);
    onAsk(question);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape" && busy) {
      event.preventDefault();
      onStop();
    }
  }

  return (
    <section
      className="pass-assistant"
      id={id}
      aria-labelledby={headingId}
      data-busy={busy ? "" : undefined}
    >
      <header className="pass-assistant__header">
        <SignalMark
          className="pass-assistant__mark"
          size="sm"
          tone="accent"
          lit={busy ? 1 : lastStatus === "done" ? 3 : 2}
          pulse={busy}
        />
        <div className="pass-assistant__titles">
          <Heading level={headingLevel} data-size="sm" id={headingId}>
            {t.heading}
          </Heading>
          <p className="pass-assistant__ai">
            <span className="pass-assistant__tag">
              <SparklesIcon aria-hidden />
              {t.aiTag}
            </span>
            <span>{t.aiNotice}</span>
          </p>
        </div>
      </header>

      {turns.length === 0 ? <PrivacyNote>{t.privacyFirst}</PrivacyNote> : null}

      <noscript>
        <p className="pass-assistant__nojs">{t.noScript}</p>
      </noscript>

      {turns.length ? (
        <ol className="pass-assistant__log" aria-label={t.conversation}>
          {turns.map((turn) => (
            <li key={turn.id} className="pass-assistant__turn" data-status={turn.status}>
              <Heading level={sub} data-size="xs" className="pass-assistant__question">
                <span className="pass-assistant__asked">
                  {t.youAsked}
                  <span className="pass-assistant__sr">: </span>
                </span>
                <span className="pass-assistant__question-text">{turn.question}</span>
              </Heading>
              {turn.masked > 0 ? (
                <p className="pass-assistant__note" data-tone="privacy">
                  <EyeSlashIcon aria-hidden />
                  <span>{t.masked(turn.masked)}</span>
                </p>
              ) : null}

              <div className="pass-assistant__answer" aria-busy={turn.status === "streaming"}>
                {turn.answer ? (
                  <AnswerText
                    text={turn.answer}
                    sources={turn.sources}
                    sourceLabel={t.sourceLabel}
                    {...(lang ? { lang } : {})}
                  />
                ) : turn.status === "streaming" ? (
                  <p className="pass-assistant__waiting">
                    <SignalMark size="xs" lit={3} pulse />
                    <span>{t.answering}</span>
                  </p>
                ) : null}
              </div>

              {turn.cards.length ? (
                <ul className="pass-assistant__cards" aria-label={t.cards}>
                  {turn.cards.map((card) => (
                    <li key={`${card.kind}-${card.kind === "actor" ? card.name : card.href}`}>
                      <AssistantCard card={card} labels={t} headingLevel={cardLevel} />
                    </li>
                  ))}
                </ul>
              ) : null}

              {turn.removedContacts ? (
                <p className="pass-assistant__note">{t.removedContacts}</p>
              ) : null}
              {turn.status === "stopped" ? (
                <p className="pass-assistant__note">{t.stopped}</p>
              ) : null}
              {turn.status === "error" && turn.error ? (
                <Alert data-color="warning" data-size="sm">
                  <Paragraph data-size="sm">{turn.error}</Paragraph>
                </Alert>
              ) : null}

              {turn.sources.length ? (
                <div className="pass-assistant__sources">
                  <Heading level={cardLevel} data-size="2xs">
                    {t.sources}
                  </Heading>
                  <ol>
                    {turn.sources.map((source) => {
                      const other = lang !== undefined && source.lang !== lang;
                      return (
                        <li key={source.n} value={source.n}>
                          <a href={source.url} {...(other ? { hrefLang: source.lang } : {})}>
                            <span {...(other ? { lang: source.lang } : {})}>{source.title}</span>
                          </a>
                          {other ? (
                            <span className="pass-assistant__lang">
                              {" "}
                              ({t.inLanguage(source.lang)})
                            </span>
                          ) : null}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ) : null}
            </li>
          ))}
        </ol>
      ) : null}

      <div className="pass-assistant__sr" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {interactive ? (
        <form className="pass-assistant__composer" onSubmit={submit} noValidate>
          <Field>
            <Label htmlFor={inputId}>{turns.length ? t.followUpLabel : t.inputLabel}</Label>
            <FieldDescription id={hintId}>{t.inputDescription}</FieldDescription>
            <div className="pass-assistant__row">
              <Input
                id={inputId}
                ref={inputRef}
                value={value}
                onChange={(e) => {
                  onValueChange(e.target.value);
                  if (error) setError(null);
                }}
                onKeyDown={onKeyDown}
                placeholder={t.placeholder}
                autoComplete="off"
                enterKeyHint="send"
                maxLength={ASSISTANT_MAX_QUESTION}
                aria-describedby={error ? `${hintId} ${errorId}` : hintId}
                aria-invalid={error ? true : undefined}
              />
              {busy ? (
                <Button type="button" variant="secondary" onClick={onStop}>
                  <StopIcon aria-hidden />
                  {t.stop}
                </Button>
              ) : (
                <Button type="submit">
                  <PaperplaneIcon aria-hidden />
                  {t.send}
                </Button>
              )}
            </div>
            {error ? <ValidationMessage id={errorId}>{error}</ValidationMessage> : null}
          </Field>
          {turns.length ? (
            <Button
              type="button"
              variant="tertiary"
              data-size="sm"
              className="pass-assistant__reset"
              onClick={onReset}
            >
              <ArrowCirclepathIcon aria-hidden />
              {t.reset}
            </Button>
          ) : null}
        </form>
      ) : null}
    </section>
  );
}
