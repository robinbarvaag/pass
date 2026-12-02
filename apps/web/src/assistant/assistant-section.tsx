"use client";

import { maskPersonalData } from "@autopass/assistant/mask";
import {
  type AssistantEvent,
  type ChatMessage,
  MAX_ANSWER_LENGTH,
  MAX_MESSAGES,
  readEvents,
} from "@autopass/assistant/protocol";
import { AssistantPanel, type AssistantTurnView } from "@autopass/ui";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { assistantLabels } from "./strings";

// The assistant on /sok (PLAN §6.9). The conversation lives only in this component's state and,
// so it survives a click to a source and back, in sessionStorage for this tab. «Ny samtale»
// clears both. Questions are masked here before they leave the browser, and again on the server.

const STORAGE_KEY = "autopass-assistant";
const ENDPOINT = "/api/assistant";

type Stored = { locale: string; turns: AssistantTurnView[] };

function readStored(locale: string): AssistantTurnView[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const stored = raw ? (JSON.parse(raw) as Stored) : null;
    return stored?.locale === locale && Array.isArray(stored.turns) ? stored.turns : [];
  } catch {
    return [];
  }
}

function writeStored(locale: string, turns: AssistantTurnView[]) {
  try {
    if (turns.length) sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ locale, turns }));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private mode or storage off: the conversation just does not survive navigation.
  }
}

/** Earlier turns as context: only answered ones, newest last, within the server's limits. */
function historyOf(turns: AssistantTurnView[]): ChatMessage[] {
  const answered = turns.filter((t) => t.answer.trim() && t.status !== "error");
  const pairs = answered.slice(-Math.floor((MAX_MESSAGES - 1) / 2));
  return pairs.flatMap((t): ChatMessage[] => [
    { role: "user", content: t.question },
    { role: "assistant", content: t.answer.slice(0, MAX_ANSWER_LENGTH) },
  ]);
}

let counter = 0;
const newId = () => `t${Date.now().toString(36)}${(counter++).toString(36)}`;

export type AssistantSectionProps = {
  locale: string;
  /** The search, when it came from the field «Søk eller spør». */
  initialQuestion?: string;
  /** Start with initialQuestion at once (it looks like a question). */
  autoStart?: boolean;
  id?: string;
};

