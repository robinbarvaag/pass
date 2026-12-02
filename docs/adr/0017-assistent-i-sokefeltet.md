# ADR 0017: Assistenten svarer i «Søk eller spør», uten chatboble og uten lagring

**Status:** Vedtatt 2026-12-02 (prototype). Modellen flyttes til en EU-deployment (D-14) før assistenten brukes med ekte brukere.

## Kontekst
K42 (M, opsjon) krever en chatbot forankret i innholdet, som svarer på spørsmål med naturlig språk. K43 (E, opsjon) krever brukervennlige, handlingsorienterte svar. PLAN §6.9 beskriver:
- samme felt som «Søk eller spør», ingen chatboble
- oppfølgingsspørsmål med kontekst, men samtalen holdes bare i nettleseren
- verktøyene `resolveActor`, `startFlow` og `estimateToll`
- at assistenten ikke kan finne på kontakter
- maskering før modell og logging
- eval-sett i CI og modell i EU

K22 og K38 gjelder fullt ut: ingen personopplysninger om bilister lagres, og ingen sporing.

## Beslutning
- **Samme felt som søket.** Et spørsmål skrevet i «Søk eller spør» går til `/sok`. Ser det ut som et spørsmål, svarer assistenten i en egen seksjon under søkeresultatene (`apps/web/src/app/(site)/[locale]/sok/page.tsx`).
  - Panelet (`packages/ui/src/assistant/assistant-panel.tsx`) er en vanlig del av siden med overskrift. Det er ingen chatboble og ingen flytende knapp.
  - Svaret er merket «KI», og før første spørsmål står det «Ikke skriv personopplysninger …».
  - Uten JavaScript sier panelet at det trenger JavaScript, og søkeresultatene står.
- **Historikken finnes bare i nettleseren.** Samtalen ligger i React-tilstand, speilet i `sessionStorage` for fanen, så den overlever et klikk til en kilde og tilbake (`apps/web/src/assistant/assistant-section.tsx`).
  - «Ny samtale» nullstiller den.
  - Nettleseren sender hele samtalen med hvert spørsmål. Serveren lagrer ingenting og logger bare tall: tid, runder, kort, kilder, antall maskerte verdier og stoppgrunn. Aldri spørsmålet, svaret eller adressen (`apps/web/src/app/api/assistant/route.ts`).
- **Maskering to ganger.** `packages/assistant/src/mask.ts` erstatter fødselsnummer, registreringsnummer, e-post, telefon og lange nummer med plassholdere. Det skjer i nettleseren før sending og på nytt på serveren, og brukeren får beskjed.
- **Forankret i innholdet.** `retrieval.ts` deler publisert Sanity-innhold for språket i avsnitt og rangerer dem med den deterministiske søkerangeringen fra `@autopass/core/search` og BM25. Et kort oppfølgingsspørsmål rangeres også sammen med spørsmålet før, og listene slås sammen med RRF. Modellen får nummererte kilder og må sitere `[n]`.
- **Verktøy** (`tools.ts`), kjørt av vår egen route handler:
  - `resolve_actor` bruker bare `resolveActor` (ADR 0003).
  - `start_flow` lenker inn i veiviseren med de samme URL-parametrene som veiviseren selv.
  - `estimate_toll` bruker vår egen `@autopass/toll-engine` på eksempelrutene (ADR 0016), aldri et eksisterende bompenge-API.

  Resultatene vises som handlingskort for selskap, veiviser og bompengeestimat (K43).
- **Hviteliste for kontakter.** `contacts.ts` (`ContactAllowList`) slipper bare gjennom telefonnummer, e-post og lenker som står i en kilde eller et verktøyresultat. Alt annet fjernes i koden før teksten strømmes til nettleseren. Det står altså ikke bare i prompten.
- **Leverandørgrensesnitt.** Modellen ligger bak `AssistantModel` (`provider.ts`). `server.ts` velger leverandør med `ASSISTANT_PROVIDER` og modell med `ASSISTANT_MODEL`. Verktøysløkka (`run.ts`) vet ikke hvilken leverandør som svarer.
- **Misbruk:** Bare egne sider får kalle ruten (origin-sjekk). Forespørselen har en størrelsesgrense, og hver klient har en grense per minutt og per time i minnet.
- **Kvalitet:** `packages/assistant/eval/questions.json` (20 dialoger på nb og en, også med oppfølgingsspørsmål) kjøres med `bun run --cwd packages/assistant eval` mot et kjørende nettsted. Enhetstestene bruker en skriptet modell uten nettverk.

## Avvik fra planen
- **Modellen er ikke i EU.** Prototypen kaller Anthropic API. Bare `anthropic` er laget; `bedrock-eu` og `foundry` gir feilen «not set up yet». Maskerte spørsmål sendes dermed ut av EU/EØS, og det oppfyller ikke K38. EU-deployment (D-14) må på plass før ekte bruk.
- **Ingen database.** Det finnes ingen embeddings, ingen pgvector og ingen publiseringswebhook til `/api/index`. Gjenfinningen skjer i minnet på publisert innhold.
- **Ingen tilbakemelding.** Det finnes ingen 👍/👎 med siterte dokument-id-er.
- **Mindre eval-sett.** Settet har 20 dialoger, ikke rundt 200 spørsmål per språk, og det kjøres ikke i CI fordi det trenger en API-nøkkel.
- **Ingen BotID eller WAF.** Grensene ligger i minnet i én prosess.

## Konsekvenser
- Ingen samtaler lagres noe sted, og det trengs ikke samtykke. Lukkes fanen, er samtalen borte.
- Ingen kontaktopplysning i et svar kommer fra modellens egen hukommelse. Hvem brukeren skal til, avgjøres av den samme motoren som veiviserne bruker.
- Byttet til en EU-modell skjer i `provider.ts` og `server.ts`, uten endringer i løkka, verktøyene eller grensesnittet.
