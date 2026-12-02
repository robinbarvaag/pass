# ADR 0003: `resolveActor` er eneste vei til riktig selskap

**Status:** Vedtatt 2026-12-02 (prototype)

## Kontekst
K31 krever at postnummer og/eller kart gir riktig BPS. K32 krever få steg og færre feilvalg, og K35 at løsningen er klar for selvbetjening. Målet G2 er at brukeren finner aktøren hun skal kontakte. PLAN §6.4 beskriver én deterministisk motor med fire rutenøkler: bosted, fakturaavsender, avtale/kjøretøy og bomstasjon. Motoren betjener veivisere, postnummervelger, søk, assistent og kalkulator: én motor, mange dører.

## Beslutning
- **Én funksjon:** `resolveActor(ctx, data)` i `packages/core/src/routing/resolve-actor.ts`. Den er ren og deterministisk TypeScript, uten nettverk og uten react, next, sanity eller ui.
- **Eneste vei (AGENTS.md):** Alt som avgjør hvilket selskap brukeren skal til, kaller `resolveActor`:
  - veiviserne (`apps/web/src/flows/state.ts` spiller svarene i adressen gjennom motoren ett spørsmål om gangen)
  - kartet og kommunelisten (`apps/web/src/app/(site)/[locale]/bompengeselskap-kart/page.tsx`)
  - assistentens verktøy `resolve_actor` (`packages/assistant/src/tools.ts`)
- **Oppgaver:** `finn-bps`, `fritak`, `faktura`, `klage`, `kontakt` og `brikke`.
- **Svar:** `actor` (ett selskap, med grunn og formål for overleveringen), `choose` (brukeren velger blant flere, for eksempel utsteder), `ask` (motoren mangler et svar og spør heller enn å gjette) og `none` (Svalbard, postboks, ukjent eller ugyldig postnummer).
- **Data:** `RoutingData` valideres med zod (`routingDataSchema` i `packages/core/src/routing/types.ts`).
  - Eksempeldataene ligger i `packages/core/fixtures/demo-routing.json`. Filen genereres av `tooling/scripts/bring-postcodes.ts` fra Brings postnummerregister (kategoriene G, B, F, P og S), koblet mot en **tenkt** fordeling av fylker på selskap. Kundens postnummerliste erstatter den.
  - Sanity legger bare til fritakstyper og bomprosjekter (ADR 0002). Hvem som eier hva, avgjøres fortsatt av motoren.
- **Gyldne tester:**
  - `packages/core/test/routing/resolve-actor.test.ts` har 51 tilfeller på eksempeldata (`sample-data.ts`): kommuner, tvetydige postnummer, postboks, Svalbard, avtale ja/nei/vet ikke, utenlandsk kjøretøy, tunge kjøretøy og ukjent fritakstype. I tillegg testes det at motoren er deterministisk, og at alle selskap den svarer med finnes i dataene.
  - `demo-fixture.test.ts` sjekker at den genererte filen dekker alle kommuner.
  - Reisene testes ende til ende i `apps/web/e2e/postcode.spec.ts` og `journeys.spec.ts`.

## Avvik fra planen
- **Fire svartyper.** PLAN §6.4 har `actor`, `ask` og `none`. Koden har i tillegg `choose`.
- **Ingen statisk rutings-JSON.** PLAN §3.6 kompilerer `RoutingData` fra Sanity og serverer den på `/api/routing`. Prototypen importerer fixture-filen direkte.
- **Konvensjon, ikke lint.** Regelen om eneste vei håndheves av AGENTS.md og gjennomgang, ikke av et lint-regelsett.
- **Ingen signatur ennå.** Testene er ikke signert av BPS-ene. Det skjer i u8 (M2), med kundens postnummerliste.

## Konsekvenser
- Én feilretting i motoren gjelder alle dørene samtidig, og de gyldne testene fanger utilsiktede endringer i rutingen.
- Tilstanden ligger i adressen og spilles av på nytt for hver forespørsel. Det trengs ingen database, ingen informasjonskapsler, og alle reiser virker uten JavaScript.
- Eksempeldataene er ikke kundens fordeling (Akershus er for eksempel delt mellom Fjellinjen og Vegfinans i virkeligheten). De må byttes før noe kan brukes som fasit.
