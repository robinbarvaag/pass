# autopass (test-prototype)

Privat test av hvor langt vi kommer på kort tid med en løsning på anbudet «Nye autopass.no» (`SSA-B Bilag 1-7.docx`). Selve tilbudet skrives ikke her. Plan: [docs/PLAN.md](docs/PLAN.md). Les seksjonen «Omfang» først.

## Ufravikelige regler
- Designsystemet (Digdir) først. ui-sdk bare der DS mangler noe (ADR 0004). Hvert avvik dokumenteres.
- WCAG 2.1 AA for både nettsted og Studio.
- 5 språk: nb, en, es, de, pl.
- Ingen sporing og ingen personopplysninger om bilister. Data i EU/EØS.
- Kalkulatoren (opsjon) bruker aldri eksisterende bompenge-API-er.
- Ruting til riktig selskap skjer bare via `resolveActor` i `@autopass/core/routing`.

## Stack og kommandoer
Bun-workspaces, Turborepo, Biome, TypeScript 6, Vitest, Next.js 16 (cacheComponents) med embedded Sanity Studio på `/studio`. Én `.env.local` i rotmappen; `next.config.ts` og `sanity.cli.ts` laster den.
- `bun run check`: Biome, typecheck og tester. Må være grønn før commit.
- `bun run format`: Biome med skriving.
- `bun run dev`: nettsted på http://localhost:3000, Studio på http://localhost:3000/studio.
- `bun run typegen`: henter skjema og genererer `packages/cms/sanity.types.ts`. Kjør etter endring i skjema eller spørringer.
- `bun run seed:sanity`: tørrkjøring av innholdet i `content/autopass-no`. `--apply` skriver til Sanity (createOrReplace på faste id-er). Datasettet kan ha oversettelser fra Studio: ikke kjør `--apply` uten å vite at det er trygt.
- `bun run --cwd tooling/scripts statement:apply`: tørrkjøring for tilgjengelighetserklæringen (K10). `--apply` oppretter manglende dokumenter og lenken i bunnmenyen; trygt å kjøre flere ganger.
- Tester for nettstedet ligger i `apps/web/test` (Vitest, kjøres av `bun run check`).
- `bun run e2e`: Playwright + axe mot nettstedet (`apps/web/e2e`, 390/820/1440 og uten JS). Bruker serveren på :3000 (eller starter `bun run dev`), `E2E_BASE_URL` for en annen. Kjøres med Node, ikke Bun, og er ikke med i `check`. Første gang: `bunx playwright install chromium`. Start dev-serveren på nytt etter `bun install`.
- Etter produksjonsdeploy: `bun run --cwd apps/web studio:register` (registrerer Studio og deployer skjemaet). Ikke `sanity deploy` uten `--external`.

## Struktur
- `apps/web`: nettsted + Studio. UI bare fra `@autopass/ui`, Sanity bare via `@autopass/cms`.
- `packages/core`: ren TS. Får ikke importere react, next, sanity eller ui.
- `packages/cms`: skjema, struktur, Studio-konfig, spørringer (`defineQuery`), client/live. Får ikke importere `@autopass/ui`. Ordforråd i `src/vocab.ts`.
- `packages/ui`: komponentbibliotek (Designsystemet + mønstre + ui-sdk-utvidelser). Får ikke importere next, sanity eller cms.
- `packages/tokens`: Designsystemet-tema `signal`.
- `packages/config`: delt tsconfig.
- `tooling/scripts`: seed, postnummer, inspo.

## Sanity
- Dokument-id-er uten punktum (`actor-ferde`, ikke `actor.ferde`). Punktum gjør dokumentet privat.
- Felt-i18n: `task`, `actor`, `fritakType`, `rule`, `home`, `navigation`, `settings`. Dokument-i18n: `page`, `notice`.
- GROQ løser språk med fallback til nb, så komponenter aldri ser i18n-arrays.
- `stegaClean()` på alle verdier som brukes som verdi (href, data-color, id, lang).

## Konvensjoner
- Kode og identifikatorer på engelsk, brukertekst på bokmål.
- Navngitte eksporter. Default export bare der rammeverket krever det.
- Kravreferanser (K-nr fra PLAN §2) i commit-meldinger.
- Les aldri `.env*`.
