import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import type { AssistantEvent } from "../src/protocol";
import type { AssistantModel, ModelTurn, ModelTurnInput } from "../src/provider";
import { assistantRequestSchema } from "../src/request";
import { runAssistant } from "../src/run";
import { CORPUS, fakePorts } from "./fixtures";

type Step = { text?: string[]; tool?: { name: string; input: unknown } };

/** A model that plays back a script, one step per round, and records what it was sent. */
function scripted(steps: Step[]) {
  const seen: ModelTurnInput[] = [];
  const model: AssistantModel = {
    name: "scripted",
    model: "test",
    async turn(input): Promise<ModelTurn> {
      seen.push(structuredClone({ ...input, onText: undefined, signal: undefined }) as never);
      const step = steps[seen.length - 1] ?? {};
      for (const delta of step.text ?? []) input.onText(delta);
      const content: Anthropic.Beta.BetaContentBlock[] = [];
      if (step.text) content.push({ type: "text", text: step.text.join(""), citations: null });
      if (step.tool) {
        content.push({
          type: "tool_use",
          id: `toolu_${seen.length}`,
          name: step.tool.name,
          input: step.tool.input,
        } as Anthropic.Beta.BetaToolUseBlock);
      }
      return {
        stopReason: step.tool ? "tool_use" : "end_turn",
        content,
        model: "test",
        usage: { inputTokens: 10, outputTokens: 5, cacheReadTokens: 0 },
      };
    },
  };
  return { model, seen };
}

async function run(steps: Step[], messages: { role: "user" | "assistant"; content: string }[]) {
  const { model, seen } = scripted(steps);
  const events: AssistantEvent[] = [];
  const request = assistantRequestSchema.parse({ locale: "nb", messages });
  const stats = await runAssistant({
    model,
    ports: fakePorts(),
    corpus: CORPUS,
    request,
    emit: (e) => events.push(e),
  });
  return { events, stats, seen };
}

describe("runAssistant", () => {
  it("streams text, runs a tool, shows its card and lists only the cited sources", async () => {
    const { events, stats, seen } = await run(
      [
        {
          text: ["Jeg sjekker hvem som sendte den."],
          tool: { name: "resolve_actor", input: { task: "faktura", invoice_sender: "ferde" } },
        },
        { text: ["Kontakt Ferde [1]. ", "Ring 22 07 30 00 eller 815 44 300."] },
      ],
      [{ role: "user", content: "Jeg har fått faktura fra Ferde, hvem kontakter jeg?" }],
    );
    const types = events.map((e) => e.type);
    expect(types[0]).toBe("text");
    expect(types).toContain("card");
    expect(types.at(-2)).toBe("sources");
    expect(types.at(-1)).toBe("done");

    const text = events.flatMap((e) => (e.type === "text" ? [e.delta] : [])).join("");
    expect(text).toBe(
      "Jeg sjekker hvem som sendte den.\n\nKontakt Ferde [1]. Ring 22 07 30 00 eller [kontaktinfo fjernet].",
    );
    const sources = events.find((e) => e.type === "sources");
    expect(sources?.type === "sources" && sources.sources.map((s) => s.n)).toEqual([1]);
    expect(stats).toMatchObject({
      rounds: 2,
      toolCalls: 1,
      cards: 1,
      cited: 1,
      removedContacts: 1,
    });

    // The tool result went back in the second round as one user message.
    const second = seen[1]?.messages.at(-1);
    expect(second?.role).toBe("user");
    expect(Array.isArray(second?.content) && second.content[0]).toMatchObject({
      type: "tool_result",
    });
  });

  it("masks personal data on the server too and tells the browser", async () => {
    const { events, seen } = await run(
      [{ text: ["Ikke del slike opplysninger her."] }],
      [{ role: "user", content: "Faktura til bilen min EL 12345, ring 912 34 567" }],
    );
    expect(events[0]).toEqual({ type: "masked", count: 2 });
    const sent = JSON.stringify(seen[0]?.messages);
    expect(sent).not.toContain("12345");
    expect(sent).not.toContain("912 34 567");
    expect(sent).toContain("[registreringsnummer]");
  });

  it("sends earlier turns as context, with sources only on the newest question", async () => {
    const { seen } = await run(
      [{ text: ["Da kommer fakturaen fra utstederen [1]."] }],
      [
        { role: "user", content: "Jeg har fått faktura fra Fjellinjen" },
        { role: "assistant", content: "Kontakt Fjellinjen." },
        { role: "user", content: "Hva om jeg har brikke?" },
      ],
    );
    const messages = seen[0]?.messages ?? [];
    expect(messages).toHaveLength(3);
    expect(messages[0]).toEqual({ role: "user", content: "Jeg har fått faktura fra Fjellinjen" });
    expect(String(messages[2]?.content)).toContain("<sources>");
    expect(String(messages[2]?.content)).toContain("Hva om jeg har brikke?");
  });

  it("stops after the round limit", async () => {
    const loop = { tool: { name: "start_flow", input: { flow_id: "kontakt" } } };
    const { stats } = await run(
      [loop, loop, loop, loop, loop],
      [{ role: "user", content: "hjelp" }],
    );
    expect(stats.rounds).toBe(4);
    expect(stats.stopReason).toBe("max_rounds");
  });
});

describe("assistantRequestSchema", () => {
  it("rejects long questions, wrong role order and unknown languages", () => {
    const ok = { locale: "nb", messages: [{ role: "user", content: "hei" }] };
    expect(assistantRequestSchema.safeParse(ok).success).toBe(true);
    expect(assistantRequestSchema.safeParse({ ...ok, locale: "fr" }).success).toBe(false);
    expect(
      assistantRequestSchema.safeParse({
        ...ok,
        messages: [{ role: "user", content: "x".repeat(501) }],
      }).success,
    ).toBe(false);
    expect(
      assistantRequestSchema.safeParse({ ...ok, messages: [{ role: "assistant", content: "hei" }] })
        .success,
    ).toBe(false);
    expect(
      assistantRequestSchema.safeParse({
        ...ok,
        messages: Array.from({ length: 13 }, (_, i) => ({
          role: i % 2 ? "assistant" : "user",
          content: "x",
        })),
      }).success,
    ).toBe(false);
  });
});