export function AssistantSection({
  locale,
  initialQuestion,
  autoStart,
  id,
}: AssistantSectionProps) {
  const labels = useMemo(() => assistantLabels(locale), [locale]);
  const [turns, setTurns] = useState<AssistantTurnView[]>([]);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const turnsRef = useRef<AssistantTurnView[]>([]);
  const started = useRef(false);

  const update = useCallback(
    (next: (turns: AssistantTurnView[]) => AssistantTurnView[]) => {
      setTurns((current) => {
        const result = next(current);
        turnsRef.current = result;
        // Only settled turns are kept: a half answer is not worth restoring.
        writeStored(
          locale,
          result.filter((t) => t.status !== "streaming"),
        );
        return result;
      });
    },
    [locale],
  );

  const patch = useCallback(
    (turnId: string, change: (turn: AssistantTurnView) => AssistantTurnView) =>
      update((all) => all.map((t) => (t.id === turnId ? change(t) : t))),
    [update],
  );

  const ask = useCallback(
    async (raw: string) => {
      const masked = maskPersonalData(raw, locale);
      const question = masked.text.trim();
      if (!question) return;
      const turnId = newId();
      const history = historyOf(turnsRef.current);
      update((all) => [
        ...all,
        {
          id: turnId,
          question,
          answer: "",
          cards: [],
          sources: [],
          status: "streaming",
          masked: masked.count,
        },
      ]);
      setValue("");
      setBusy(true);
      setAnnouncement(labels.answering);

      const controller = new AbortController();
      abortRef.current = controller;
      let cards = 0;
      let failed: string | null = null;
      try {
        const response = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale,
            messages: [...history, { role: "user", content: question }],
          }),
          signal: controller.signal,
        });
        if (!response.ok || !response.body) {
          const body = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error ?? "error");
        }
        for await (const event of readEvents(response.body)) {
          apply(turnId, event);
          if (event.type === "card") cards++;
          if (event.type === "error") failed = event.message;
        }
        if (failed) {
          setAnnouncement(failed);
        } else {
          patch(turnId, (t) => ({ ...t, status: "done" }));
          setAnnouncement(cards ? labels.readyWithCards(cards) : labels.ready);
        }
      } catch (error) {
        if (controller.signal.aborted) {
          patch(turnId, (t) => ({ ...t, status: "stopped" }));
          setAnnouncement(labels.stopped);
        } else {
          // The server's own message (rate limit, switched off) when it sent one.
          const message =
            error instanceof Error && error.message !== "error" && !(error instanceof TypeError)
              ? error.message
              : errorText(locale);
          patch(turnId, (t) => ({ ...t, status: "error", error: message }));
          setAnnouncement(message);
        }
      } finally {
        abortRef.current = null;
        setBusy(false);
      }

      function apply(target: string, event: AssistantEvent) {
        switch (event.type) {
          case "text":
            patch(target, (t) => ({ ...t, answer: t.answer + event.delta }));
            break;
          case "card":
            patch(target, (t) => ({ ...t, cards: [...t.cards, event.card] }));
            break;
          case "sources":
            patch(target, (t) => ({ ...t, sources: event.sources }));
            break;
          case "masked":
            patch(target, (t) => ({ ...t, masked: t.masked + event.count }));
            break;
          case "done":
            patch(target, (t) => ({
              ...t,
              status: "done",
              ...(event.removedContacts ? { removedContacts: event.removedContacts } : {}),
            }));
            break;
          case "error":
            patch(target, (t) => ({ ...t, status: "error", error: event.message }));
            break;
        }
      }
    },
    [labels, locale, patch, update],
  );

  useEffect(() => {
    setInteractive(true);
    // Once per page view (React runs effects twice in development).
    if (started.current) return;
    started.current = true;
    const restored = readStored(locale);
    turnsRef.current = restored;
    setTurns(restored);
    if (!initialQuestion) return;
    const masked = maskPersonalData(initialQuestion, locale).text.trim();
    // Back from a source to the same search: the answer is already here.
    if (restored.some((t) => t.question === masked)) return;
    if (autoStart) void ask(initialQuestion);
    else setValue(initialQuestion);
  }, [ask, autoStart, initialQuestion, locale]);

  // A stream still running when the page goes away is stopped, not left to finish. Deferred, so
  // React's development double mount (StrictMode) does not stop the first question.
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      setTimeout(() => {
        if (!mounted.current) abortRef.current?.abort();
      }, 0);
    };
  }, []);

  return (
    <AssistantPanel
      {...(id ? { id } : {})}
      lang={locale}
      labels={labels}
      turns={turns}
      interactive={interactive}
      busy={busy}
      value={value}
      onValueChange={setValue}
      onAsk={(question) => void ask(question)}
      onStop={() => abortRef.current?.abort()}
      onReset={() => {
        abortRef.current?.abort();
        update(() => []);
        setValue("");
        setAnnouncement("");
        inputRef.current?.focus();
      }}
      announcement={announcement}
      inputRef={inputRef}
    />
  );
}

const ERROR: Record<string, string> = {
  nb: "Assistenten svarer ikke akkurat nå. Prøv igjen, eller bruk søkeresultatene.",
  en: "The assistant is not answering right now. Try again, or use the search results.",
  es: "El asistente no responde ahora. Inténtelo de nuevo o use los resultados de búsqueda.",
  de: "Der Assistent antwortet gerade nicht. Versuchen Sie es erneut oder nutzen Sie die Suchergebnisse.",
  pl: "Asystent teraz nie odpowiada. Spróbuj ponownie lub skorzystaj z wyników wyszukiwania.",
};

function errorText(locale: string): string {
  return ERROR[locale] ?? (ERROR.nb as string);
}
