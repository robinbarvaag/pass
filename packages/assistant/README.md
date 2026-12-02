# @autopass/assistant

Opsjon 2, assistenten (PLAN §6.9, K42/K43). Ren server-TypeScript: maskering, gjenfinning, prompt,
verktøy, modell-leverandør og verktøysløkka. Nettleseren importerer bare `./mask` og `./protocol`.

## Flyt for ett spørsmål

1. **Maskering** (`mask.ts`): fødselsnummer, registreringsnummer, e-post, telefon og lange nummer
   erstattes med plassholdere i nettleseren før sending, og på nytt på serveren.
2. **Gjenfinning** (`retrieval.ts`): publisert Sanity-innhold for språket (oppgaver, sider, regler,
   fritakstyper og selskaper) deles i avsnitt og rangeres med den deterministiske rangeringen fra
   «Søk eller spør» (`@autopass/core/search`) og BM25. Et kort oppfølgingsspørsmål rangeres også
   sammen med spørsmålet før, og listene slås sammen med RRF. De beste avsnittene sendes nummerert til
   modellen, som må sitere `[n]`.
3. **Modell og verktøy** (`run.ts`, `tools.ts`): `resolve_actor` (bare `resolveActor`),
   `start_flow` (lenke inn i veiviseren med samme URL-parametere som `apps/web/src/flows/state.ts`) og
   `estimate_toll` (vår egen `@autopass/toll-engine` på eksempelrutene, aldri et eksisterende
   bompenge-API). Verktøyene kjøres av route-handleren vår, og resultatet vises som handlingskort.
4. **Kontakter** (`contacts.ts`): telefonnummer, e-post og lenker i svaret må stå i en kilde eller et
   verktøyresultat. Alt annet fjernes i koden før teksten strømmes til nettleseren.

## Data og personvern

- Samtalen finnes bare i nettleseren (React-tilstand, speilet i `sessionStorage` for fanen). Serveren
  lagrer ingenting og logger bare tall: tid, runder, kort, kilder, maskerte verdier og stoppgrunn.
- Prototypen kaller Anthropic API (`claude-opus-5-5`, overstyres med `ASSISTANT_MODEL`).
  **Produksjon** bruker en EU-deployment (PLAN D-14: Claude via Bedrock EU/Foundry eller Mistral EU)
  bak samme `AssistantModel`-grensesnitt (`provider.ts`, `server.ts`).
- **Produksjon** henter grunnlaget fra en publiseringswebhook → `/api/index`, chunker per flytnode og
  utfall, og lagrer embeddings i Neon EU pgvector + `tsvector`, slått sammen med RRF. Prototypen har
  ingen database og ingen embeddings.

## Kommandoer

- `bun run --cwd packages/assistant test`: maskering, kontaktlisten, rangering, verktøyvalidering og
  løkka med en skriptet modell (ingen nettverk).
- `bun run --cwd packages/assistant eval`: kjører `eval/questions.json` mot `POST /api/assistant` på
  et kjørende nettsted (`ASSISTANT_EVAL_URL`, standard `http://localhost:3000`). Koster litt på
  nøkkelen serveren bruker.

## Miljø

- `ANTHROPIC_API_KEY` (påkrevd for prototypen), `ASSISTANT_MODEL` (valgfri),
  `ASSISTANT_PROVIDER` (`anthropic`; `bedrock-eu`/`foundry` er ikke laget ennå).
