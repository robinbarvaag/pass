// The wire format between the browser and POST /api/assistant (PLAN §6.9). The browser holds the
// whole conversation and sends it with every question; the server keeps nothing. No runtime
// dependencies: the browser bundle imports this file.

export const ASSISTANT_LOCALES = ["nb", "en", "es", "de", "pl"] as const;
export type AssistantLocale = (typeof ASSISTANT_LOCALES)[number];

/** Longest question a visitor can send. */
export const MAX_QUESTION_LENGTH = 500;
/** An earlier answer sent back as context is cut to this length. */
export const MAX_ANSWER_LENGTH = 4000;
/** Questions and answers in one request: six turns. Older turns are dropped in the browser. */
export const MAX_MESSAGES = 12;

export type ChatMessage = { role: "user" | "assistant"; content: string };

/** A text the answer was built on. `n` is the number the answer cites as [n]. */
export type AssistantSource = {
  n: number;
  id: string;
  title: string;
  url: string;
  /** Language the text is written in; differs from the page locale for a nb fallback. */
  lang: string;
  kind: "task" | "page" | "rule" | "fritak" | "actor";
};

/** «Aktørkort-lite»: the company resolveActor chose, why, and the way onward. */
export type ActorCardData = {
  kind: "actor";
  actorId: string;
  name: string;
  /** Designsystemet colour key for the company (data-color), or "accent". */
  color: string;
  /** Logo image URL; the name is always shown as text too. */
  logo?: string;
  reason: string;
  action?: { href: string; label: string; destination: string };
  phone?: string;
  website?: string;
  /** The wizard, for «Feil selskap?». */
  wrongCompanyHref?: string;
};

/** «Start veiviseren»: a link into a wizard with the answers we already know filled in. */
export type FlowCardData = {
  kind: "flow";
  flowId: string;
  title: string;
  href: string;
  /** What is filled in, in plain words («Postnummer: 5003»). */
  prefilled: string[];
};

/** A toll estimate from @autopass/toll-engine with a link to the full calculation. */
export type TollCardData = {
  kind: "toll";
  from: string;
  to: string;
  /** «Personbil, bensin/diesel, 2. desember kl. 07.30» */
  trip: string;
  withAgreement: number;
  withoutAgreement: number;
  savings: number;
  passages: number;
  incomplete: boolean;
  href: string;
};

export type AssistantCard = ActorCardData | FlowCardData | TollCardData;

export type AssistantEvent =
  | { type: "text"; delta: string }
  | { type: "card"; card: AssistantCard }
  | { type: "sources"; sources: AssistantSource[] }
  | { type: "masked"; count: number }
  | { type: "done"; stopReason: string; removedContacts: number }
  | { type: "error"; message: string };

/** Server-sent events: one `data:` line of JSON per event. */
export function encodeEvent(event: AssistantEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

/** Reads `data:` lines from a text/event-stream body, in order. Tolerates chunk boundaries. */
export async function* readEvents(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<AssistantEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    let end = buffer.indexOf("\n\n");
    while (end >= 0) {
      const frame = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      for (const line of frame.split("\n")) {
        if (line.startsWith("data: ")) yield JSON.parse(line.slice(6)) as AssistantEvent;
      }
      end = buffer.indexOf("\n\n");
    }
    if (done) return;
  }
}
