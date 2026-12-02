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
- `bun run seed:sanity`: tørrkjøring av innholdet i `content/autopass-no`. `--apply` skriver til Sanity (createOrReplace på faste id-er, idempotent). Seeden er innholdskilden: ingen redigerer i Studio, så innhold endres i `content/autopass-no` eller `tooling/scripts/sanity/build-seed.ts`.
- `bun run --cwd tooling/scripts statement:apply`: tørrkjøring for tilgjengelighetserklæringen (K10). Erklæringens to page-dokumenter skrives bare herfra, ikke av seeden; `--apply` oppretter dem og lenken i bunnmenyen (seeden har samme lenke). Trygt å kjøre flere ganger.
- `bun run --cwd tooling/scripts region-map`: henter kommunegrensene fra Kartverket og skriver `packages/core/fixtures/region-map.json` (kartet på `/bompengeselskap-kart`).
- `bun run --cwd packages/assistant eval`: assistentens eval mot `/api/assistant` på :3000. Krever `ANTHROPIC_API_KEY` (ellers 501) og koster API-kall.
- Tester for nettstedet ligger i `apps/web/test` (Vitest, kjøres av `bun run check`).
- `bun run e2e`: Playwright + axe mot nettstedet (`apps/web/e2e`, 390/820/1440 og uten JS). Bruker serveren på :3000 (eller starter `bun run dev`), `E2E_BASE_URL` for en annen. Kjøres med Node, ikke Bun, og er ikke med i `check`. Første gang: `bunx playwright install chromium`. Start dev-serveren på nytt etter `bun install`.
- `bun run --cwd tooling/scripts requirements`: sjekker kravmatrisen `docs/tender/requirements.yaml` (alle id-er, gyldige verdier, at bevis-stiene finnes). Testen i `bun run check` krever også at statusen stemmer med `apps/web/src/roadmap/data.ts`, så endre de to sammen.
- Offentlig API: `/api/v1/{tasks,actors,route,toll-estimate}`, OpenAPI 3.1 på `/api/v1/openapi.json`. Dokumentasjon i [docs/api.md](docs/api.md). OpenAPI-dokumentet bygges fra de samme konstantene som valideringen; endre dem i `apps/web/src/lib/public-api`, ikke i en egen fil.
- Etter produksjonsdeploy: `bun run --cwd apps/web studio:register` (registrerer Studio og deployer skjemaet). Ikke `sanity deploy` uten `--external`.

## CI
- `.github/workflows/ci.yml` kjører på pull request og push til `main`: `bun install --frozen-lockfile`, `bun run check`, `bun run build` (Turbo, bygger også Storybook) og Playwright + axe mot `next start` på :3100. Rapporten lastes opp når noe feiler.
- GitHub-secrets: `SANITY_PROJECT_ID`, `SANITY_DATASET` og `SANITY_API_READ_TOKEN`.
- Slik kjører du det lokalt: `bun run check`, `bun run build`, så `SITE_ORIGIN=http://localhost:3100 bun run --cwd apps/web start -- --port 3100` (proxyen henter sidelista for 404 fra `SITE_ORIGIN`, på Vercel fra `VERCEL_URL`, aldri fra Host-headeren) og `E2E_BASE_URL=http://localhost:3100 bun run e2e`. Stopp serveren etterpå.
- Sikkerhetsheaderne (CSP, HSTS, Permissions-Policy) ligger i `apps/web/next.config.ts` (ADR 0015). `/.well-known/security.txt` har en plassholderadresse som kunden må bytte ut.

## Struktur
- `apps/web`: nettsted + Studio. UI bare fra `@autopass/ui`, Sanity bare via `@autopass/cms`. Det offentlige API-et ligger i `src/app/api/v1` (handlere) og `src/lib/public-api` (logikk).
- `docs/adr`: arkitekturbeslutninger. `docs/tender/requirements.yaml`: kravmatrisen.
- `apps/handbook`: Storybook. `bunx storybook build -o storybook-static` må gå gjennom.
- `packages/core`: ren TS. Får ikke importere react, next, sanity eller ui. Ruting, søk (også «fra X til Y») og fixtures (demo-ruting, kartdata).
- `packages/toll-engine`: bompengekalkulatorens motor, bare med egne data (aldri eksisterende bompenge-API-er).
- `packages/assistant`: KI-assistenten (server-only): maskering, gjenfinning, verktøy og modellkall bak `apps/web/src/app/api/assistant`.
- `packages/cms`: skjema, struktur, Studio-konfig, spørringer (`defineQuery`), client/live. Får ikke importere `@autopass/ui`. Ordforråd i `src/vocab.ts`.
- `packages/ui`: komponentbibliotek (Designsystemet + mønstre + ui-sdk-utvidelser). Får ikke importere next, sanity eller cms. Én sidekant for alt: `.pass-container` i `styles/layout.css`. Nye CSS-filer importeres i `styles/ui.css`, nye mapper eksporteres i `src/index.ts`. Komponenter med state trenger `"use client"`.
- `packages/tokens`: Designsystemet-tema `signal`.
- `packages/config`: delt tsconfig.
- `tooling/scripts`: seed, tilgjengelighetserklæring, postnummer, bompengedata, kartdata, inspo.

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
