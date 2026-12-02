# ADR 0001: Monorepo med Bun og Turborepo, Next 16 og embedded Sanity

**Status:** Vedtatt 2026-12-01 (D-04, D-05), skrevet ned 2026-12-02 (prototype)

## Kontekst
Anbudet krever frontend og backend (K15), åpne API-er (K19), live forhåndsvisning (K20) og at kunden godkjenner språk, arkitektur og rammeverk før start (K16). PLAN §3 beskriver stacken. Nettstedet, Studio, komponentbiblioteket, håndboka og de rene motorene skal kunne utvikles og testes sammen, men med tydelige grenser mellom pakkene.

## Beslutning
- **Bun-workspaces** (`apps/*`, `packages/*`, `tooling/*`) med pakkenavn `@autopass/*` (D-04). Bun er pakkehåndterer og skriptkjører (D-05). Versjonen står i `packageManager` i `package.json`, og `bunfig.toml` låser alle avhengigheter eksakt. TypeScript, Vitest og zod deles via Bun-catalog.
- **Turborepo** kjører `build`, `typecheck`, `test` og `dev` på tvers av pakkene (`turbo.json`). `bun run check` er Biome + `turbo typecheck test` og må være grønn før commit.
- **Biome** for lint og formatering, ingen ESLint eller Prettier. Default export er bare lov der rammeverket krever det (`biome.jsonc`).
- **TypeScript 6** med strenge innstillinger i `packages/config/tsconfig-base.json`.
- **Next.js 16** (App Router) i `apps/web`, med `cacheComponents: true` og `proxy.ts` for språk, passordsperre og 404. Nettstedet og Studio har hver sin root layout: `(site)/[locale]` og `(studio)`, så nettstedets CSS, `SanityLive`, Visual Editing og språkproxyen ikke lekker inn i Studio.
- **Sanity Studio embedded på `/studio`** i samme Next-app, via `NextStudio` fra `next-sanity`. Studio-konfigurasjonen, skjemaet og spørringene ligger i `packages/cms`. Studio-siden har ingen route segment config, fordi `cacheComponents` avviser den.
- **Én `.env.local` i rotmappen.** `next.config.ts` og `sanity.cli.ts` laster den med `loadEnvConfig` fra `@next/env`.
- **Pakker og grenser** (AGENTS.md):
  - `apps/web`: nettsted og Studio. UI bare fra `@autopass/ui`, Sanity bare via `@autopass/cms`.
  - `apps/handbook`: profilhåndboka i Storybook 11.
  - `packages/core`: ren TS (ruting og søk), uten react, next, sanity eller ui.
  - `packages/cms`: skjema, struktur, Studio-konfig og spørringer, uten `@autopass/ui`.
  - `packages/ui`: komponentbiblioteket (ADR 0004), uten next, sanity eller cms.
  - `packages/tokens`: Designsystemet-temaet.
  - Opsjonene og verktøyene som egne pakker: `toll-engine` (ADR 0016), `assistant` (ADR 0017) og `translate`.
- **Tester:** Vitest i hver pakke. Playwright + axe i `apps/web/e2e` kjøres med Node, aldri med Bun (PLAN §8.1). CI kjører det samme (`.github/workflows/ci.yml`).

## Avvik fra planen
- PLAN §3.13 delte dette på tre ADR-er (0001 Bun + Turborepo, 0002 Next 16 + Cache Components, 0003 Sanity embedded). De er samlet her. Nummer 0002 og 0003 brukes i stedet til innholdsmodellen og rutingmotoren.
- Versjonene i repoet går foran tabellen i PLAN §3.2. I dag gjelder det `bun@1.4.3` (planen sier 1.4.5) og `sanity`/`@sanity/vision` 6.26.0 (planen sier 6.25.0).
- Pakkegrensene i PLAN §3.4 håndheves med Biome `noRestrictedImports` i `biome.jsonc`: core importerer ikke react, next, sanity, cms eller ui; cms importerer ikke ui; ui importerer ikke next, sanity eller cms. Regelen om at ruting bare går via `resolveActor` lar seg ikke uttrykke som en importregel, og følges ved gjennomgang.

## Konsekvenser
- Én commit kan endre motor, komponent, skjema og side samtidig, og `bun run check` tester alt sammen.
- Studio på samme domene gjør forhåndsvisningen same-origin (PLAN §5.6), men Studio og nettsted deler bygg og deploy.
- Next 16 og `cacheComponents` er nytt. Next-dokumentasjonen i `node_modules/next/dist/docs/` gjelder foran det vi kan fra før (`apps/web/AGENTS.md`).
