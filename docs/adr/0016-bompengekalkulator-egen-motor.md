# ADR 0016: Bompengekalkulatoren har egen motor på NVDB-data og ferdig utregnede eksempelruter

**Status:** Vedtatt 2026-12-02 (prototype). Rutingen byttes til selvhostet Valhalla og takstene til kundens prisdata hvis opsjonen bestilles.

## Kontekst
K40 (M, opsjon) krever en bompengekalkulator som ikke bruker eksisterende API-er. K41 (E, opsjon) krever at den er intuitiv. PLAN §6.8 beskriver dette:
- selvhostet Valhalla i Azure Norway East
- en egen `toll-engine` med porter fra NVDB objekttype 45 og takster fra kundens prisdata i Neon EU
- gyldne tester
- **aldri** Vegvesens Ruteplantjeneste eller andre eksisterende kalkulator-API-er

AGENTS.md gjentar regelen. Prototypen har ingen ruteserver og ingen prisdata fra selskapene.

## Beslutning
- **Egen motor:** `packages/toll-engine` er ren TypeScript uten avhengigheter og uten nettverk. Kalleren gir den bomstasjonene og ruten.
  - `match.ts` finner stasjonene ruten passerer. Avstanden til ruten må være innenfor en toleranse, som er strammere for stasjoner uten kjent retning og for ramper. Retningen stasjonen tar betalt i, sjekkes også.
  - `quote.ts` priser hver passering ut fra takstgruppe (1 til og med 3,5 tonn, 2 over), drivstoff, rushtid, timesregel og avtale. Begge prisene vises: med og uten avtale.
  - `rules.ts` gir hver justering en kode, en kort chip og en forklaring til «Slik regnet vi». Regler som ikke står i dataene, er merket `assumption`, for eksempel 20 % avtalerabatt og 50 % for nullutslipp.
- **Data hentes én gang, offline:** `bun run --cwd tooling/scripts toll-data` (`tooling/scripts/toll-data.ts`).
  - Bomstasjonene kommer fra NVDB API Les v4, objekttype 45 «Bomstasjon» (Statens vegvesen, NLOD). Kildehenvisningen vises der stasjonene vises.
  - Eksempelrutene er beregnet én gang med den offentlige OSRM-demoen (OpenStreetMap, ODbL) og forenklet.
  - Resultatet ligger i `packages/toll-engine/fixtures/stations.json` og `routes.json`, merket «Eksempeldata — i produksjon: selvhostet Valhalla (PLAN §6.8)».
- **Appen leser bare disse filene.** NVDB er vegdatabasen og OSRM en ruteplanlegger. Ingen av dem er et bompenge-API, og appen kaller dem aldri. Kalkulatoren på `/bompengekalkulator` er et vanlig GET-skjema som virker uten JavaScript, og brukeren velger mellom eksempelstedene. Finnes ikke ruten, sier siden det og viser rutene som finnes.
- **Gyldne tester:** `packages/toll-engine/test/golden.test.ts` har håndregnede turer på en rett veg: treff, retning, rushtid, timesregel, nullutslipp, avtale og tunge kjøretøy. I tillegg kommer `fixtures.test.ts` og `geometry.test.ts`. E2e-testen i `apps/web/e2e/calculator.spec.ts` sjekker at siden ikke kontakter andre enn vår egen server.
- Assistentens verktøy `estimate_toll` bruker den samme motoren på de samme eksempelrutene (ADR 0017).

## Avvik fra planen
- **Ingen Valhalla.** Uten ruteserver kan brukeren ikke skrive inn fritt fra/til-sted. Bare de ferdig utregnede eksempelrutene finnes.
- **Takstene kommer fra NVDB,** ikke fra kundens prisdata i Neon EU. NVDB mangler ofte takst for elbil. Da sier regelen `TARIFF_MISSING` det.
- **Ingen flatbush eller turf.** Geometrien er egen kode (`geometry.ts`).

## Konsekvenser
- Svaret er deterministisk og kan forklares linje for linje. Ingen tredjepart ser hva brukeren søker på (K22, K38).
- Prisene er estimater. Kalkulatoren dekker bare eksempelrutene til Valhalla og ekte takstdata er på plass.
- Motoren tar rute og stasjoner som input. Valhalla og kundens prisdata kan derfor kobles på uten å endre utregningen.
