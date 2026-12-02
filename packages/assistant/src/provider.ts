// The model behind the assistant, kept behind an interface like @autopass/translate's provider,
// so the EU deployment (PLAN D-14: Claude via Bedrock EU or Foundry, or Mistral EU) can replace
// the Anthropic API without touching the tool loop. Server only.
import Anthropic from "@anthropic-ai/sdk";

export const DEFAULT_MODEL = "claude-opus-5-5";

export type ModelTurnInput = {
  system: Anthropic.Beta.BetaTextBlockParam[];
  messages: Anthropic.Beta.BetaMessageParam[];
  tools: Anthropic.Beta.BetaTool[];
  signal?: AbortSignal;
  /** Called for each piece of answer text as it is generated. */
  onText: (delta: string) => void;
};

export type ModelTurn = {
  stopReason: string | null;
  /** The whole assistant message, to send back unchanged on the next round (thinking included). */
  content: Anthropic.Beta.BetaContentBlock[];
  model: string;
  usage: { inputTokens: number; outputTokens: number; cacheReadTokens: number };
};

export interface AssistantModel {
  readonly name: string;
  readonly model: string;
  turn(input: ModelTurnInput): Promise<ModelTurn>;
}

export type ClaudeModelOptions = {
  client: Anthropic;
  name?: string;
  model?: string;
  /** Chat answers need little reasoning; low keeps the first words quick. */
  effort?: "low" | "medium" | "high";
  /** Server-side refusal fallbacks exist on the Anthropic API, not on Bedrock or Foundry. */
  serverFallbacks?: boolean;
  maxTokens?: number;
};

export function createClaudeModel(options: ClaudeModelOptions): AssistantModel {
  const {
    client,
    model = DEFAULT_MODEL,
    effort = "low",
    serverFallbacks = false,
    maxTokens = 16000,
  } = options;
  return {
    name: options.name ?? "claude",
    model,
    async turn({ system, messages, tools, signal, onText }) {
      // A stream that fails before any text is out is retried once (dropped connection, or a
      // tool input the SDK could not parse). API errors are rethrown: they are not transient here.
      for (let attempt = 0; ; attempt++) {
        let emitted = false;
        try {
          const stream = client.beta.messages.stream(
            {
              model,
              max_tokens: maxTokens,
              ...(serverFallbacks && {
                betas: ["server-side-fallback-2026-07-01"],
                fallbacks: "default" as const,
              }),
              output_config: { effort },
              system,
              tools,
              messages,
            },
            signal ? { signal } : undefined,
          );
          for await (const event of stream) {
            if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
              emitted = true;
              onText(event.delta.text);
            }
          }
          const message = await stream.finalMessage();
          return {
            stopReason: message.stop_reason,
            content: message.content,
            model: message.model,
            usage: {
              inputTokens: message.usage.input_tokens,
              outputTokens: message.usage.output_tokens,
              cacheReadTokens: message.usage.cache_read_input_tokens ?? 0,
            },
          };
        } catch (error) {
          if (error instanceof Anthropic.APIError || emitted || attempt >= 1 || signal?.aborted) {
            throw error;
          }
        }
      }
    },
  };
}

/** The Anthropic API (prototype). Reads ANTHROPIC_API_KEY from the environment. */
export function createAnthropicModel(
  options: Omit<ClaudeModelOptions, "client" | "serverFallbacks"> = {},
): AssistantModel {
  return createClaudeModel({
    ...options,
    name: "anthropic",
    client: new Anthropic({ maxRetries: 1, timeout: 60_000 }),
    serverFallbacks: true,
  });
}
