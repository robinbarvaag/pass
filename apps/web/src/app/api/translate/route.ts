import { verifyStudioEditor } from "@autopass/cms/studio-user";
import { translationGlossary, translationTarget } from "@autopass/cms/translation";
import { translateBodySchema, translateUnits } from "@autopass/translate";
import { ProviderNotConfiguredError, providerFromEnv } from "@autopass/translate/server";
import { NextResponse } from "next/server";

// A long page in one language is a few parallel model calls.
export const maxDuration = 300;

const error = (status: number, message: string) =>
  NextResponse.json({ error: message }, { status });

/**
 * Translate units for the Studio action «Oversett» (K26/K27). Stateless: the Studio extracts the
 * units, this route protects names, calls the model and validates, and the Studio writes the
 * draft with the editor's own permissions. The API key never reaches the browser.
 * Languages come from LANGS, the glossary from Sanity: nothing language-specific is hard-coded.
 */
export async function POST(request: Request) {
  const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return error(401, "Mangler innlogging fra Studio");
  const user = await verifyStudioEditor(token);
  if (!user) return error(403, "Du må ha skrivetilgang i Studio for å oversette");

  const body = translateBodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return error(400, "Ugyldig forespørsel");
  if (!translationTarget(body.data.target)) {
    return error(400, `Språket «${body.data.target}» er ikke satt opp`);
  }

  let provider: ReturnType<typeof providerFromEnv>;
  try {
    provider = providerFromEnv();
  } catch (e) {
    if (e instanceof ProviderNotConfiguredError) return error(501, e.message);
    throw e;
  }

  try {
    const glossary = await translationGlossary(body.data.target);
    const result = await translateUnits(provider, body.data, { glossary, signal: request.signal });
    // Counts only: never log content.
    console.info(
      `translate ${body.data.target} units=${body.data.units.length} terms=${glossary.terms.length} model=${result.model}`,
      result.usage,
    );
    return NextResponse.json(result);
  } catch (e) {
    console.error("translate failed", e instanceof Error ? e.name : e);
    return error(502, e instanceof Error ? e.message : "Oversettelsen feilet");
  }
}
