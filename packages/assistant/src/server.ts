// Server only. Picks the model provider from ASSISTANT_PROVIDER (default: anthropic) and the model
// from ASSISTANT_MODEL. Production uses an EU deployment (PLAN D-14) behind the same interface.
import { type AssistantModel, createAnthropicModel, DEFAULT_MODEL } from "./provider";

export class AssistantNotConfiguredError extends Error {}

export function assistantModelFromEnv(
  env: Record<string, string | undefined> = process.env,
): AssistantModel {
  const provider = env.ASSISTANT_PROVIDER ?? "anthropic";
  const model = env.ASSISTANT_MODEL || DEFAULT_MODEL;
  switch (provider) {
    case "anthropic":
      if (!env.ANTHROPIC_API_KEY) {
        throw new AssistantNotConfiguredError("ANTHROPIC_API_KEY is not set");
      }
      return createAnthropicModel({ model });
    case "bedrock-eu":
    case "foundry":
      // PLAN D-14: createClaudeModel({ client: <Bedrock/Foundry client>, serverFallbacks: false }).
      throw new AssistantNotConfiguredError(`${provider} is not set up yet`);
    default:
      throw new AssistantNotConfiguredError(`Unknown ASSISTANT_PROVIDER: ${provider}`);
  }
}

export { type AssistantModel, createAnthropicModel, createClaudeModel } from "./provider";
