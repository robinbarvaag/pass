# ADR 0002: Innholdsmodell med i18n på felt- og dokumentnivå, seeden som kilde

**Status:** Vedtatt 2026-12-02 (prototype)

## Kontekst
K26 krever minst fem språk fra lansering, og K27 skalerbar oversettelse. PLAN §5.3 og §5.4 beskriver en hybrid modell: felt-i18n for strukturert innhold og dokument-i18n for lengre tekst, med nb som kilde. I prototypen redigerer ingen i Studio. Innholdet er hentet fra dagens autopass.no og skal kunne bygges opp på nytt i Sanity når som helst.

## Beslutning
- **nb er alltid kilden.** Språkene er nb, en, es, de og pl, i én liste i `packages/cms/src/languages.ts` (`LANGS`). Studio, nettstedet, handlingen «Oversett» og oversettelsesruten leser den samme listen.
- **Felt-i18n** (`sanity-plugin-internationalized-array`) for strukturert innhold: `task`, `actor`, `fritakType`, `rule`, `home`, `navigation`, `settings` og `glossaryTerm`. Teksten ligger som en array per språk i ett dokument. Ordlisten (`glossaryTerm`) er grunnlaget for oversettelsen og oversettes ikke selv.
- **Dokument-i18n** (`@sanity/document-internationalization`) for lengre tekst: `page` og `notice`. Det er ett dokument per språk, koblet med `translation.metadata`. Standardmalene uten språk er skjult i Studio.
- **GROQ løser språket, med fallback til nb** (`coalesce(...[language == $lang]..., ...[language == "nb"]...)` i `packages/cms/src/queries`). Komponentene ser aldri i18n-arrays. Der teksten faller tilbake, returnerer spørringen også språket teksten er skrevet på, så nettstedet kan merke den med `lang="nb"` (WCAG 3.1.2).
- **`stegaClean()`** brukes på alle verdier som brukes som verdi, for eksempel href, `data-color`, id og `lang`.
- **Dokument-id-er er faste, uten punktum** (`actor-ferde`, ikke `actor.ferde`). Et punktum gjør dokumentet privat.
- **Seeden er kilden i prototypen:**
  - Innholdet ligger i git: `content/autopass-no/*.json` (hentet fra autopass.no 2026-12-01, med kildeadressen for hver side) og oversettelsene og ordlisten i `content/autopass-no/i18n/`.
  - `tooling/scripts/sanity/build-seed.ts` bygger alle dokumentene. Den er ren: ingen nettverk og ingen miljøvariabler.
  - `bun run seed:sanity` er en tørrkjøring som validerer. `--apply` laster opp BPS-logoene og skriver alt med `createOrReplace` i én transaksjon. `--reset-drafts` sletter utkast som ellers ville skjult seeden.
  - Maskinoversatt innhold merkes «KI-oversatt, ikke kvalitetssikret».
- **Rutingdata er ikke innhold.** Postnummer, kommuner og selskap ligger i `packages/core/fixtures/demo-routing.json` (ADR 0003). Fra Sanity kommer bare fritakstypene og bomprosjektene, som legges oppå (`apps/web/src/flows/routing-data.ts`). Feltet `task.engineTask` kobler en oppgave til en veiviser i motoren.

## Avvik fra planen
- **Færre dokumenttyper.** PLAN §5.3 har blant annet `flow`, `outcome`, `stepByStep`, `audiencePage`, `postcodeMapping`, `tollStation`, `uiString`, `language`, `translationOverride` og `accessibilityStatement`. Prototypen har ti dokumenttyper: `task`, `page`, `actor`, `fritakType`, `rule`, `notice`, `home`, `navigation`, `settings` og `glossaryTerm`.
- **Tekst i kode.** Spørsmålene i veiviserne og grensesnittekstene ligger i koden (for eksempel `apps/web/src/flows/strings.ts`), ikke som `flow`- og `uiString`-innhold.
- **Erklæringen er en side.** Tilgjengelighetserklæringen er et `page`-dokument per språk (`tooling/scripts/sanity/statement.ts`), ikke en egen singleton.
- **Språk i kode.** Et nytt språk legges til i `LANGS` (og grensesnittekstene i `apps/web`), ikke som et `language`-dokument uten kodeendring.

## Konsekvenser
- Datasettet kan bygges på nytt fra git når som helst. Endringer i innholdet vises som diff i en commit.
- Endringer gjort direkte i Studio blir overskrevet ved neste `--apply`. Før redaktører tar over, må seeden bli en engangsmigrering.
- Felt-i18n gir ett dokument å vedlikeholde per aktør eller oppgave, og en oversettelse kan ikke miste ID-er eller referanser. Dokument-i18n gir egne utkast og egen publisering per språk for lange sider.
- Typene PLAN beskriver, men som mangler (veiviser-bygger, utfall, målgruppesider og oversettelsessenter), må modelleres før T-16 og T-17 kan bli ferdige.
