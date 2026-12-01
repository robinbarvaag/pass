# Oversettelse med KI i Studio (nb → en, es, de, pl)

Status: steg T-1 til T-3 er bygget, 2026-12-01. Gjelder K26/K27 og E27 (PLAN §5.4–5.5). Erstatter DeepL som førstevalg i PLAN §5.5 for denne prototypen.

## Kort fortalt

- **En egen «Oversett»-knapp i Studio**, ikke Sanity AI Assist. Vi eier prompt, validering og leverandør.
- **Leverandøren kan byttes.** `@autopass/translate` har `TranslationProvider`: enheter inn, enheter ut. Anthropic-API-et nå, Microsoft Foundry senere (`TRANSLATE_PROVIDER=anthropic|foundry`). Grensesnittet vet ingenting om Sanity eller tagger, så Foundry kan kjøre Claude eller en annen modell.
- **Ingen agent, en pipeline.** Ett strukturert kall per bit av dokumentet og språket. Ingen modellstyrt løkke.
- **Alt skrives til utkast** med redaktørens egne rettigheter. Redaktøren ser over og publiserer.
- **Ingenting språkspesifikt i koden.** Språkene kommer fra `LANGS` i `packages/cms/src/languages.ts`. Ordlisten ligger i Sanity, og navn som ikke skal oversettes hentes fra selskapene.

## Legge til et språk

1. Legg språket i `LANGS` med `translationNote` (tiltaleform og konvensjoner, på engelsk), f.eks. `{ id: "uk", title: "Українська", nativeName: "Українська", translationNote: "…" }`.
2. Legg inn godkjente termer for språket i Studio under **Oversettelse → Ordliste**.
3. Legg til UI-tekstene for nettstedet i `apps/web/src/lib/i18n.ts`.

Studio, «Oversett»-knappen, ruten og nettstedet leser alle samme liste. Språknavnet til modellen hentes med `Intl.DisplayNames`, så det finnes ingen egen navneliste å holde i synk.

## Arkitektur

```
Studio (nettleser)                      /api/translate (server)            Leverandør
───────────────────                     ──────────────────────             ──────────
1. Trekk ut enheter fra nb          ──► 2. Sjekk Studio-token mot Sanity
                                        3. Hent ordliste + navn fra Sanity, notat fra LANGS
                                        4. Beskytt navn/URL/telefon (<kN>)
                                        5. Del opp, kall leverandør    ──► Claude (Anthropic / Foundry)
                                        6. Valider, prøv feilede én gang, fjern <kN>
7. Sett inn i dokumentet           ◄──
8. Skriv utkast (patch / transaksjon)
```

| Del | Sted | Hva |
|---|---|---|
| Kjerne | `packages/translate/src` | Uttrekk, beskyttelse, Portable Text ↔ tagget tekst, validering, innsetting, prompt, oppdeling. Ren TS, trygg i Studio-bundlen. |
| Leverandør | `packages/translate/src/providers/anthropic.ts`, eksport `@autopass/translate/server` | `createClaudeProvider({ client })`. Strukturert output (JSON Schema), `effort: "low"`, ordliste cachet, server-side `fallbacks` ved avslag. |
| Rute | `apps/web/src/app/api/translate/route.ts` | Tilstandsløs. Ingen Sanity-skriving, ingen nøkkel i nettleseren. Logger bare antall og tokens. |
| Tilgang | `packages/cms/src/studio-user.ts` | `verifyStudioEditor(token)`: `/users/me` mot prosjektet, krever en rolle som kan skrive utkast. |
| Ordliste | `packages/cms/src/schema/documents/glossary-term.ts`, `packages/cms/src/translation.ts` | Dokumenttypen `glossaryTerm` (felt-i18n: nb = termen, andre språk = godkjent oversettelse, eller «oversettes ikke»). Ruten leser publiserte termer og alle selskapsnavn ved hvert kall. |
| Knapp | `packages/cms/src/actions/translate.tsx` | Dokumenthandling «Oversett» på alle felt-i18n-typer og på nb-dokumenter av `page`/`notice`. |

Studio bruker `auth.loginMethod: "token"`, ellers kan ikke handlingen lese tokenet til redaktøren. Redaktører som var logget inn med cookie, må logge inn én gang til.

### Hva er en enhet

- **Felt-i18n** (`task`, `actor`, `fritakType`, `rule`, `home`, `navigation`, `settings`): hver `internationalizedArrayString/Text` med nb-verdi. `Url`-verdier oversettes aldri. Id = Sanity-sti, f.eks. `handoffs[_key=="h0"].label`.
- **Dokument-i18n** (`page`, `notice`): `title`, `lead`, `question`, `role`, `slug.current` og hver Portable Text-blokk, også i viktig-bokser og svar. Spans slås sammen til én streng med `<mN>` for marks, så setningen oversettes som helhet:
  `Kontakt <m0>det utstederselskapet</m0> du har avtale med.`
