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
Bun-workspaces, Turborepo, Biome, TypeScript 6, Vitest. Senere kommer Next.js 16 med embedded Sanity Studio på Vercel.
- `bun run check`: Biome, typecheck og tester. Må være grønn før commit.
- `bun run format`: Biome med skriving.

## Struktur
- `packages/core`: ren TS. Får ikke importere react, next, sanity eller ui.
- `packages/config`: delt tsconfig.

## Konvensjoner
- Kode og identifikatorer på engelsk, brukertekst på bokmål.
- Navngitte eksporter. Default export bare der rammeverket krever det.
- Kravreferanser (K-nr fra PLAN §2) i commit-meldinger.
- Les aldri `.env*`.
