// Claude via the Anthropic API. Server only: needs ANTHROPIC_API_KEY.
// Foundry (PLAN T-6) reuses createClaudeProvider with an AnthropicFoundry client and
// serverFallbacks: false; the request shape is the same.
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { glossaryPrompt, RESPONSE_SCHEMA, STYLE_GUIDE, userMessage } from "../prompt";
import type { TranslateRequest, TranslateResponse, TranslationProvider } from "../types";

export const DEFAULT_MODEL = "claude-opus-5-5";

const responseSchema = z.object({
  units: z.array(z.object({ id: z.string(), text: z.string() })),
});

export type ClaudeProviderOptions = {
  client: Anthropic;
  name?: string;
  model?: string;
  /** Translation needs little reasoning; raise only if the eval shows it helps. */
  effort?: "low" | "medium" | "high";
  /** Server-side refusal fallbacks exist on the Anthropic API, not on Foundry. */
  serverFallbacks?: boolean;
};

export class TranslationRefusedError extends Error {}

export function createClaudeProvider(options: ClaudeProviderOptions): TranslationProvider {
  const { client, model = DEFAULT_MODEL, effort = "low", serverFallbacks = false } = options;

  return {
    name: options.name ?? "claude",
    async translate(request: TranslateRequest): Promise<TranslateResponse> {
      const stream = client.beta.messages.stream(
        {
          model,
          max_tokens: 32000,
          ...(serverFallbacks && {
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default" as const,
          }),
          output_config: {
            effort,
            format: { type: "json_schema", schema: RESPONSE_SCHEMA },
          },
          system: [
            { type: "text", text: STYLE_GUIDE },
            {
              type: "text",
              text: glossaryPrompt(request.target, request.glossary),
              cache_control: { type: "ephemeral", ttl: "1h" },
            },
          ],
          messages: [{ role: "user", content: userMessage(request.target, request.units) }],
        },
        request.signal ? { signal: request.signal } : undefined,
      );
      const message = await stream.finalMessage();

      // Never read content from a refused or cut-off response: it would be a half translation.
      if (message.stop_reason === "refusal") {
        throw new TranslationRefusedError("Modellen avslo å oversette teksten");
      }
      if (message.stop_reason === "max_tokens") {
        throw new Error("Svaret ble for langt. Oversett færre felt om gangen.");
      }
      const text = message.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
      const parsed = responseSchema.parse(JSON.parse(text));

      const u = message.usage;
      return {
        units: parsed.units,
        model: message.model,
        usage: {
          inputTokens: u.input_tokens,
          outputTokens: u.output_tokens,
          cacheReadTokens: u.cache_read_input_tokens ?? 0,
          cacheWriteTokens: u.cache_creation_input_tokens ?? 0,
        },
      };
    },
  };
}

/** The Anthropic API provider. Reads ANTHROPIC_API_KEY from the environment. */
export function createAnthropicProvider(
  options: Omit<ClaudeProviderOptions, "client" | "serverFallbacks"> = {},
): TranslationProvider {
  return createClaudeProvider({
    ...options,
    name: "anthropic",
    client: new Anthropic(),
    serverFallbacks: true,
  });
}