- **Beskyttet** med `<kN>` på serveren: AutoPASS-navnene, alle selskapsnavn fra Sanity, ordlistetermer merket «oversettes ikke», URL-er, e-post og telefonnumre. Innholdet må komme tilbake uendret.
- Uttrekket bruker en hviteliste over felt. Referanser, `_key`, id-er, `source` og URL-felt kan ikke bli oversatt ved et uhell.

### Validering (feil blokkerer, advarsler vises)

- **Feil:** id mangler eller forekommer flere ganger, tom tekst, `<mN>` mangler, finnes flere ganger, er nøstet eller ukjent, eller `<kN>` er endret. Enheter med feil prøves én gang til. Feiler de igjen, rapporteres de og settes ikke inn.
- **Advarsel:** ordlisteterm ikke brukt, lengde utenfor 0,5–2× kilden (bare tekster på minst 24 tegn).
- Kallet stopper på `stop_reason` `refusal` eller `max_tokens`, før svaret leses. Et halvt svar blir aldri et utkast.

### Skriving

- **Felt-i18n:** én samlet patch via `useDocumentOperation().patch`. Eksisterende verdi får `set` på elementet, ny verdi får `insert after [-1]`, så språkene ikke overskriver hverandre. Standard er «bare felt som mangler», så manuelle oversettelser beholdes.
- **Dokument-i18n:** nytt utkast `drafts.page-<språk>-<slug>` og kobling i `translation.metadata`, med samme form som document-internationalization lager (`language` og svak referanse). Finnes språket allerede, hoppes det over, med mindre redaktøren velger «Alle valgte språk». Da erstattes utkastet.

## Prøve uten Studio

```
bun run translate:try --doc task-finn-bps --lang en
bun run translate:try --doc page-nb-klage --lang de
```

Skriptet kjører pipelinen på ett seed-dokument og skriver ut oversettelse, feil, advarsler og tokenbruk. Det bruker selskapsnavnene fra seed og notatene fra `LANGS`, men ikke ordlisten i Sanity. Det skriver ingenting til Sanity. Det trenger `ANTHROPIC_API_KEY` i `.env.local` (nøkkel fra platform.claude.com med betaling per bruk; claude.ai-abonnementet kan ikke brukes fra kode). Valgfritt: `TRANSLATE_MODEL` (standard `claude-opus-5-5`).

## Før oversettelser publiseres

`seed:sanity --apply` bruker `createOrReplace`. En publisert oversettelse i et seedet dokument blir borte neste gang noen kjører seed. Seeden må gå over til `createIfNotExists` eller bare sette nb-feltene før vi publiserer oversettelser. Det hører hjemme i `tooling/scripts/seed-sanity.ts` og er ikke gjort på denne branchen, fordi den filen har ukommitterte endringer i hovedmappa.

## Kostnad (overslag, erstattes med målt `usage`)

Evalueringscaset i PLAN §5.5 er 30 sider × 4 språk ≈ 0,5 M tegn ≈ 150 k tokens kilde. Per språk blir det ≈ 150 k inn og 170 k ut. Med `claude-opus-5-5` ($4 / $20 per M) er det ≈ $4 per språk og ≈ $16 for alle fire. Ruten logger `usage` per kall.

## Rekkefølge

| # | Oppgave | Status |
|---|---|---|
| T-1 | `packages/translate`: uttrekk, beskyttelse, validering og innsetting, med tester på seed-dataene | Ferdig. Rundtur nb → identitet → nb gir samme dokument for alle seed-dokumenter |
| T-2 | Anthropic-leverandør + `/api/translate` med tilgangssjekk | Ferdig. Testet med falsk klient og mot ruten (401/403). Ikke kjørt mot modellen ennå: mangler nøkkel |
| T-3 | Dokumenthandling «Oversett» i Studio | Bygget og typesjekket. Ikke klikket gjennom i Studio ennå |
| T-4 | Første ekte kjøring og liten eval: 20 enheter × 4 språk. Deterministiske sjekker 100 %, fagperson scorer et utvalg | Neste |
| T-5 | Seed slutter å erstatte dokumenter (se over) | Før publisering |
| T-6 | `foundry`-leverandør: `createClaudeProvider({ client: new AnthropicFoundry(...), serverFallbacks: false })`, så eval på nytt. Sjekk EU-region for Claude på Foundry (data i EU/EØS) | Senere |
| T-7 | Utdatert-sporing: `translationSource { sourceHash, method, model, translatedAt }` per verdi, og merket «Utdatert» | Senere |
| T-8a | Ordliste som dokumenttype (`glossaryTerm`), språk fra `LANGS` | Ferdig |
| T-8b | Overstyringer (`translationOverride`, finn → erstatt etter oversettelse) og oversettelsessenter med dekningsrapport | Senere |

## Åpne spørsmål

- Ordlisten er tom. Forslag til første termer (en): bompengeselskap → toll company, utsteder → issuer, brikke → tag (aldri «chip»), bomstasjon → toll station, fritak → exemption, rabatt → discount. Termer for `es`, `de` og `pl` bør en fagperson velge.
- Tiltaleformen i `LANGS` («Sie» på tysk, «usted» på spansk, imperativ på polsk) bør bekreftes av en fagperson.
