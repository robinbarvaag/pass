# ADR 0004: Designsystemet først, ui-sdk i utvidelser

**Status:** Vedtatt 2026-12-01

## Kontekst
Anbudet (K06) krever Digdirs Designsystemet som grunnlag: tokens, komponenter, mønstre og UU-veiledning skal brukes der de dekker behovet. Avvik og utvidelser skal begrunnes og dokumenteres. Vi ønsker samtidig et eget komponentbibliotek med shadcn-tankegang, bygget på ui-sdk.

## Beslutning
- `@autopass/ui` er vårt eget bibliotek med tre nivåer:
  - `core`: Designsystemet React, re-eksportert eller tynt wrappet
  - `patterns`: komposisjoner bygget bare av DS-komponenter
  - `extensions`: behov DS ikke dekker
- I `extensions` gir `@ui-sdk/react` atferden (tastatur, fokus og ARIA). Stylingen bruker bare `--ds-*`-tokens. Hver komponent får en DSA-post i avviksregisteret.
- Apper importerer UI bare fra `@autopass/ui`, aldri direkte fra `@ui-sdk/*` eller `@digdir/*`.

## Konsekvenser
- Vi oppfyller K06 og har én tydelig plass for avvik.
- ui-sdk er i beta. Versjonen låses eksakt, og DS-komponenter er fallback.
