// Server only. Picks the provider from TRANSLATE_PROVIDER (default: anthropic).
import { createAnthropicProvider } from "./providers/anthropic";
import type { TranslationProvider } from "./types";

export class ProviderNotConfiguredError extends Error {}

export function providerFromEnv(env: Record<string, string | undefined> = process.env) {
  const name = env.TRANSLATE_PROVIDER ?? "anthropic";
  const model = env.TRANSLATE_MODEL;
  switch (name) {
    case "anthropic":
      if (!env.ANTHROPIC_API_KEY) {
        throw new ProviderNotConfiguredError("Mangler ANTHROPIC_API_KEY i miljøet");
      }
      return createAnthropicProvider(model ? { model } : {}) satisfies TranslationProvider;
    case "foundry":
      // PLAN T-6: createClaudeProvider({ client: new AnthropicFoundry(...), serverFallbacks: false })
      throw new ProviderNotConfiguredError("Foundry-leverandøren er ikke laget ennå");
    default:
      throw new ProviderNotConfiguredError(`Ukjent TRANSLATE_PROVIDER: ${name}`);
  }
}

export { createAnthropicProvider, createClaudeProvider } from "./providers/anthropic";
