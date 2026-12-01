import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { buildGlossary } from "../src";
import { createClaudeProvider, TranslationRefusedError } from "../src/providers/anthropic";

type Params = Record<string, unknown>;

function stubClient(message: Record<string, unknown>) {
  const calls: Params[] = [];
  const client = {
    beta: {
      messages: {
        stream: (params: Params) => {
          calls.push(params);
          return { finalMessage: async () => message };
        },
      },
    },
  } as unknown as Anthropic;
  return { client, calls };
}

const usage = {
  input_tokens: 100,
  output_tokens: 20,
  cache_read_input_tokens: 80,
  cache_creation_input_tokens: 0,
};
const request = {
  target: "en",
  units: [{ id: "title", kind: "plain" as const, text: "Klage" }],
  glossary: buildGlossary({ languageNote: 'Address the reader as "you".' }),
};

describe("createClaudeProvider", () => {
  it("sends structured output, cached glossary and fallbacks; maps the answer", async () => {
    const { client, calls } = stubClient({
      model: "claude-opus-5-5",
      stop_reason: "end_turn",
      content: [{ type: "text", text: '{"units":[{"id":"title","text":"Complaint"}]}' }],
      usage,
    });
    const provider = createClaudeProvider({ client, serverFallbacks: true });
    const result = await provider.translate(request);

    expect(result).toEqual({
      units: [{ id: "title", text: "Complaint" }],
      model: "claude-opus-5-5",
      usage: { inputTokens: 100, outputTokens: 20, cacheReadTokens: 80, cacheWriteTokens: 0 },
    });
    const params = calls[0] as Params & { system: { cache_control?: unknown }[] };
    expect(params.model).toBe("claude-opus-5-5");
    expect(params.fallbacks).toBe("default");
    expect(params.output_config).toMatchObject({ effort: "low", format: { type: "json_schema" } });
    expect(params.system.at(-1)?.cache_control).toEqual({ type: "ephemeral", ttl: "1h" });
  });

  it("leaves fallbacks out where the platform has none (Foundry)", async () => {
    const { client, calls } = stubClient({
      model: "m",
      stop_reason: "end_turn",
      content: [{ type: "text", text: '{"units":[]}' }],
      usage,
    });
    await createClaudeProvider({ client }).translate(request);
    expect(calls[0]).not.toHaveProperty("fallbacks");
    expect(calls[0]).not.toHaveProperty("betas");
  });

  it("throws on refusal and truncation instead of returning partial text", async () => {
    const refused = stubClient({ model: "m", stop_reason: "refusal", content: [], usage });
    await expect(createClaudeProvider(refused).translate(request)).rejects.toBeInstanceOf(
      TranslationRefusedError,
    );
    const cut = stubClient({
      model: "m",
      stop_reason: "max_tokens",
      content: [{ type: "text", text: '{"units":[{"id":"title","te' }],
      usage,
    });
    await expect(createClaudeProvider(cut).translate(request)).rejects.toThrow(/for langt/);
  });
});
