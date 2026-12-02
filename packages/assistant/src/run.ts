// One answer: mask, retrieve, then the model and tool loop, streamed as events. Nothing here is
// stored. Only counts, timings and the stop reason leave this function (onStats), never text.
import type Anthropic from "@anthropic-ai/sdk";
import { ContactAllowList, StreamingSanitizer } from "./contacts";
import { maskPersonalData } from "./mask";
import { languageInstruction, questionWithSources, SYSTEM_PROMPT } from "./prompt";
import type { AssistantCard, AssistantEvent, AssistantSource, ChatMessage } from "./protocol";
import type { AssistantModel } from "./provider";
import type { AssistantRequest } from "./request";
import { citedNumbers, type KnowledgeDoc, retrieve } from "./retrieval";
import { serverStrings } from "./strings";
import { type AssistantPorts, runTool, toolDefinitions } from "./tools";

/** Model rounds per question: an answer, or tool calls and then an answer. */
export const MAX_TOOL_ROUNDS = 4;
/** Our own site: always allowed in answers. */
export const SITE_URL = "https://autopass.no";

export type RunStats = {
  locale: string;
  turns: number;
  rounds: number;
  toolCalls: number;
  cards: number;
  sources: number;
  cited: number;
  masked: number;
  removedContacts: number;
  stopReason: string;
  latencyMs: number;
  firstTextMs: number | null;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
};

export type RunOptions = {
  model: AssistantModel;
  ports: AssistantPorts;
  corpus: readonly KnowledgeDoc[];
  request: AssistantRequest;
  emit: (event: AssistantEvent) => void;
  signal?: AbortSignal;
};

/** Every contact the answer may contain: from the sources and what the tools returned. */
export function allowListFor(sources: readonly { url: string; text: string }[]): ContactAllowList {
  const allow = new ContactAllowList().addUrl(SITE_URL);
  for (const s of sources) allow.addUrl(s.url).addText(s.text);
  return allow;
}

export function allowCard(allow: ContactAllowList, card: AssistantCard): void {
  switch (card.kind) {
    case "actor":
      allow.addPhone(card.phone).addUrl(card.website).addUrl(card.action?.href);
      allow.addUrl(card.wrongCompanyHref);
      break;
    case "flow":
    case "toll":
      allow.addUrl(card.href);
      break;
  }
}

export async function runAssistant({
  model,
  ports,
  corpus,
  request,
  emit,
  signal,
}: RunOptions): Promise<RunStats> {
  const started = Date.now();
  const { locale } = request;
  const s = serverStrings(locale);

  // Masked again here: a request that did not come from our page is treated the same way.
  let masked = 0;
  const messages: ChatMessage[] = request.messages.map((m, i, all) => {
    if (m.role !== "user") return m;
    const result = maskPersonalData(m.content, locale);
    if (i === all.length - 1) masked = result.count;
    return { role: m.role, content: result.text };
  });
  if (masked > 0) emit({ type: "masked", count: masked });

  const sources = retrieve(messages, corpus);
  const allow = allowListFor(sources);
  const sanitizer = new StreamingSanitizer(allow, s.removedContact);

  const last = messages.at(-1)?.content ?? "";
  const history: Anthropic.Beta.BetaMessageParam[] = messages.slice(0, -1).map((m) => ({
    role: m.role,
    content: m.content,
  }));
  const thread: Anthropic.Beta.BetaMessageParam[] = [
    ...history,
    { role: "user", content: questionWithSources(last, sources, masked) },
  ];
  const system: Anthropic.Beta.BetaTextBlockParam[] = [
    { type: "text", text: SYSTEM_PROMPT },
    {
      type: "text",
      text: languageInstruction(request.locale),
      cache_control: { type: "ephemeral" },
    },
  ];
  const tools = toolDefinitions(ports.routing);

  const stats: RunStats = {
    locale,
    turns: Math.ceil(messages.length / 2),
    rounds: 0,
    toolCalls: 0,
    cards: 0,
    sources: sources.length,
    cited: 0,
    masked,
    removedContacts: 0,
    stopReason: "unknown",
    latencyMs: 0,
    firstTextMs: null,
    inputTokens: 0,
    outputTokens: 0,
    cacheReadTokens: 0,
  };
  let answer = "";
  const say = (text: string) => {
    if (!text) return;
    stats.firstTextMs ??= Date.now() - started;
    answer += text;
    emit({ type: "text", delta: text });
  };

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    stats.rounds++;
    const turn = await model.turn({
      system,
      messages: thread,
      tools,
      ...(signal ? { signal } : {}),
      onText: (delta) => say(sanitizer.push(delta)),
    });
    stats.inputTokens += turn.usage.inputTokens;
    stats.outputTokens += turn.usage.outputTokens;
    stats.cacheReadTokens += turn.usage.cacheReadTokens;
    stats.stopReason = turn.stopReason ?? "unknown";

    const calls = turn.content.filter(
      (b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use",
    );
    // A refusal or a cut-off can leave a tool call half written: never run those.
    if (turn.stopReason !== "tool_use" || calls.length === 0) break;

    // Text between rounds ends a sentence before the cards; keep the paragraphs apart.
    say(sanitizer.end());
    if (answer && !answer.endsWith("\n")) say("\n\n");

    thread.push({ role: "assistant", content: turn.content });
    const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
    for (const call of calls) {
      stats.toolCalls++;
      const outcome = await runTool(call.name, call.input, ports, locale);
      allow.addText(outcome.result);
      for (const card of outcome.cards) {
        allowCard(allow, card);
        stats.cards++;
        emit({ type: "card", card });
      }
      results.push({
        type: "tool_result",
        tool_use_id: call.id,
        content: outcome.result,
        ...(outcome.isError ? { is_error: true } : {}),
      });
    }
    // All results of one round go back in one message.
    thread.push({ role: "user", content: results });
    if (round === MAX_TOOL_ROUNDS - 1) stats.stopReason = "max_rounds";
  }

  say(sanitizer.end());
  stats.removedContacts = sanitizer.removed;

  const cited = citedNumbers(answer);
  const shown: AssistantSource[] = sources
    .filter((src) => cited.includes(src.n))
    .map(({ text: _text, ...src }) => src);
  stats.cited = shown.length;
  if (shown.length) emit({ type: "sources", sources: shown });

  stats.latencyMs = Date.now() - started;
  emit({ type: "done", stopReason: stats.stopReason, removedContacts: stats.removedContacts });
  return stats;
}
