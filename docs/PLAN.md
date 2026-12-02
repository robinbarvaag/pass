# PLAN – Nye autopass.no (internt kodenavn «Rett vei»)

**Status:** v1.1 · 2026-12-01 · Til lagring som `docs/PLAN.md` i det interne prototyperepoet `c:\development\pass` (se D-06b)
**Kilder:** Bilag 1 (`SSA-B Bilag 1-7.docx`; tekstuttrekket `out.txt` er lest i sin helhet, i tillegg til målgruppegrafikken i `word/media/image12.png` og logoene i `word/media/image1–11`), konseptforslag fra tre spor, dommerpanelets vurdering, forskningsspor (tender, Digdir, Sanity, ui-sdk, UX, themes, agents, stack, infra) og to review-runder (krav/leveranse og teknikk/gjennomførbarhet). Forskningssporene sjekket alle versjoner mot npm-registeret 2026-12-01.

---

## Omfang for dette repoet (gjelder foran resten av planen)

**Dette er en privat test, ikke selve tilbudet.** Repoet viser hvor langt vi kommer på relativt kort tid med stacken: Turborepo, Next.js, embedded Sanity, Designsystemet og ui-sdk. Selve tilbudet skrives på jobb.

**Faller bort her:**
- Alt tilbudsmateriell:
  - W-oppgaver og `pass-bid`-repoet
  - prising, Mercell- og TED-frister, MDM-gaten (D-01) og referanser
  - kunderepo-regelen (D-06b)
- Restriksjonen «konseptet er internt»: konseptet «Rett vei», temaer, Figma-ark og inspo kan vises fritt.
- Budsjettkuttene i §10.1: vi bygger i rekkefølgen nedenfor, så langt vi rekker.

**Gjelder fortsatt:** anbudets tekniske krav og UX-krav, så godt det lar seg gjøre:
- Designsystemet først, og ui-sdk bare der DS mangler (D-02, modell A)
- WCAG 2.1 AA for både nettsted og Studio
- 5 språk
- live forhåndsvisning
- personvern ved design og data i EU/EØS
- postnummervelger med ruting til riktig BPS
- god redaktøropplevelse i Studio

**Beslutninger (tatt 2026-12-01):** D-02 = modell A · D-04 = `@autopass/*` · D-05 = Bun · D-06/D-06b utgår.

**Byggerekkefølge:**
1. T-01s (minimalt rotoppsett) + T-08 `resolveActor`
2. T-09 postnummer
3. T-04s/T-06s tokens + UI
4. T-13 postnummerflyt
5. T-10/T-11 Sanity + Presentation
6. T-04b temaer
7. T-21/T-22 inspo + Figma
8. T-14 kart
9. T-16/T-17 Studio-verktøy

---

## 0. Slik brukes planen (for mennesker og agenter)

- **Planen styrer arbeidet.** Hvis du avviker fra planen, oppdaterer du den (eller skriver en ADR i `docs/adr/`) i samme commit.
- **Oppgave-ID-er:**
  - `U-xx` gjør brukeren selv, i en interaktiv terminal eller i nettleseren.
  - `T-xx` er byggeoppgaver for agenter.
  - `W-xx` er skriveoppgaver i tilbudet.
  - `D-xx` er beslutninger.
  - Hver oppgave har mål, filer, avhengigheter, ferdig-kriterier og kravreferanse (`K01`–`K43`, `S01`–`S09`, `G1`–`G3`, `B1`–`B3`).
- **Kravnummer K01–K43** følger radrekkefølgen i Bilag 1. Nummereringen er kontrollert mot to interne kryssreferanser: «krav 26» er språk, og «krav 28» er uke 19. Kontroller den på nytt mot `SSA-B Bilag 2 Vedlegg 1.xlsx` når filen er lastet ned. Riktige numre for krav som ofte forveksles: dataresidens er **K38**, MDM er **K37**, IaC er **K17**, eierskap er **K18** og UU i CMS er **K21**.
- **Konseptet er internt fram til kontraktsignering.** Bilag 1, linje 111: *«Det skal ikke utarbeides forslag til ny visuell profil eller nytt konsept som del av tilbudet.»*
  - Alt visuelt i tilbudet bruker Designsystemets **nøytrale standardtema**.
  - Alt visuelt merkes «Illustrasjon av funksjonalitet – ikke forslag til visuell profil».
  - Kodenavnet «Rett vei», AutoPASS-farger, BPS-farger og stemningstemaer skal ikke med i tilbudet.
- **Budsjett:** Modellbudsjettet er nesten brukt opp. Derfor er tilbudsuka kuttet ned til en **demo-skive med maks 7 agentoppgaver** (§10.1). Alt annet ligger i mellomfasen (§10.7) eller i leveransen. Ikke start oppgaver utenfor skiva uten at brukeren har sagt ja.
- **Repo-regel (D-06b):**
  - `c:\development\pass` er leverandørens interne prototype- og planrepo. Kunden får det aldri som det er.
  - Tilbudsmateriell (priser, W-tekster, Mercell-dokumenter og figurer) ligger i `c:\development\pass-bid\`.
  - Ved kontraktstart (u1), etter K16-godkjenning, opprettes et **nytt, rent kunderepo** på innrullerte enheter. Bare `apps/`, `packages/`, `infra/`, `docs/adr` og `docs/api` kopieres inn, og de gjennomgås ved kopieringen. Ingen historikk følger med.
- **Språk:** Kode, identifikatorer og commit-meldinger skrives på engelsk. Brukertekst, Studio-UI og planer skrives på bokmål.
- **Definition of Done** for T-oppgaver:
  - `bun run check` er grønn (Biome, typecheck og test). Vitest kjører med `passWithNoTests: true` i roten.
  - **Oppgaver som berører `apps/web`, `packages/ui` eller Studio-verktøy** har en grønn axe-test. Rene dokument- og konfigurasjonsoppgaver krever ikke axe.
  - Commit-meldingen inneholder kravreferanser, for eksempel `feat(core): resolveActor golden tests [K31,K32]`.
  - Ingen påstand om at noe er «ferdig» uten at det er kjørt og verifisert.

---

## 1. Sammendrag

### 1.1 Ny innsikt: den offisielle målgruppelisten (den manglende grafikken er funnet)

Alle sporene meldte at målgruppelisten «mangler» (Bilag 1, linje 50). Den ligger som bilde i docx-filen (`word/media/image12.png`). Oppdragsgivers egen segmentering:

| Målgruppe | Uten avtale («Fullpriskunder») | Med avtale («Avtalekunder») |
|---|---|---|
| Privatpersoner | Privatpersoner uten avtale | Privatpersoner med avtale |
| Bedrifter | Bedrifter uten avtale | Bedrifter med avtale |
| Utenlandske bilister | Utenlandske bilister uten avtale | Utenlandske bilister med avtale |
| *Egen gruppe* | **Personer og virksomheter med fritak** | |

**Konsekvenser:**
1. **Avtalestatus er oppdragsgivers primærakse.** Det er også den samme nøkkelen som avgjør hvem brukeren skal kontakte:
   - Med avtale kontakter du utsteder.
   - Uten avtale kontakter du BPS.
   - Er du utenlandsk og uten brikke, kontakter du Epass24.

   Rett vei-motoren `resolveActor` har denne nøkkelen innebygd.
2. **Gevinsten «økte inntekter» (B3) handler om å flytte fullpriskunder over til avtalekunder.** Hver utfallsside for en kunde uten avtale skal derfor vise «Spar opptil 20 % med avtale → Skaff brikke». Rabattsatsen sjekkes mot gjeldende takstretningslinjer.
3. **Målgruppedørene («Gjelder det deg?») bruker oppdragsgivers ord:** **Privatperson · Bedrift · Utenlandsk bilist · Fritak**.
   - Hver dør har visningene **«Med avtale (avtalekunde)»** og **«Uten avtale (fullpriskunde)»**.
   - Tunge kjøretøy, leiebil/leasing og el/hydrogen er sekundære filtre, ikke egne målgrupper.
   - Evaluator vil kjenne igjen sin egen modell, og det gir effekt i E32 og E27/E36.

### 1.2 Konseptet: «Rett vei» (oppgave først)

**Pitch (internt):** *autopass.no forklarer ikke bompengesystemet. Siden spør «Hva skal du gjøre?» og sender deg til riktig selskap første gang, på tre steg eller færre.*

**Kjernen:**
- **Alle innganger fører inn i korte, guidede handlingsstier.** Inngangene er:
  - oppgavefliser og menyen
  - «Søk eller spør»
  - «Hvem skal jeg kontakte?»
  - postnummerfeltet
  - assistenten (opsjon) og kalkulatoren (opsjon)
- **Alle handlingsstier ender i samme mekanikk: Aktørkortet.** Kortet:
  - navngir det ene selskapet som kan hjelpe
  - forklarer *hvorfor* det er det selskapet
  - sier hva brukeren må ha klart
  - lenker videre til riktig skjema
- **Én deterministisk motor, `resolveActor`,** med fire rutenøkler: bosted, fakturaavsender, avtale/kjøretøy og bomstasjon. Motoren spør heller enn å gjette. Den betjener flyter, postnummervelger, søk, assistent og kalkulator: **én motor, mange dører**.
- **Personvern i arkitekturen:**
  - Tilstanden ligger i URL-en, og alt fungerer uten JavaScript.
  - Rutingdata er statisk JSON på CDN.
  - Kjernen trenger ingen database og bruker ingen cookies. Derfor trengs det ikke samtykkebanner.
  - Hvert utfall har en egen URL som kan indekseres, deles og skrives ut.
- **Bare fem sidetyper:** forside, veiviser, steg for steg, utfall/oppgaveside og referanseside. I tillegg kommer målgruppesider, som bygges av gjenbrukbare regeldokumenter.

### 1.3 Hva vi hentet fra de andre konseptene, og hva vi lot være

**Hentet fra «Svarvei» (svar først):**
- Offisiell linje som alltid er synlig, med lenke til «Slik kjenner du igjen svindel».
- «Sist kontrollert {dato} av {BPS}» på hvert utfall.
- `HandoffNotice` som viser måldomene og skjemaspråk (`formLanguage`).
- `security.txt`.
- «Ingen samtykkebanner – fordi vi ikke sporer deg».
- Deterministisk søkestige før all KI.
- Maskering av personopplysninger i nettleseren.
- Svartest i Studio, og Søkeinnsikt etter lansering (SSA-V-veikart).
- «Fikk du svar? Ja/Nei».
- Obligatorisk `shortAnswer` på maks 300 tegn.
- Bring-postnummerregisteret med kategorier.
- `fritakType.basis`.
- Gevinstmåling og skjermbilder inne i Bilag 2.
- «Hvem gjør hva?»-diagram på forsiden.

**Hentet fra «Ditt veikort» (situasjon først):**
- Gjenbrukbare `rule`-dokumenter (plikt eller rettighet) med kilde, eier, `reviewedAt`, `validFrom/To` og enkle `appliesTo`-tagger.
- Indekserbare målgruppesider.
- Kontekst som følger med mellom flyter i URL-en.
- «Vet ikke»-svar med konkrete hint.
- `DutyRightPair` med ikon og overskrift, aldri bare farge.
- PrivacyNote med «Kopier lenke» og «Skriv ut».
- Teksten «fakturaen kommer fra der du kjørte».
- Fargeregler for temaer med CI-kontrastmatrise.
- Egen rolle per BPS som Enterprise-opsjon.
- Én flyt demonstrert på polsk.

**Lot være:**
- Forside som profilerer brukeren.
- Full AND/OR-regelbygger.
- Søkefelt som hero på forsiden.
- En egen rolle som «søkeredaktør».
- Logging av rå søketekst som standard.
- MapLibre i fase 1.

### 1.4 Hvorfor dette vinner anbudet

| Kriterium | Hvorfor «Rett vei» scorer |
|---|---|
| K09 (M) | M-bekreftelse. Konseptet svarer bokstavelig på linje 129: «skjemafunksjoner og handlingsstier … guidet og hjulpet steg for steg fremfor å lese seg opp». Gir effekt i E32, E27 og E36. (E14 scores bare på referanser, se D-01.) |
| E32 Postnummervelger | Spør heller enn å gjette (tvetydige postnumre, postboks, Svalbard). Kartet er bare et tillegg. Hver BPS signerer gyldne tester. **≤3 steg uansett inngang** (§6.6), 4 ved tvetydighet. |
| Gevinster (B1–B3) | B1: flere kommer til riktig aktør med en gang (Aktørkort, KPI «Feil selskap?»). B3: økte inntekter (konvertering til avtale). B2: effektivitet (flyter er innhold, så en ny veiviser krever ingen kode). |
| E27 Oversettelse | Strukturen lagres én gang. Oversetteren endrer bare tekstnoder og aldri ID-er. Ordliste og ordnivå-overstyringer vinner ved hver ny oversettelse. Prismodellen er lav og forutsigbar. |
| E36 Videreutvikling | Målbar forbedringssløyfe: Svartest, «Fikk du svar?», «Feil selskap?», månedlig anonym rapport, forhåndsvisning per endring og øyeblikkelig rollback. |
| Trygghet (K22) | Rolig og offisielt uttrykk, svindelsjekk, ingen sporing og datert innhold med navngitt eier. |
| Leveringsrisiko (K28) | Fem sidetyper og ingen database i kjernen. Spørsmålstrærne signeres i uke 5, før tekstproduksjonen starter. Det finnes en komprimert plan med forhåndsdefinerte kutt (§10.3). |

### 1.5 Tilbudsrealiteten (les dette før du gjør noe annet)

- **Oppgitt tilbudsfrist er mandag 07.12.2026 kl. 08:00 (TED 762336-2026).** Verken datoen eller TED-nummeret står i Bilag 1. **Begge verifiseres i Mercell og TED som første del av U-01.** Hele tidslinjen hviler på den datoen.
- **Spørsmålsfristen (30.11) er passert.** Uklarheter løses med *forutsetninger*, aldri med forbehold mot M-krav.
- **Vi har bare 1 av 14 konkurransedokumenter.** Disse mangler:
  - `Konkurransegrunnlag.docx` (vekter, kvalifikasjonskrav, formkrav, om demolenker eller vedlegg er tillatt, CV-krav)
  - `Bilag 2 Vedlegg 1.xlsx`
  - `Bilag 5a` og `SSA-V Bilag 7a`
  - SSA-V-bilagene
  - `Avviksskjema`, `Referanseliste` og `Tilbudsbrev`
  - Bilag 8 og 11

  **U-01 er første oppgave.**
- **E7, E13 og E14 scores bare på tidligere leveranser.** En demo gir ingen poeng der. Demoarbeidet gir poeng i **E32** og i figurene for **E27/E36**, og i **E41/E43** hvis opsjonene vektes. Disse figurene skal uansett bruke det nøytrale temaet.
- **Bilag 2 blir en del av kontrakten (K01).** Vi lover ingenting som ikke er priset.

---

## 2. Krav-sporbarhet

**Kolonnen «Svar»:**
- B = bygg
- S = skriv i Bilag 2
- B+S = begge
- Ref = referanseprosjekt
- Org = egen organisasjon
- P = pris (Bilag 5a / SSA-V 7a)

### 2.1 Krav K01–K43

| K | Type | Krav (kort) | Svar | Hvordan vi svarer | Plan-§ |
|---|---|---|---|---|---|
| K01 | M | Fullstendig leveranse. Prisene dekker alt. Det som ikke er beskrevet, er utenfor | S+P | Prisen dekker alt som beskrives. W-11 sjekker hvert løfte mot en prislinje (§11.2) | 11, 12 |
| K02 | M | Profilen viser at BPS-ene er ansvarlige | B+S | Endorsement «Drevet av de regionale bompengeselskapene», BPS-stripe med lik vekt i footer, siden «Hvem står bak», BPS-logo og -aksent ved overlevering | 4.4, 6.2 |
| K03 | M | Dagens AutoPASS-logo ligger til grunn | B | `accent` = logo-navy #253672 (11,36:1). Forutsetning: kunden sikrer rettigheter og kildefiler fra varemerkeeier (Statens vegvesen, verifiseres) | 4.4, 12.3 |
| K04 | M | Farger, fonter, illustrasjoner, prinsipper og profilhåndbok | B | Tokens, typografivalg (verksted 1/2), **illustrasjonsleveranse** (stil, regler og et definert sett) og levende håndbok | 4.4–4.6, 10.3 |
| K05 | M | BPS kan bestille videreutvikling av profilen | B+S | Config i git, **Figma-kildefiler i kundens Figma-org**, guide for temaendring, registry | 4.5–4.7, 3.11 |
| K06 | M | Digdir DS som grunnlag, avvik begrunnet. Temakonfig, kildekode og dokumentasjon leveres | B+S | Tre nivåer (core/composed/extension), DSA-register, `designsystemet.config.jsonc` | 4 |
| K07 | E | Referanse på profil og metode (maks 2 s.), ikke konsept | Ref+S | Ekte referanse. Metode: innsikt → 2–3 retninger som DS-temaer → verksteder → valg → config og håndbok | 11, W-02 |
| K08 | E | Kobling til AutoPASS og selvstendig profil | S | Merkearkitektur | 4.4, W-08 |
| K09 | M | Brukerorientert, handlingsstier, ikke tjenesteplattform. Kunden skriver tekst. Ingen brukerdata | B+S | Rett vei: veiviser, steg for steg og utfall. Tilstand i URL, ingen lagring | 1.2, 6 |
| K10 | M | Tilgjengelighetserklæring ved lansering, bistand med sjekk | B+S | **Egen side på autopass.no på alle 5 språk** (mal i byggelisten) + uustatus-lenke. Ekstern revisjon (§10.3), axe i CI | 3.3, 3.12, 10.3 |
| K11 | M | Erklæringen oppdateres årlig, vi retter feil | S+P | Årshjul i SSA-V, retest | 3.14, 10.5 |
| K12 | M | Redaksjonelle roller. Vi har ansvar for teknisk drift og sikkerhet | B+S | Sanity-roller (§5.8) + **drifts- og supportmodell (§3.14)** | 3.14, 5.8 |
| K13 | E | Referanse: trygghet og troverdighet (maks 2 s.) | Ref | Referanseprosjekt (D-01) | 11 |
| K14 | E | Referanse: IA, navigasjon, brukerreiser, veiledning (maks 2 s.) | Ref | Referanseprosjektet med tydeligst guidet flyt (D-01) | 11 |
| K15 | M | Frontend og backend | B | Next.js 16 + Sanity + route handlers | 3 |
| K16 | M | Kunden godkjenner språk, arkitektur og rammeverk før start | S | **Konkret stack navngis i Bilag 2.** ADR-pakken godkjennes i u1 (M0) og bekrefter det som er tilbudt. Fallback i ADR 0007. Rent kunderepo opprettes etter godkjenning | 3.13, 10.3, 10.6 |
| K17 | M | Hele løsningen som IaC | B+S | OpenTofu (GitHub, Vercel, Neon, DNS, Azure/Scaleway, env og secrets) + Sanity Blueprints. Bare kontraktuelle steg ligger i en **bootstrap-runbook** | 3.11 |
| K18 | M | Kunden eier kode, IaC og dokumentasjon | S+Org | Alle kontoer, inkludert Figma, Plausible, DeepL, Sentry, DNS og håndbok, i kundens navn fra u1. Figma-kildefiler er med i overleveringen | 3.11 |
| K19 | M | Åpne, dokumenterte API-er, headless | B | Sanity Content Lake/GROQ + offentlig lese-API (OpenAPI) | 3.9 |
| K20 | M | Sanntids forhåndsvisning | B | Presentation + Visual Editing. Hvert flytsteg kan forhåndsvises | 5.6 |
| K21 | M | CMS og maler WCAG 2.1 AA | B+S | Studio-audit ved M3 (u7) og eksternt i u11. Studio-e2e med axe i CI fra T-11. ACR fra Sanity. Plan for å utbedre funn i kjerne-Studio. **Ikke i Avviksskjema** | 5.9, 10.3 |
| K22 | M | Høy sikkerhet, innebygd personvern | B+S | Ingen personopplysninger om bilister lagres, ingen cookies, CSP, maskering | 3.8 |
| K23 | M | Nettside **og grensesnitt** responsivt | B | Nettstedet testes på 390/820/1440. **Studio og egne verktøy testes på 820 px** (nettbrett) | 6, 5.9 |
| K24 | M | CMS-API med sikker autentisering | B | Robot-tokens via Blueprints, minste privilegium, SSO som opsjon | 3.9, 5.8 |
| K25 | M | Integrasjonsgrensesnitt **og koblingen mot dem** | B+S | Koblinger ved lansering: Plausible (analyse), Kartverket (kart og data), BPS-dyplenker (skjema). Saksbehandling: adapter + webhook/API som definert koblingsvei, bestilles under K34 (K09: ingen brukerdata ved lansering) | 3.9 |
| K26 | M | Minst 5 språk fra lansering | B | nb, en, es, de, pl. **Hardt go/no-go-kriterium i M6:** 100 % av lanseringsinnholdet er publisert og kvalitetssikret på alle 5 språk | 5.4, 10.3 |
| K27 | E | Skalerbar oversettelse, nye språk uten kode, ordnivå, KI, pris, konsistent opplevelse | B+S+P | Oversettelsessenter, ordliste, overstyringer, låste felt, EU-motor. nb er kilden, og de 4 målspråkene prises | 5.4, 5.5, W-03 |
| K28 | M | Publisert senest uke 19 2027, etter kontraktsignering | S | Bilag 3 i relative og absolutte uker + komprimert variant | 10.3 |
| K29 | M | 8 ukers godkjenningsperiode | S+P | Frosset v1.0, bare testing og feilretting. Hosting og lisenser i perioden prises | 10.3, 11 |
| K30 | E | Bilag 3: detaljert plan | S | Milepæler, kundens ressurser, testplan | 10.3, 10.4 |
| K31 | M | Postnummer og/eller kart → riktig BPS | B | Postnummervelger | 6.6 |
| K32 | E | Flyt: enkel, få steg, færre feilvalg, alle enheter | B+S | Spesifikasjon + demo + skjermbilder 390/820/1440 | 6.6, W-04 |
| K33 | M | Opplæring 2 dager, 5 administratorer + 8 publiserere | S+P | Dag 1 i u8, dag 2 i u11. Til sammen 2 dager. Oppfriskning er en valgfri, separat priset linje | 10.3 |
| K34 | M | Videreutvikling til timepris, fastpris på forespørsel | S+P | Timepris per rolle + fastprismodell | 10.5, 11.2 |
| K35 | M | Fleksibel for fremtidig selvbetjening | B+S | Aktør- og overleveringsmodell, API først | 3.9 |
| K36 | E | Prosess for videreutvikling | S | Inntak → prioritering → estimat → forhåndsvisning → godkjenning → rollback | 10.5, W-05 |
| K37 | M | Alle endepunkter med tilgang til å endre kode i MDM/UEM | Org+S | Windows 11 Pro + Intune på alle utvikler-PC-er **før signering**. Endepunktregister inkluderer CI-runnere, Vercel-bygg og AI-agentøkter | 12.1, W-07 |
| K38 | M | Kundens informasjon og personopplysninger: ingen bruk til egne formål, lagres i Norge/EU/EØS | B+S | **Underleverandørtabell** (§3.7), EU-valg der de finnes, ingen personopplysninger om bilister lagres, redaktørdata som kjent og minimert kategori, TIA/DPIA | 3.7, 3.8 |
| K39 | M | Endringshåndtering med rollback | B+S | Grenbeskyttelse, CI-gates, forhåndsvisning, manuell promotering, Instant Rollback, eksport | 3.12 |
| K40 | M (opsjon) | Bompengekalkulator, ingen bruk av eksisterende API-er | B | Valhalla i EU + egen `toll-engine` | 6.8 |
| K41 | E (opsjon) | Intuitiv kalkulator | S(+spike) | Én skjerm, regel-chips, «Slik regnet vi» | 6.8, W-09 |
| K42 | M (opsjon) | Chatbot forankret i innholdet, spørsmål med naturlig språk | B | RAG i EU, **oppfølgingsspørsmål med kontekst** (bare i nettleseren), verktøyene `resolveActor`/`startFlow` | 6.9 |
| K43 | E (opsjon) | Brukervennlige, handlingsorienterte svar | S(+demo) | Handlingskort i dialog, ingen chatboble | 6.9, W-09 |

### 2.2 Omfang, mål og gevinster (Bilag 1, linje 52–70)

| ID | Linje | Innhold | Hvordan vi svarer | Plan-§ |
|---|---|---|---|---|
| S01 | 62 | Profil + profilhåndbok basert på Digdir DS | Profilsporet u2–9, inkludert typografi og illustrasjoner | 4, 10.3 |
| S02 | 63 | Fornyelse av autopass.no | Rett vei | 1.2, 6 |
| S03 | 64 | Postnummervelger | §6.6 | 6.6 |
| S04 | 65 | Vedlikehold, drift og support, inkl. lisens for publiseringsverktøy (SSA-V) | Drifts- og supportmodell + lisensliste | 3.14, 11.2 |
| S05 | 66 | Opplæring | K33 | 10.3 |
| S06 | 67 | Sikkerhetsoppdateringer, inkl. halvårlig «helsesjekk» (SSA-V) | Patch-kadens + innhold i helsesjekken | 3.14 |
| S07 | 68 | Videreutvikling | K34/K36 | 10.5 |
| S08 | 69 | Opsjon: bompengekalkulator | K40/K41 | 6.8 |
| S09 | 70 | Opsjon: chatbot/AI-assistent | K42/K43 | 6.9 |
| G1 | 52 | Forstå plikter og rettigheter | `rule`-dokumenter, DutyRightPair, målgruppesider | 5.3, 6 |
| G2 | 53 | Finne aktøren de skal kontakte | `resolveActor` + Aktørkort | 6.4 |
| G3 | 54 | Løse oppgaver | Handlingsstier og overlevering | 6.5 |
| B1 | 56 | Økt kundevennlighet | Løsningsgrad, «Fikk du svar?» | 6.11 |
| B2 | 57 | Økt effektivitet i drift | «Feil selskap?»-rate, feilrettede henvendelser per BPS | 6.11 |
| B3 | 58 | Økte inntekter | Konvertering «Spar med avtale» → utstedervalg | 6.11 |

**Tilbudsfasen:** Tabellene over ligger som markdown i `pass-bid/krav.md`. W-11 er en enkelt prompt med bare lesetilgang over den filen.
**Etter tilbudet (T-02):** Tabellene konverteres til `docs/tender/requirements.yaml` med `status` og `evidence[]`.

---

## 3. Arkitektur og stack

### 3.1 Overblikk

```
Bruker ─► Vercel CDN (statisk HTML, rutings-/søke-JSON) ─► Next.js 16 functions (fra1, ingen failover)
                                   │                         │
                                   │                         ├─ /studio (embedded Sanity Studio)
                                   │                         ├─ /api/geo/* (proxy → Kartverket, ingen logging)
                                   │                         └─ /_a/* (proxy → Plausible EU)
Sanity Content Lake (EU-region, bekreftes skriftlig) ◄── GROQ / Live / webhooks ──► revalidateTag
(Opsjoner) Neon Postgres aws-eu-central-1 (pgvector, takster) · Valhalla-container i Azure Norway East · LLM i EU
Kode: GitHub Enterprise Cloud med EU-dataresidens (ghe.com) – D-20
```

### 3.2 Versjoner (låses i Bun-catalog, `exact = true`)

| Pakke | Versjon | Merknad |
|---|---|---|
| bun | 1.4.5 | Pakkehåndterer og skriptkjører. Node er runtime på Vercel |
| Node (Vercel) | 26.x | `engines.node: "26.x"`, slik at Vercel ikke hopper til neste major på egen hånd |
| turbo | 2.11.13 | |
| typescript | **6.0.x** (siste patch, låses eksakt i T-01) | Standard. TS 7.0.2 har ikke klassisk compiler-API og ingen `tsserver`, så den vurderes i en egen ADR (0013) etter tilbudet |
| @biomejs/biome | 2.6.9 | Ingen ESLint eller Prettier |
| next | 16.4.6 | App Router, `cacheComponents`, `proxy.ts` |
| react, react-dom | 19.3.1 | |
| tailwindcss, @tailwindcss/postcss | 4.3.5 | Kun layout, via DS-generert `.tailwind.css` (D-10) |
| sanity, @sanity/vision, groq | **6.25.0 (alle tre eksakt likt)** | 6.26.0 ble publisert i dag. `@sanity/vision@6.26.0` har peer `sanity ^6.26.0`, så de tre oppgraderes alltid sammen |
| next-sanity | 13.5.1 | `defineLive`, Visual Editing |
| @sanity/client | 8.17.0 | |
| @sanity/document-internationalization | 6.3.2 | Påkrevd peer: sanity-plugin-internationalized-array |
| sanity-plugin-internationalized-array | 5.3.11 | Påkrevd peer: `@sanity/language-filter` |
| @sanity/language-filter | ^5.0.25 (låses eksakt) | Påkrevd, ikke valgfri |
| @sanity/assist | – | Valgfri peer, installeres ikke (D-11) |
| @sanity/locale-nb-no | 1.1.39 | Les gjennom. Noen strenger er KI-oversatt |
| sanity-plugin-media | 6.6.6 | |
| @sanity/orderable-document-list | 2.0.31 | |
| styled-components | 6.7.0 | Peer for sanity |
| @xyflow/react | 13.0.3 | Bare skrivebeskyttet grafvisning i Studio |
| @digdir/designsystemet (CLI), -css, -react, -web | 1.24.1 | Låses likt. **1.x beholdes til etter lansering** (§10.3) |
| @navikt/aksel-icons | 8.24.0 | |
| @ui-sdk/core, @ui-sdk/react | 0.1.0-beta.23 | **Beta, låst eksakt.** Bare i extension-nivået (§4.3) |
| shadcn | 4.23.1 | Bare registry-build (fase 2) |
| zod | 4.6.7 | |
| vitest, @vitest/browser-playwright | 5.1.2 | `passWithNoTests: true` |
| vite | 8.x (låses eksakt i T-01) | Peer for vitest og @storybook/nextjs-vite |
| playwright, @playwright/test | 1.65.1 | `playwright` er peer for @vitest/browser-playwright. **Kjøres med Node** (§8.1, T-15) |
| jsdom | 31.0.1 | |
| @testing-library/react | 16.3.3 | |
| @axe-core/playwright | 4.14.1 | Lokal axe, ikke Deque SaaS |
| storybook (+ @storybook/react-vite) | 11.0.0 | Server-docgen (standard i 11). Sortering i `storySorts` i main. Se kommentaren i `apps/handbook/.storybook/main.ts` om stasjonsbokstav på Windows |
| lefthook | 2.2.4 | Valgfri |
| TF-provider vercel/vercel | `~> 5.29` | 5.29.0 finnes på både Terraform- og OpenTofu-registeret |
| TF-provider integrations/github | siste 6.x, låses ved T-01-infra | Repo, rulesets, environments, secrets |
| TF-provider neondatabase/neon | `= 0.19.0-beta.4` (eksakt) | Bare prerelease finnes, og intervaller velger aldri prerelease. Alternativ: `kislerdm/neon` 0.18.0. Brukes bare når opsjoner bestilles |
| TF-provider hashicorp/azurerm | siste 4.x | State-backend + Valhalla (opsjon) |
| next-devtools-mcp | 0.4.2 | Utviklerverktøy |

### 3.3 Monorepo (eksakt tre)

Scope er `@autopass/*` (D-04). Treet viser målbildet. I tilbudsuka bygges bare det som står i §10.1.

```
pass/
├─ apps/
│  ├─ web/                                   @autopass/web — nettsted + embedded Studio
│  │  ├─ src/styles/site.css                 Tailwind-entry + lagrekkefølge (§4.2), @source → packages
│  │  ├─ src/app/
│  │  │  ├─ (site)/[locale]/                 root layout: <html lang>, OfficialBar, SanityLive, VisualEditing (kun draft), DS-web-øy
│  │  │  │  ├─ page.tsx                      Forside «Hva skal du gjøre?»
│  │  │  │  ├─ [...slug]/page.tsx            oppgave/veiviser/steg-for-steg/utfall/referanse/målgruppe
│  │  │  │  ├─ sok/page.tsx                  søkestige (GET ?q=)
│  │  │  │  ├─ kontakt/page.tsx              «Hvem skal jeg kontakte?»
│  │  │  │  ├─ tilgjengelighet/page.tsx      tilgjengelighetserklæring (K10), alle 5 språk
│  │  │  │  └─ not-found.tsx
│  │  │  ├─ (studio)/studio/[[...tool]]/{layout,page}.tsx   NextStudio, egen root layout, metadata/viewport fra next-sanity/studio (noindex)
│  │  │  ├─ api/draft-mode/{enable,disable}/route.ts
│  │  │  ├─ api/revalidate/route.ts          Sanity-webhook → revalidateTag(tag, profile)
│  │  │  ├─ api/routing/route.ts             GET → getRoutingData() (helper med 'use cache')
│  │  │  ├─ api/search-index/[locale]/route.ts  GET → getSearchIndex(locale)
│  │  │  ├─ api/geo/{kommune,adresse}/route.ts proxy → Kartverket kommuneinfo/adresse (ingen logging)
│  │  │  └─ api/v1/{tasks,actors,route}/route.ts  åpent lese-API (OpenAPI i docs/api/)
│  │  ├─ src/lib/data/{routing,search-index}.ts   'use cache' + cacheTag + sanityFetch
│  │  ├─ src/proxy.ts                        locale-forhandling, unntar /studio, /api, /_a
│  │  ├─ public/.well-known/security.txt
│  │  ├─ e2e/                                Playwright + axe (site + Studio), kjøres med Node
│  │  ├─ sanity.cli.ts                       typegen, deploy --external
│  │  └─ next.config.ts                      transpilePackages, headers/CSP per sti, rewrites /_a
│  └─ handbook/                              (leveranse u2→) Storybook 11 = profilhåndbok + avviksregister
├─ packages/
│  ├─ config/                                tsconfig-base.json, tsconfig-next.json, src/env.ts (zod)
│  ├─ tokens/                                @autopass/tokens  (exports: "./dist/*", "./src/extensions.css")
│  │  ├─ designsystemet.config.jsonc         tema «standard» (tilbud) → «autopass» (leveranse)
│  │  ├─ designsystemet.concept.jsonc        INTERNT: konsepttemaer (mellomfase)
│  │  ├─ design-tokens/                      generert, committet
│  │  ├─ dist/{<tema>.css,<tema>.tailwind.css,types.d.ts}   generert, committet
│  │  ├─ src/extensions.css                  --pass-* (layout, motion, kart, steg-indikator)
│  │  ├─ scripts/scope-themes.ts             :root → [data-theme="x"] for tema-lab
│  │  └─ test/contrast.test.ts
│  ├─ ui/                                    @autopass/ui — eid CL (shadcn-tankegang)
│  │  ├─ src/core/                           DS React re-eksport/wrappers
│  │  ├─ src/patterns/                       composed: FlowShell, QuestionStep, ActorCard, …
│  │  ├─ src/extensions/                     ui-sdk-baserte, hver med DSA-id
│  │  ├─ docs/avvik/DSA-NNN-<slug>.mdx
│  │  └─ registry.json                       (fase 2)
│  ├─ core/                                  @autopass/core — ren TS
│  │  ├─ src/{routing,postcode,flow,search,redact,i18n,integrations}/
│  │  └─ fixtures/demo-routing.json          «Eksempeldata», generert av T-09 (RoutingData uten Sanity)
│  ├─ cms/                                   @autopass/cms — Studio-konfig, schema, struktur, verktøy
│  │  ├─ src/config.ts  src/schema/  src/structure/  src/tools/  src/inputs/  src/actions/  src/queries/
│  │  ├─ src/{client,live}.ts
│  │  └─ sanity.types.ts
│  ├─ translate/                             @autopass/translate — strukturbevarende oversetter (DeepL EU)
│  └─ (opsjon) toll-engine/, assistant/
├─ tooling/scripts/                          inspo.ts, docx-to-md.ts, check-generated.ts, check-css.ts, seed-demo.ts, bring-postcodes.ts
├─ infra/
│  ├─ tofu/{main,github,vercel,neon,dns,azure,state,secrets}.tf
│  ├─ sanity/sanity.blueprint.ts
│  └─ BOOTSTRAP.md                           bootstrap-runbook (kontoer og lisenser, ikke avvik)
├─ docs/
│  ├─ PLAN.md  tender/{ssa-b-bilag-1-7.md, malgrupper.png, requirements.yaml}
│  ├─ adr/  design/DESIGN.md  concept/  api.md (OpenAPI på /api/v1/openapi.json)  ops/RUNBOOK.md
├─ inspo/  sources.json  README.md  <kategori>/*.webp   (_raw/ gitignored)
├─ .claude/{settings.json, skills/}   skills-lock.json
├─ AGENTS.md  CLAUDE.md  README.md
├─ package.json  bun.lock  bunfig.toml  turbo.json  biome.jsonc  tsconfig.json  vitest.config.ts
└─ .gitignore  .gitattributes  .editorconfig  .env.example  .vscode/{settings,extensions}.json
```

- **Tilbudsmateriell (priser, Bilag 5a, W-tekster, Mercell-dokumenter, figurer) ligger i `c:\development\pass-bid\`.** `docs/concept/`, `inspo/` og PLAN.md følger ikke med til kunderepoet (D-06b).
- `.vscode/settings.json` setter **ikke** `typescript.tsdk` til en TS 7-installasjon.

### 3.4 Pakkegrenser (Biome `noRestrictedImports`, per mappe)

- **`apps/*`** importerer UI bare fra `@autopass/ui`.
  - Forbudt: `@ui-sdk/*`, `@digdir/designsystemet-react`, `@ui-sdk/*/agent` og direkte `@sanity/client`. Sanity går via `@autopass/cms`.
  - Unntak: én liten klientøy kan importere `@digdir/designsystemet-web` (§4.2).
- **`packages/ui`** får ikke importere `next`, `sanity` eller `@autopass/cms`. Data kommer inn som props, og lenker injiseres (`LinkComponent`).
- **`packages/core`** får ikke importere `react`, `next`, `sanity` eller `@autopass/ui`.
- **`packages/cms`** får ikke importere `@autopass/ui`. Studio bruker `@sanity/ui`. Tokens-CSS brukes bare i forhåndsvisningsbokser.
- **Generelt:**
  - `noExplicitAny: error` og `noPrivateImports`.
  - Default exports er bare lov i App Router-filer, `*.config.ts`, `sanity.cli.ts` og `proxy.ts`.
- **Biome ignorerer:** `**/sanity.types.ts`, `**/schema.json`, `packages/tokens/{dist,design-tokens}/**` og `**/.sanity`.

### 3.5 Next.js og embedded Studio

- **To root layouts.** `(site)/[locale]/layout.tsx` og `(studio)/studio/[[...tool]]/layout.tsx`. Da lekker ikke `SanityLive`, `VisualEditing`, nettsteds-CSS eller locale-proxy inn i Studio.
- **Studio:**
  - Siden bruker `NextStudio`, med `metadata`/`viewport` re-eksportert fra `next-sanity/studio` (noindex).
  - **Ingen route segment config** (`dynamic`, `revalidate`, `fetchCache`). Med `cacheComponents: true` er slike innstillinger deaktivert, og Next 16 avviser dem ved build. Studio-siden prerendres av seg selv fordi den ikke bruker runtime-data.
  - Konfigurasjonen ligger i `packages/cms/src/config.ts` (`'use client'`, `basePath: '/studio'`).
- **Live og forhåndsvisning:**
  - `defineLive({ strict: true })`, `cacheComponents: true`.
  - `'use cache'` ligger bare i datafunksjoner og komponenter, aldri direkte i en Route Handler.
  - `draftMode()` kalles utenfor cachede funksjoner.
  - `stega: false` i `generateMetadata` og `generateStaticParams`.
  - **`stegaClean()` på alle verdier som brukes som verdi:** `data-color`, tone, `nodeId`, `optionId`, språkkode og slug-sammenligning.
- **Deploy av Studio og skjema:**
  - Eneste post-deploy-steg i CI er `sanity deploy --external --url https://<host>/studio`. Det registrerer Studio og deployer skjemaet, som Agent Actions og AI Assist leser.
  - Fallback: `sanity schemas deploy` (flertall, eksperimentell).
- **TypeGen:**
  - `typegen`-blokk i `sanity.cli.ts`, med `schemaExtraction.enabled`.
  - Alle spørringer går via `defineQuery`.
  - `check-generated` sjekker at generert output stemmer.
- **Locale-ruting:**
  - nb ligger på rot. `proxy.ts` skriver `/x` om til `/nb/x` internt, og `/en|/es|/de|/pl` er prefikser.
  - Accept-Language gir bare et banner.
  - Matcheren unntar `/studio`, `/api`, `/_a`, `/_next` og statiske filer.

### 3.6 Rendering, caching og rutingsdata

- **Statisk:** Forside, utfall, steg-for-steg, referansesider, målgruppesider (standardvisning) og tilgjengelighetserklæringen er statiske. De bruker `'use cache'` og `cacheTag` per dokument.
- **Veiviser-steg** leser `searchParams`. De rendres derfor per request fra cachede data og fungerer som GET-skjema uten JS.
- **`RoutingData`** kompileres fra Sanity i en helper og serveres som én JSON (~60 KB gz). Route-handleren kaller bare helperen:
  ```ts
  // apps/web/src/lib/data/routing.ts
  export async function getRoutingData() {
    'use cache';
    cacheTag('routing');
    return compileRouting(await sanityFetch({ query: ROUTING_QUERY, perspective: 'published', stega: false }));
  }
  // apps/web/src/app/api/routing/route.ts
  export async function GET() { return Response.json(await getRoutingData()); }
  ```
- **Webhook:** `revalidateTag('routing', { expire: 0 })`. Postnummerdata skal være ferske rett etter publisering. Søkeindeksen bruker `revalidateTag('search-index', 'max')`. `updateTag` brukes ikke, fordi den ikke er tilgjengelig i route handlers.
- **I tilbudsdemoen** leser `RoutingData` fra `packages/core/fixtures/demo-routing.json` via det samme grensesnittet. Sanity kobles på senere bak det samme interfacet.
- **Søkeindeks per språk** kompileres i en egen helper (`getSearchIndex(locale)`).
- **Ingen database i kjernen.**

### 3.7 Hosting, regioner, dataresidens og underleverandører (K38)

**Prinsipp:**
- Løsningen **lagrer ingen personopplysninger om bilister**.
- Teknisk transitt dokumenteres eksplisitt i TIA/DPIA. Det gjelder IP i CDN- og funksjonslogger (kort oppbevaring, ingen log drains) og maskerte spørsmål til assistenten (opsjon).
- Redaktørers og utvikleres personopplysninger er en **kjent, minimert kategori**: kontoer, forfatter i historikk, Comments/Tasks og commit-forfattere.
- K38 dekker både *kundens informasjon* og personopplysninger. Tabellen nedenfor dekker derfor også kode, design og innhold.

| Tjeneste | Kundeinformasjon / personopplysninger | Lagringsregion | Behandlingsregion | Avtalepart | «Ikke egne formål» i DPA | Bevis (fylles i W-07) |
|---|---|---|---|---|---|---|
| GitHub (kode, IaC, issues, PR, Actions) | Kildekode, IaC, issues. Commit-forfattere og medlemmer | **GitHub Enterprise Cloud med EU-dataresidens (ghe.com)** (D-20) | EU (runner-region verifiseres) | GitHub Inc. (Microsoft) | Verifiseres i GitHub DPA | lenke |
| Vercel – build | Kildekode under bygg, build-cache, env | **Verifiseres:** standard build-region kan være iad1 (US). Settes til EU hvis planen tillater det, ellers dokumentert i TIA | som lagring | Vercel Inc. | Verifiseres. Telemetri av (`VERCEL_TELEMETRY_DISABLED`) | lenke |
| Vercel – CDN, functions, logger | Publisert innhold. IP i logger (transitt, kort oppbevaring) | Functions i `fra1` (`resource_config`), ingen failover. CDN er globalt edge | fra1 / edge | Vercel Inc. | DPA §13.1 (SCC/DPF), verifiseres | lenke |
| Sanity | Innhold, utkast, assets (asset-CDN er globalt edge), **redaktørkontoer (13+), historikk med forfatter, Comments/Tasks** | EU-region i kundens org (bekreftes skriftlig. Forventet GCP europe-west1) | EU | Bekreftes (Sanity AS/Inc.) | AI-funksjoner av til D-11. Verifiseres | lenke |
| Figma | Designsystem-, profil- og FigJam-filer. Brukerkontoer | US (sjekk om dataresidens finnes på kundens plan) | US | Figma Inc. | Verifiseres | lenke |
| Plausible | Aggregerte hendelser, ingen cookies, ingen lagret IP | EU (Tyskland) | EU | Plausible Insights OÜ (EE) | Ja (verifiseres) | lenke |
| DeepL API Pro | Redaksjonell tekst til oversettelse, ingen bilistdata | EU (Tyskland) | EU | DeepL SE (DE) | Pro: tekst lagres ikke og brukes ikke til trening (verifiseres) | lenke |
| Sentry | Maskerte feilhendelser. Utviklerkontoer | Sentry EU-dataregion (Frankfurt) | EU | Functional Software Inc. (US) | Verifiseres. PII-scrubbing på | lenke |
| Neon (bare opsjoner) | Takstdata, embeddings, anonyme tellere | `aws-eu-central-1` (ny org i kundens navn) | EU | Neon (Databricks) | Verifiseres | lenke |
| LLM (bare opsjon 2) | Maskerte brukerspørsmål (transitt) | Ingen lagring (ZDR) | EU | Mistral (FR) / AWS Bedrock EU | ZDR-avtale | lenke |
| Uptime (D-21) | Offentlige URL-er | EU | EU | Checkly (DE) / Better Stack (EU) | – | lenke |
| Kartverket (via proxy) | Postnummer og koordinat, ingen IP | Norge | Norge | Offentlig etat | – | – |

- **Demo og utvikling** bruker leverandørens eget Sanity-prosjekt (dagens `SANITY_PROJECT_ID`), som kunden aldri får. Datasettene der er `development` og `demo`.
- **Kundens prosjekt** opprettes i EU-region i kundens org ved oppstart, med bare `production` og `staging`. Sanity Growth inkluderer 2 datasett, og ekstra datasett koster $999 per datasett.
- **DB:** Dagens `DB_STRING` peker til **us-east-2**. Den brukes **aldri** til reelle data.
- **Dokumenter som leveres:** underleverandørtabell med bevislenker, TIA (lagring vs. transitt/behandling per tjeneste), DPIA (med redaktørdata som egen kategori), ROS, behandlingsprotokoll, DPA-er og personvernerklæring på 5 språk.
- **Exit:** ADR 0007 beskriver fallback til `output: 'standalone'` på EU-hosting (Azure Norway East). Fallbacken er priset og har en beskrevet konsekvens for fremdriften (§3.13).

### 3.8 Sikkerhet og innebygd personvern (K22)

- **Offentlige ruter:**
  - Statisk header-CSP: `object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'`.
  - `connect-src` tillater `self`, `/_a` og Sanity API bare i draft.
  - **Spike:** `experimental.sri` (hash-basert CSP som beholder statisk rendering og cache).
  - **Realistisk fallback hvis spiken feiler** (inline RSC-payload-skript har ingen hash): `script-src 'self' 'unsafe-inline'` kombinert med streng `object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'`, og Trusted Types der det er mulig.
  - **Nonce-CSP velges ikke.** Den krever dynamisk rendering av alle sider, slår av statisk generering og ISR, og er inkompatibel med PPR/`cacheComponents`. Det ville bety å forlate hele cachearkitekturen.
- **`/studio/*`:** egen, løsere CSP (`*.api.sanity.io`, `wss://*.api.sanity.io`, `cdn.sanity.io`, inline styles) og `X-Robots-Tag: noindex`.
- **Alle ruter:** HSTS (preload), `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: geolocation=(self)`, `X-Content-Type-Options: nosniff` og `security.txt`.
- **Personopplysninger om bilister:**
  - Ingen skjemaer samler inn data.
  - Søk og assistent maskerer fødselsnummer, registreringsnummer, e-post og telefon i nettleseren og viser en synlig melding om det.
  - Logger maskerer IP og spørrestrenger der vi kontrollerer dem.
  - Postnummer i URL er et område og ikke en identifikator. Dette dokumenteres i DPIA.
- **«Bruk min posisjon»:** Koordinaten går via vår proxy til Kartverket `https://ws.geonorge.no/kommuneinfo/v1/punkt?nord=..&ost=..&koordsys=4258`, som returnerer kommunenummeret direkte. Brukerens IP når aldri Kartverket, og ingenting lagres.
- **Tokens:**
  - Viewer-token for draft og live.
  - Skrive-token bare for oversetter-jobb og seed, aldri i web-runtime.
  - Robot-tokens defineres i Blueprints.
  - Maskinvarenøkkel-MFA på GitHub, Vercel, Sanity, Neon og Figma.
- **Misbruk (opsjoner):** Vercel BotID og WAF-rate limit på `/api/chat` og `/api/toll`.
- **Avhengigheter:** Renovate grupperer DS og ui-sdk, og sikkerhetsvarsler får egen hastelinje. I CI kjøres `bun audit`/Socket og Semgrep.

### 3.9 API-er og integrasjoner (K19, K24, K25, K35)

- **Innhold:** Sanity Content Lake (GROQ/HTTP), autentisert med tokens og roller.
- **Domene-API (eget, offentlig og skrivebeskyttet):** `/api/v1/tasks`, `/api/v1/actors`, `/api/v1/route?task=…&postnummer=…` og `/api/v1/toll-estimate` (opsjon). OpenAPI 3.1-dokumentet bygges fra koden og serveres på `/api/v1/openapi.json`. Se [api.md](api.md). Parameterne har samme navn som i veiviserne (`postnummer`, ikke `postnr`).
- **Integrasjoner. Koblingene er en del av leveransen (K25):**

  | Integrasjon | Kobling ved lansering | Adapter |
  |---|---|---|
  | Analyse | **Plausible EU via `/_a`-proxy**, hendelsesmodell §6.6/§6.11 | `AnalyticsAdapter` |
  | Kart og datakilder | **Kartverket** (kommuneinfo, adresse, illustrasjonskart) via proxy | `GeoAdapter` |
  | Skjemaløsninger | **BPS-dyplenker** per BPS × formål × språk, med `formLanguage` og nattlig lenkesjekk | `FormHandoffAdapter` |
  | Saksbehandlingssystemer | Ingen brukerdata sendes ved lansering (K09). Definert koblingsvei: `CaseSystemAdapter`-grensesnitt + utgående webhook og lese-API. Konkrete koblinger bestilles under K34 når behovet oppstår | `CaseSystemAdapter` |

- **Selvbetjening (K35):** `actor.handoffs[].purpose` inkluderer «Min side». Senere innlogging kan forhåndsutfylle `RouteContext`.

### 3.10 Database

- **Kjernen trenger ingen DB.** En ny Neon EU-database opprettes **bare** når opsjon 1 eller 2 bestilles, eller ved opt-in til aggregert Søkeinnsikt (SSA-V). Den skal holde:
  - takstdata (`toll_tariff` versjonert, import med diff)
  - pgvector (HNSW på `halfvec`) + `tsvector`
  - anonyme tellere
- **Drizzle-skjema** i `packages/assistant` og `packages/toll-engine`.

### 3.11 IaC og eierskap (K17, K18)

- **OpenTofu** i `infra/tofu/`, med alle providere låst:
  - **`integrations/github`:** repo, grenbeskyttelse/rulesets, CODEOWNERS-fil via `github_repository_file`, environments og Actions-secrets.
  - **`vercel/vercel ~> 5.29`:** prosjekt, domener, env og secrets, firewall og deployment protection.
    ```hcl
    resource "vercel_project" "web" {
      resource_config            = { function_default_regions = ["fra1"] }
      function_failover          = false          # ingen flytting ut av fra1
      auto_assign_custom_domains = false          # manuell promotering (K39)
    }
    ```
  - **`neondatabase/neon = 0.19.0-beta.4`** (opsjoner).
  - **`hashicorp/azurerm`:** state-backend (Azure Storage Norway East) og Valhalla-container (opsjon). Scaleway er alternativ.
  - **DNS-provider** for kundens registrar.
  - **Plausible-nettsted, DeepL-nøkkel og Sentry-prosjekt** som provider-ressurser der providere finnes. Ellers lagres nøklene som tofu-styrte secrets (`secrets.tf`) og distribueres til Vercel og GitHub.
- **Sanity:** `infra/sanity/sanity.blueprint.ts` håndterer datasett (`production`/`staging` med policy `retain`/`protect`), CORS, webhooks og robot-tokens. `defineRole` krever Enterprise.
- **Bootstrap-runbook (`infra/BOOTSTRAP.md`):**
  - Bare rent kontraktuelle steg: opprette kontoer, organisasjoner og lisenser, og plan og seter.
  - Deretter tar IaC over alt. Dette beskrives som bootstrap og **ikke som avvik**.
- **Nattlig `sanity dataset export`** (GitHub Actions) til EU-objektlager. Kvartalsvis restore-test (§3.14).
- **Eierskap fra u1 (M0).** Alt opprettes i kundens navn, med leverandøren som medlem:
  - GitHub (ghe.com EU)
  - Vercel-team
  - Sanity-org
  - Neon-org (opsjon)
  - **Figma-team/org** (Designsystem-fil, profilfiler, FigJam)
  - **Plausible, DeepL, Sentry og uptime-tjenesten**
  - **DNS-registrar**
  - **Hosting av håndboken**

  Ved overlevering (K05/K18) følger kode, IaC, dokumentasjon, **Figma-kildefiler**, illustrasjonskilder og fontlisenser med.

### 3.12 Endringshåndtering, CI og rollback (K39)

| Delkrav | Kontroll |
|---|---|
| Risiko | PR-mal med risikoetikett, ROS-oppdatering ved høy risiko |
| Kvalitetstesting | CI-gates: typecheck, Biome, Vitest, Playwright + axe (nettsted: 5 språk × nøkkelreiser, no-JS. Studio fra T-11), kontrasttest, `tofu plan` og `sanity blueprints plan` postet på PR |
| Beskyttelse mot uautoriserte endringer | Rulesets via tofu, CODEOWNERS, påkrevd review, signerte commits, Vercel Deployment Protection, minste privilegium, MDM-innrullerte endepunkter (K37) |
| Forankring hos kunden | Godkjenning på forhåndsvisnings-URL per PR. Produksjon via **manuell promotering** |
| Rollback | Kode: Vercel Instant Rollback. Innhold: Sanity-historikk (90 d Growth) + nattlig eksport. Infra: revert av commit. DB: Neon PITR |
| Avvik fra prosess | Hotfix-spor med etterfølgende review innen 24 t, logget |

### 3.13 ADR-er (pakke til godkjenning i u1, K16)

**Bilag 2 navngir den konkrete stacken,** slik at godkjenningen i u1 bekrefter det som er tilbudt:
- TypeScript
- Next.js (App Router)
- Sanity (embedded Studio)
- Vercel `fra1`
- OpenTofu + Sanity Blueprints
- Digdir Designsystemet
- **ui-sdk som valgfri beta-avhengighet bare for dokumenterte utvidelser, med DS React som fallback**

**ADR-liste:**

> Prototypen (docs/adr) avviker fra nummereringen under: 0001 samler 0001–0003 (monorepo og stack), 0002 er innholdsmodellen og seeden (del av 0005), 0003 er `resolveActor` (0011), 0015 er CSP uten nonce, 0016 er bompengekalkulatorens egen motor og 0017 er assistenten i søkefeltet. Listen under er planen for tilbudet.

- 0001 Bun + Turborepo
- 0002 Next 16 + Cache Components
- 0003 Sanity embedded i Next
- **0004 CL-modell A (brukerens svar på D-02 føres her i T-01)**
- 0005 hybrid i18n
- 0006 oversettelsesmotor (DeepL EU)
- **0007 hosting og dataresidens, inkludert fallback:** Next `standalone` på Azure Norway East (container + Azure Front Door/CDN, tofu). Konsekvens for fremdriften hvis kunden avviser Vercel i u1: +2–3 uker infraarbeid. Det tas fra P2-verktøyene i den komprimerte varianten (§10.3), slik at u19 holdes. Sanity-avvisning: innholdsmodellen er portabel, men et CMS-bytte er en vesentlig endring, og risikoen står i Bilag 3.
- 0008 Plausible EU
- 0009 OpenTofu + Blueprints
- 0010 deterministisk søkestige
- 0011 `resolveActor` + statisk rutings-JSON
- 0012 SVG-kart uten fliser
- **0013 TypeScript-versjon** (TS 7 vurderes med test: `next build`, `sanity typegen generate`, `storybook build` og `shadcn build` må passere)
- **0014 Git-hosting med EU-dataresidens** (D-20)

**Kodestart:** Rent kunderepo opprettes **etter** K16-godkjenning, på innrullerte enheter (§10.6 steg 1). Det er obligatorisk.

### 3.14 Drift, forvaltning og support (K12, S04, S06, K11)

| Område | Løsning |
|---|---|
| Oppetid og syntetisk overvåking | Uptime-sjekker hvert minutt fra EU (D-21: Checkly eller Better Stack). Syntetiske Playwright-reiser hver time: postnummerflyt, J1 og J8 på nb + ett målspråk. Varsel til vakttelefon og e-post |
| Feilovervåking | **Besluttet: Sentry SaaS i EU-dataregionen** med PII-scrubbing, maskerte URL-parametere og `sendDefaultPii: false`. Fallback: selvhostet GlitchTip i Azure Norway East |
| Hendelseshåndtering | Alvorlighetsgrader A/B/C. Responstid i åpningstid: A innen 1 t, B innen 4 t, C neste virkedag (avtales i SSA-V). Kommunikasjon via driftsmeldinger (`notice`). Post-mortem innen 5 virkedager for A |
| Patching | Renovate ukentlig (gruppert). Sikkerhetsadvisorier (GitHub/Socket) behandles innen 2 virkedager for kritiske og innen 10 for høye. Next/Sanity-patcher følges månedlig |
| Backup og restore | Nattlig Sanity-eksport til EU-objektlager. **Kvartalsvis restore-test** til et testdatasett, logget i `docs/ops/RUNBOOK.md` |
| Support | Kanal: e-post + sakssystem (GitHub Issues eller kundens verktøy). Norsk språk. Hverdager 08–16 (utvidelse prises). Leverandøren har ansvar for teknisk drift og sikkerhet (K12) |
| Halvårlig helsesjekk (S06) | Avhengighetsrevisjon, lett pentest (OWASP Top 10, headers/CSP, tokens), UU-retest av nøkkelreiser på alle 5 språk, gjennomgang av kostnader og lisenser, restore-bevis, rollback-øvelse og rapport til styringsgruppen |
| Årlig | Oppdatering av tilgjengelighetserklæringen (K11), gjennomgang av DPA-er og underleverandørtabell |

---

## 4. Designsystem-strategi

### 4.1 Prinsipp

Kravteksten (K06) avgjør rekkefølgen: **DS først, deretter utvidelse, og avvik helt til slutt.** Hvert unntak dokumenteres. Vi eier wrappere, komposisjoner, mønstre, dokumentasjon og registry (shadcn-tankegang). Vi forker **ikke** DS-CSS eller DS-React.

### 4.2 Komponentbiblioteket `@autopass/ui`: tre nivåer

| Nivå | Innhold | Avvik? |
|---|---|---|
| `core` | `@digdir/designsystemet-react` 1.24.1, re-eksportert eller tynt wrappet (`asChild` med `next/link`, i18n-standarder). Brukes fra server components: klientkomponenter server-rendres til HTML, så P5 (fungerer uten JS) er oppfylt | Nei |
| `composed` | Mønstre bygget bare av DS-komponenter | Nei. Dokumentasjon per mønster |
| `extension` | Behov DS ikke dekker. Atferd fra `@ui-sdk/*` eller egen primitiv, stylet **bare** med `--ds-*` i `@layer pass-ext` | Ja, én DSA-post hver |

**No-JS og ARIA:**
- Flere DS React-komponenter er tynne wrappere rundt custom elements fra `@digdir/designsystemet-web`: `<ds-field>`, `<ds-error-summary>`, `<ds-breadcrumbs>`, `<ds-pagination>`, `<ds-suggestion>` og `<ds-tabs>`.
- `@digdir/designsystemet-web` lastes én gang via en liten klientøy i site-root-layouten.
- I no-JS-flytene setter serveren `id`, `aria-describedby` og `aria-invalid` **eksplisitt** på hvert Field. Det testes i T-13/T-15 med `javaScriptEnabled:false`.
- **Senere bruksmerknad (ikke avvik):** Hvis en bundlemåling etter kontrakt (`next build`-output for flytruten) viser at klient-JS koster for mye, rendres de samme custom-element-markupene med `.ds-*`-klasser direkte fra RSC. DS dokumenterer dette som et støttet, rammeverksuavhengig oppsett (CSS + web).

**Lagrekkefølge og Tailwind-entry** (`apps/web/src/styles/site.css`, sjekkes i T-06):
```css
/* Flate toppnivålag. Tailwinds lag deklareres eksplisitt, slik at preflight (base) havner UNDER ds */
@layer theme, base, tailwind-base, reset, ds, ui-sdk, pass-ext, components, utilities;

@import "@autopass/tokens/dist/autopass.tailwind.css";   /* bare hvis D-10 = ja */
@import "@digdir/designsystemet-css";                     /* DS legger seg i ds.* (nestet under ds) */
@import "@autopass/tokens/dist/autopass.css";             /* T-06 sjekker om .tailwind.css allerede inneholder --ds-*-verdiene; i så fall droppes denne linjen for å unngå duplikater */
@import "tailwindcss";                                    /* theme/base/components/utilities */
@import "@autopass/tokens/src/extensions.css" layer(pass-ext);

/* Tailwind ignorerer node_modules (workspace-symlinker). Kilder oppgis eksplisitt */
@source "../../../../packages/ui/src";
@source "../../../../packages/cms/src";
@source "../";
```
- I tilbudsdemoen er temaet `standard`, så filnavnene blir `standard.css` og `standard.tailwind.css`.
- `ds.utils` ligger under `pass-ext`. Det aksepteres.
- **Alternativ hvis preflight fortsatt slår ut på DS-komponenter:** dropp preflight. Importer da `tailwindcss/theme.css` med `layer(theme)` og `tailwindcss/utilities.css` med `layer(utilities)`.
- **T-06 skal ha en ekte DS Button ved siden av preflight i en test** og verifisere bakgrunn, border og radius.

**Styling-regler:**
- **Aldri** `@ui-sdk/core/web.css`.
- Ingen rå hex/rgb, ingen `--ui-*` og ingen egne custom properties utover `--ds-*` og `--pass-*`. `check-css.ts` håndhever regelen.
- Fokus via `ds-focus` eller `--dsc-focus-*`.
- Alias-tokens slik at `data-color` og `data-size` virker.

### 4.3 ui-sdk sin rolle (D-02, besluttes nå)

**Beslutning som legges fram for brukeren nå (D-02), med anbefaling Modell A:**
- CL-et er vårt, med shadcn-tankegang: eide wrappere, mønstre, dokumentasjon og registry.
- DS React/CSS brukes for alt DS dekker.
- ui-sdk er atferdsmotor **bare i extension-nivået**: navigasjon/drawer, regionkart-primitiv, async autocomplete, tidslinje og assistentpanel.
- Begrunnelse: K06 krever DS der DS dekker behovet.

**Gjennomføring:**
- Svaret føres i ADR 0004 i T-01.
- **Modell B** (ui-sdk-atferd med DS-CSS på kjernekomponenter) blir ikke en generell modell. **T-07-spiken** (mellomfase, ½ dag) kan bare **legge til enkeltunntak av B-typen**, og hvert unntak blir en DSA-post med kompatibilitetsmatrise (`packages/ui/docs/avvik/kompatibilitet.md`).
- **T-07 tester også** om ui-sdk-atferd kolliderer med de globale polyfillene fra `@digdir/designsystemet-web`: popover, focusgroup og dialog `closedby`.
- ui-sdk-agent (`createAgent`) er forbudt via Biome til assistent-opsjonen eventuelt bestilles.

### 4.4 Merkearkitektur og temamodell («rolig kjerne, overlevering med avsender»)

**Merkearkitektur (K02, K03, K08):**
- AutoPASS-logoen er hovedmerket.
- Nettstedsnavnet er «autopass.no».
- Endorsement: «Drevet av de regionale bompengeselskapene».
- Footer har fem BPS-logoer med lik vekt.
- BPS-ene vises som ansvarlige avsendere der ansvaret skifter.

**Ett produksjonstema `autopass`.** Startverdiene for BPS-fargene **avledes fra de faktiske logofargene** (`word/media/image1–11`) og kjøres gjennom DS theme builder og kontrasttest (mellomfasen, T-04b). Observasjoner fra logoene:

| Fargenavn | Logo-observasjon | Startverdi (foreløpig) | Merknad |
|---|---|---|---|
| `accent` | AutoPASS logo-navy | #253672 (11,36:1) | Kjerne og alt felles innhold |
| `neutral` | – | blågrå (theme builder) | Flater og tekst |
| `ferde` | teal | #477878 (ikke #599796, som feiler som fylt knapp: 3,34:1) | Måles mot logo |
| `fjellinjen` | **mørk grønn** | avledes fra logo (ikke burgunder) | Kolliderer med grønne aksenter hos Vegamot og BPS Nord |
| `vegfinans` | **nesten svart navy** | avledes fra logo | #37466b ligger ΔE(CIE76) ≈ 17 / ΔE_OK ≈ 0,06 fra logo-navy, altfor nær accent til å skille seg ut |
| `vegamot` | navy med grønn/teal aksent | avledes fra logo | Kolliderer med accent og ferde |
| `bpsnord` | mørk teal og grønn | #05515e (måles mot logo) | Kolliderer med ferde |

- **Kollisjonsregel:** Flere ekte merkefarger kolliderer (navy, teal, grønn). Derfor er **logo og navn den primære identifikatoren**. BPS-kortet er nøytralt, og BPS-aksenten brukes **bare i stripe og border**. «Farge betyr ansvar» betyr da «avsenderen er tydelig merket», ikke «fem fullfargekort».
- **Eksplisitt forutsetning for BPS-godkjenningen i u7:** Hver BPS godkjenner bruken av sin farge som aksent, og logo og navn bærer identiteten.

**Hvor farge kan opptre:**
- Kjernen bruker `<html data-color="accent">`.
- BPS-aksent bare på Aktørkort, postnummerresultat, BPS-kontaktblokker, kartregioner og footer-stripe.
- BPS-farge settes alltid fra data (`data-color={stegaClean(actor.colorKey)}`), aldri av redaktøren og aldri fra geolokasjon.
- Logo, navn og farge vises alltid sammen (WCAG 1.4.1).
- Fargeovergangen slås av ved `prefers-reduced-motion`.

**Øvrige regler:**
- **Plikt og rettighet:** Plikt vises på `neutral` flate med «!»-ikon og overskrift. Rettighet vises på `accent` `surface-tinted` med hake-ikon og overskrift.
- **Alvorlighetsgrad:** DS `info/success/warning/danger`. Redaktøren velger mening via ToneInput.
- **Modi:**
  - Lys ved lansering.
  - `forced-colors` og `prefers-contrast: more` som DSA-008.
  - Mørk modus bare etter grønn matrise (D-09).
  - Flytmodus med `--ds-size: var(--ds-size--lg)` på små skjermer.
- **Konsepttemaer (internt, mellomfasen):** `designsystemet.concept.jsonc` med **Vegskilt**, **Landskap** og **Kvittering**, alle med identiske fargenavn.
  - Brukes som Figma-modes, med en skjult `?theme=`-bryter og i Tema-lab.
  - Forkastet: sesongtemaer, temaer per språk og autotema fra geolokasjon.

**Typografi (K04):**
- Typografivalget er et **eget steg i profilverksted 1 og 2**, med 2–3 kandidater. Inter er én av dem (OFL, dekker ą ę ł ń ś ź ż ñ ß, selvhostet via `next/font`).
- LFT Etica (SVV) brukes ikke uten lisens.
- En eventuell lisensiert display-font blir en DSA-override (D-13).

**Illustrasjoner (K04): egen leveranse i profilsporet u3–9:**
- Stil og regler (strek, flate, farge fra tokens, ingen tekst i bilder, alt-tekstregler).
- Et definert sett:
  - spot-illustrasjoner for de 8 toppoppgavene
  - 4 målgruppedører
  - «Hvem gjør hva?»-diagrammet
  - tomtilstander og feilsider
- Leveres som SVG-kildefiler i kundens Figma og i `packages/ui/assets/illustrations`. Er med i Bilag 3, i håndbokens disposisjon og i prisen.

**Ikoner:** `@navikt/aksel-icons`.

### 4.5 Token-pipeline (kode er sannhetskilden)

```
theme.designsystemet.no ──(eksporter config)──► packages/tokens/designsystemet.config.jsonc (PR-review = endringskontroll)
   bunx @digdir/designsystemet@1.24.1 -c designsystemet.config.jsonc   (turbo "tokens", cache på config-hash)
   output: [{type:"design-tokens",dir:"design-tokens"},{type:"css",dir:"dist",tailwind:"v4"},{type:"types",dir:"dist"}]
      ├─ design-tokens/*.json ──► Figma (Tokens Studio pull fra git, eller Figma MCP use_figma som skriver variabler)
      ├─ dist/<tema>.css (+ .tailwind.css) ──► apps/web/src/styles/site.css, Studio-forhåndsvisninger
      └─ dist/types.d.ts ──► typede fargenavn (ToneInput, actor.colorKey, data-color)
```
- `dir` settes eksplisitt, fordi CLI-standarden er `designsystemet/` og `designsystemet/design-tokens`.
- `package.json` i tokens-pakken har `exports` for `./dist/*` og `./src/extensions.css`.
- **Aldri push fra Tokens Studio.** Endringer forfremmes via PR mot config.
- **CI:**
  - `contrast.test.ts`. I tilbudsuka gjelder den bare `standard`-temaet. Fra mellomfasen gjelder den 7 farger × lys/mørk, med `base-default` ≥ 3:1 og `base-contrast-default` ≥ 4,5:1.
  - Visuelle snapshots.
  - `check-generated`.

### 4.6 Profilhåndbok (K04, K05)

- **Uke 2–9:** Storybook 11 (`apps/handbook`) med MDX-sider:
  - prinsipper og merkearkitektur
  - farger og overleveringsregler (inkludert kollisjonsregelen)
  - **typografi (begrunnet valg)**
  - **illustrasjoner (stil, regler og sett)**
  - ikoner, tokens og komponenter med nivå-tagger
  - mønstre og avviksregister
  - guide for temaendring
  - «slik bestiller BPS videreutvikling»
  - lenker til Figma-kildefilene i kundens org
- **Senere (D-12):** `/profil` eller Fumadocs.
- **Fase 2:** `registry.json` (shadcn 4.23.1).

### 4.7 Avviksregister

`packages/ui/docs/avvik/DSA-NNN-<slug>.mdx` har disse feltene:
- type (Extension / Variant / Override / Implementation)
- DS-referanse
- brukerbehov og K-krav
- hvorfor DS ikke dekker behovet, og hvilke DS-alternativer som er prøvd
- UU-analyse (APG, WCAG SC, testbevis)
- tokens
- eier og status
- upstream-forslag
- exit-plan

Registeret starter med **bare reelle utvidelser**:

| ID | Komponent | Grunnlag |
|---|---|---|
| DSA-001 | SiteNavigation (megameny + mobilpanel) | ui-sdk `navigation-menu` + `drawer`. DS har ingen |
| DSA-002 | StepIndicator | Prøv komponert `<ol aria-current="step">` først |
| DSA-003 | RegionMapPicker (SVG + speilet liste) | Egen primitiv, `checkPattern`/`checkServer` |
| DSA-004 | Async autocomplete | Bare hvis `EXPERIMENTAL_Suggestion` feiler |
| DSA-005 | RouteStops (opsjon kalkulator) | |
| DSA-006 | PassageTimeline (opsjon) | Prøv komponert liste først |
| DSA-007 | AssistantPanel (opsjon) | `drawer` + live region + KI-merking |
| DSA-008 | Høykontrast-/forced-colors-regler | |
| DSP-001/002 | Steg for steg (GOV.UK) og veiviser-regler (Skatteetaten) | Lånte mønstre |

**Bygges ikke:** toast, kalenderdatovelger, kommandopalett og flagg i språkvelger.

### 4.8 Testing av CL

- Vitest 5 + jsdom 31 + Testing Library.
- ui-sdk-agenttest per mønster.
- `checkPattern`, `checkServer` og `checkDirection` for egne primitiver.
- Vitest browser-modus.
- Playwright + axe på ekte sider, inkludert **no-JS-varianter** som sjekker `aria-describedby` og `aria-invalid` på Field.

### 4.9 Komponentliste

- **core:** Button, Link, Heading, Paragraph, List, Divider, Table, Tag, Badge, Breadcrumbs, SkipLink, Alert, Spinner, Skeleton, Card, Details, Tabs, Dialog, Popover, Dropdown, Fieldset, Radio, Checkbox, Field/Textfield/Input, Select, `EXPERIMENTAL_Suggestion`, ToggleGroup, Switch, Chip, ValidationMessage, ErrorSummary og Pagination.
- **composed:**
  - Oppgaver og søk: TaskGrid/TaskTile, SearchAskField.
  - Flyt: FlowShell, QuestionStep, InvoiceSenderPicker, EligibilityChecklist, AnswerSummary og ShowAllOnOnePage.
  - Utfall: OutcomeHeader, ShortAnswer, DutyRightPair og RuleItem.
  - Aktør og overlevering: **ActorCard**, HandoffNotice og ContactBlock.
  - Postnummer: PostcodeField og PostcodeResult.
  - Steg for steg: StepByStepList og StepByStepSidebar.
  - Tillit og innsikt: OfficialBar, LastReviewed, PrivacyNote, FeedbackPrompt og FraudCheck.
  - Ramme: NoticeBanner, LanguageSwitcher, EndorsementBar, BpsFooterStrip, WhoDoesWhatDiagram og AudienceDoors.
  - Annet: AiLabel og AccessibilityStatement.
- **extension:** se DSA-tabellen.

---

## 5. Sanity Studio

### 5.1 Oppsett og plugins

- **Plugins:**
  - `@sanity/document-internationalization`
  - `sanity-plugin-internationalized-array` + `@sanity/language-filter` (påkrevd)
  - `@sanity/locale-nb-no`
  - `presentationTool` og `structureTool`
  - `sanity-plugin-media` (alt-tekst påkrevd)
  - `@sanity/orderable-document-list`
  - `@sanity/vision` (bare admin)
- **`@sanity/assist`** er av som standard (D-11).
- **Workspaces i kundens prosjekt:** «Produksjon» (`production`) og «Test» (`staging`). **Demo og utvikling** ligger i leverandørens eget prosjekt, med datasettene `development` og `demo`.

### 5.2 Desk structure (norsk, organisert etter redaktøroppgaver)

1. **Start:** dashboard med mine oppgaver, oversettelseskø med **språkdekning for lanseringsinnhold**, planlagte utkast, ødelagte lenker, «sist kontrollert» eldre enn 6 mnd, og hjelp.
2. **Oppgaver og veivisere:** Oppgaver (`task`), Veivisere (`flow`), Steg for steg (`stepByStep`) og Utfall (`outcome`).
3. **Innhold:** Forside, Målgruppesider (`audiencePage`), Plikter og rettigheter (`rule`), Referansesider (`page`), Varsler (`notice`) og **Tilgjengelighetserklæring** (singleton per språk).
4. **Aktører og bompengedata:** `actor`, `fritakType`, Postnummer, `tollStation` og `tollProject`.
5. **Oversettelser:** Oversettelsessenter, Ordliste, Overstyringer, Grensesnittekster og Språk (bare admin).
6. **Innsikt:** Svartest og Aktøroversikt. Søkeinnsikt og Dekningsmatrise kommer under SSA-V.
7. **Navigasjon og oppsett:** Hovedmeny, Bunntekst, Nettstedsinnstillinger og Omdirigeringer.
8. **Medier**
9. **Admin:** Vision, språkregister og feature flags.

### 5.3 Dokumenttyper

| Type | i18n | Nøkkelfelt |
|---|---|---|
| `task` | felt | tittel med brukerens ord, `synonyms[]` per språk, `audience[]`, ikon, `entry`, prioritet, `chip`, `illustration` |
| `flow` | **felt** | `kind`, `intro`, `beforeYouStart[]`, `estimatedMinutes`, `startNode`, `nodes[]` (`question`, `postcode`, `stationPick`, `invoiceSenderPick`, `checklist`, `info`, `outcome`), eksplisitt `nodeId` og `optionId`, `label`, `hint`, `next`, `sets{contextKey,value}`. Per språk: `enabled` (§5.4). Validering: unåbare noder, hengende mål, sykler, manglende utfall, komplett per språk |
| `stepByStep` | dokument | ordnede steg med `og`/`eller`-understeg, lenker, kostnader, `memberPages[]` |
| `outcome` | dokument | **`shortAnswer` (≤300 tegn, påkrevd)**, konklusjon, `mustDo[]`, `rules[]`, `actorResolver`, `handoffPurpose`, `owner`, **`lastReviewedBy/At`**, `isLaunchContent` |
| `rule` | felt | `kind`, tittel, tekst, **`source`**, `owner`, `reviewedAt`, `validFrom/To`, `appliesTo[]` (`avtale`, `uten-avtale`, `privat`, `bedrift`, `utenlandsk`, `fritak`, `tung`, `leiebil-leasing`, `el-hydrogen`, `mc`) |
| `audiencePage` | dokument | målgruppe (**privatperson / bedrift / utenlandsk bilist / fritak**), intro, utvalgte oppgaver, regler filtrert på `appliesTo` i visningene **«Med avtale (avtalekunde)» / «Uten avtale (fullpriskunde)»**, SEO |
| `actor` | felt | `type`, navn, logo, brevhode-bilde (krever tillatelse), `colorKey`, `canHelpWith[]`, `cannotHelpWith[]`, `supports[]`, `handoffs[]` = {purpose, fritakType?, url per språk, **formLanguage[]**, channel, whatYouNeed[], processingTime}, telefon og åpningstid |
| `fritakType` | felt | `basis` (bosted/prosjekt/adresse), `eligibility[]`, `documents[]`, `variants` |
| `postcodeMapping` | – | én per BPS: kommunenr[] + postnummer-unntak, `validFrom`, importmetadata |
| `tollStation` / `tollProject` | felt | `stationId`, navn, geopunkt, prosjekt → `actor` |
| `notice` | dokument | tone, fra/til, plassering, `appliesTo[]`, `bps[]` |
| `page` | dokument | referanseside med kuratert blokksett |
| `accessibilityStatement` | dokument | singleton per språk, uustatus-lenke, `lastReviewedAt` |
| `glossaryTerm` | felt | nb-term, godkjent oversettelse per språk, `doNotTranslate`, merknad |
| `translationOverride` | felt | per språk: finn → erstatt (ordgrense), gyldighet, begrunnelse |
| `uiString` | felt | navnerom + nøkkel → tekst per språk |
| `language` | – | `id`, `title`, `nativeName`, `enabled`, `fallback`, `order` |
| `navigation`, `settings`, `redirect` | felt/– | singletons |

### 5.4 i18n-modell (K26, K27)

- **Språk:** nb er alltid kilden. **De fire målspråkene er en, es, de og pl**, til sammen 5 språk ved lansering.
- **Nye språk:** legges til som `language`-dokument + env/tofu, uten kodeendring. Dokumentmaler for nye språk lages ved build (initial value templates per språk).
- **Feltnivå** for strukturert innhold: `flow`, `task`, `rule`, `actor`, `fritakType`, `tollStation`, `glossaryTerm`, `uiString`, `navigation` og `settings`.
- **Dokumentnivå** for lengre tekst: `outcome`, `stepByStep`, `page`, `audiencePage`, `notice`, `accessibilityStatement` og forside.
- **Lanseringsregel (K26, M6):** **100 % av lanseringsinnholdet** skal være publisert og kvalitetssikret på alle 5 språk før go/no-go. Det gjelder alle oppgaver, flyter, utfall, målgruppesider, `uiString` og tilgjengelighetserklæringen. Beviset er dekningsrapporten fra Oversettelsessenteret, og ingen skjuling eller fallback er tillatt ved lansering.
- **Bare for innhold opprettet etter lansering:**
  - `flow.enabled[lang]` kan midlertidig holde en ny flyt skjult på et språk («Denne veiviseren finnes på: …»).
  - Fallback-kjeden pl → en → nb kan brukes for enkeltstrenger, med riktig `lang` og merkingen «Svar basert på norsk innhold».
  - **Tidsgrense: 10 virkedager.** Dashboardet varsler redaktøren fra dag 1. Etter fristen eskaleres saken til administrator.
  - Dette beskrives eksplisitt i W-03 som tiltak for konsistent opplevelse på tvers av språk (K27).

### 5.5 Oversettelsesflyt (E27): KI + ordliste + overstyring på ordnivå

1. **Kilde:**
   - Redaktøren lagrer nb.
   - Hver målversjon har `translationSource {sourceRev, sourceHash per felt, method: ai|human, translatedAt, reviewedBy}`.
   - Når nb endres, merkes målversjonen «Utdatert» felt for felt.
2. **«Oversett med KI»** kaller `@autopass/translate` i en Vercel-funksjon i `fra1`:
   - **Strukturbevarende:** bare tekstnoder oversettes. `_key`, `_type`, `nodeId`, `optionId`, referanser og slug-ID-er røres aldri.
   - **Ordliste:** DeepL-glossar per språkpar (nb→en/de/es/pl, støtte verifiseres). `doNotTranslate`-termer beskyttes med tagger.
   - **Etterbehandling:** `translationOverride` kjøres ved *hver* ny oversettelse og vises som diff.
   - **Låste felt:** manuelt endrede felt hoppes over til redaktøren låser dem opp.
   - Resultatet skrives **alltid til utkast**. Kunden kvalitetssikrer.
3. **Oversettelsessenteret:** matrise dokument × språk × status, «Oversett manglende», og **dekningsrapport for lanseringsinnhold** (M6-bevis).
4. **Alternativ motor:** Sanity Agent Actions `translate`, hvis EU-behandling bekreftes skriftlig.
5. **Prismodell for Bilag 5a** (tallene verifiseres):
   - **Engangspris:** pipeline, ordliste- og overstyringsverktøy, Oversettelsessenter og opplæring.
   - **Månedspris for de 4 målspråkene:** DeepL API Pro (grunnavgift + tegn), ordlistevedlikehold og drift.
   - **Kostnadsdrivere:** tegn, hvor ofte det oversettes på nytt, antall språk og ordliste.
   - **Evalueringscaset:** 30 sider × 4 målspråk ≈ 120 sideoversettelser ≈ 0,5 M tegn.

### 5.6 Live forhåndsvisning (K20)

- `presentationTool({ resolve: { locations, mainDocuments }, previewUrl: { previewMode: { enable: '/api/draft-mode/enable' } } })`.
- `defineLocations` per type og språk. **Hver flytnode** kan forhåndsvises på `/<flyt>?steg=<nodeId>`.
- Visual Editing med klikk-til-rediger. Brytere for mobil, nettbrett og desktop, og for `?scheme=dark` og `?contrast=more`.
- **Partitioned draft-cookies / Firefox-lagringstilgang** er bare relevant hvis Studio kjører på et annet nettsted enn frontenden, for eksempel en separat `redaksjon.autopass.no`-deploy eller `*.sanity.studio`. Med `/studio` på samme domene (D-15) er iframen same-origin, så dette er ikke et kjent problem.

### 5.7 Egne verktøy og inputs (prioritert)

| Prio | Verktøy/input | Innhold | Når |
|---|---|---|---|
| P1 | **Veiviser-bygger** | Skjemabasert redigering. Skrivebeskyttet `@xyflow/react`-graf. «Test flyten»-simulator. Inline validering. Komplett-merker per språk | Tilbudet viser bare skisse. Mellomfase v0, ferdig u10 |
| P1 | **Postnummer-verktøy** | CSV/XLSX-import, diff, dekningsrapport, «Test et postnummer», publisering bygger JSON på nytt | u6–8 |
| P1 | **Oversettelsessenter + Ordliste + Overstyringer** | §5.5 | Tilbudet viser bare skisse. Ferdig u10 |
| P1 | **ToneInput**, **ShortAnswerInput**, **AppliesToInput**, **NodeIdInput / LinkInput** | – | u7 |
| P2 | **Aktøroversikt** | Matrise aktør × formål × språk, nattlig lenkesjekk | u10 |
| P2 | **Svartest** | Søk → stigetrinn og mål | u12 |
| P2 | **Start-dashboard** | §5.2 | u7 |
| P3 | Søkeinnsikt, Dekningsmatrise, Tema-lab | **SSA-V-veikart / K34**, ikke i akseptanseperioden | – |
| Opsjon | Bomstasjons- og takstverktøy, eval-panel for assistent | Hvis bestilt | |

Alle verktøy bygges med `@sanity/ui`, fungerer fullt med tastatur, har labels og feilmeldinger, og testes med axe og **på 820 px bredde** (K21, K23).

### 5.8 Roller og plan (K12, K24)

- **Growth** ($15 per sete per mnd): 5 × Administrator, 8 × Editor, Contributor, Viewer og Developer. ≈ $195/mnd for 13 seter. **2 datasett inkludert** (production + staging).
- **Enterprise (priset opsjon, D-07):** egne roller per BPS, SAML SSO (Entra ID) og 365-dagers historikk. **Content Releases er et tillegg også på Enterprise** og prises som egen linje. Å skjule ting i Structure basert på rolle er bare UX og ikke tilgangskontroll.
- **Gjennomgangsflyt på Growth:** utkast → Comments/Tasks → publiser eller planlagt utkast.

### 5.9 UU og responsivitet i Studio (K21, K23)

- Sanitys siste ACR er fra 2022 (Studio 2.30): «partially conformant».
- **Tiltak og tidspunkter:**
  1. Be om oppdatert ACR for v6 (accessibility@sanity.io) i u1.
  2. Bygg alle egne inputs og verktøy til AA.
  3. **Studio-e2e med axe i CI fra T-11.**
  4. **Intern audit ved M3 (u7):** den konfigurerte Studioen og alle egne verktøy testes med axe, tastatur, NVDA og 820 px nettbrett.
  5. **Ekstern audit i u11:** Studio og verktøyene er ferdige ved M4 (u10).
  6. **Retest i u15–16.**
  7. Malene håndhever UU: alt-tekst, overskriftsrekkefølge, lint av lenketekst og `lang`.
- **Utbedringsvei for funn i kjerne-Studio:**
  - Sanity-sak og ACR-forespørsel.
  - Omvei via egen input eller structure (for eksempel erstatte et problematisk standardfelt med en egen input).
  - Dokumentasjon i tilgjengelighetserklæringen med plan.
- **Ingenting om dette i Avviksskjema.**

### 5.10 Prinsipper for redaktøropplevelsen

- **Én plass per ting.**
- **Norsk overalt.**
- **Advarsler veileder, feil blokkerer.**
- **Ingen designknapper.**
- **Feltgrupper.**
- **Rike forhåndsvisninger i lister.**
- **Presentation er hovedinngangen.**
- **Spørsmålstrær før prosa.**

### 5.11 Inspirasjonsrepoer

| Repo | Hva vi henter |
|---|---|
| sanity-io/sanity-template-nextjs-clean | `live.ts`, draft-mode-ruter, `presentation/resolve.ts`, AGENTS.md |
| robotostudio/turbo-start-sanity | Blokkmappe, «Pages by Path», Playwright for Presentation |
| sanity-io/demo-course-platform | i18n-strategier, Label Group, seed-generator |
| sanity-io/demo-marketing-site-nextjs | Skjult `language` via initial value templates |
| nuotsu/sanitypress | Rutegruppene `(frontend)`/`(studio)`, modul-miniatyrer, omdirigeringer |
| ogi988/sanity-page-builder | UX for egne inputs |
| pedroduke/sanity-nextjs-cloudflare-i18n-starter | hreflang, ingen fallback-lekkasje |
| sanity-io/plugins | document-internationalization og internationalized-array |
| c:\development\handlo\packages\sanity | Brukerens egen `live.ts`, `presentationTool` og internationalized-array |

---

## 6. Frontend: IA, navigasjon, reiser og verktøy

### 6.1 Designprinsipper

| # | Prinsipp | Konsekvens |
|---|---|---|
| P1 | Oppgaven først, med brukerens ord | Forsiden: «Hva skal du gjøre?» + 8 fliser |
| P2 | Ett spørsmål per skjerm, vanligste svar først, maks 3–4 spørsmål | Skatteetatens veiviserregler. «Vet ikke» med hint |
| P3 | Konklusjon → Dette må du gjøre → Dette har du rett til → Aktørkort | Fast utfallsmal |
| P4 | Alle utfall har en URL | Indekserbare utfall |
| P5 | Fungerer uten JS | GET-skjema, tilstand i URL, ARIA satt av serveren |
| P6 | Aldri blindvei | «Usikker? Se alle alternativer» og «Feil selskap?» |
| P7 | «Vis alt på én side» | Lineær fulltekstvisning |
| P8 | Avsender betyr ansvar | §4.4 (logo + navn + aksent) |
| P9 | Spør om fakta, ikke identitet | «Er kjøretøyet over 3,5 tonn? (står i vognkortet, felt F.2)» |

### 6.2 Navigasjon

- **Offisiell linje:** «Offisiell informasjon om bompenger fra de regionale bompengeselskapene · Slik kjenner du igjen svindel →».
- **Header (desktop):**
  - Logo + endorsement.
  - Primærnavigasjon: **Faktura og betaling · Brikke og avtale · Fritak og rabatter · Klage · Utenlandsk bilist**.
  - Verktøyfelt: **Hvem skal jeg kontakte?** · **Søk eller spør** · **Språk** (文A + endonymer).
- **Mobil:** logo · «Hvem kontakter jeg?» · «Meny».
- **Menypanel (maks 2 nivåer):**
  - **Oppgaver:** Forstå fakturaen · Betal en faktura · Skaff brikke og avtale · Har kjøpt eller solgt bil · Søk fritak · Finn ditt bompengeselskap · Klag på passering eller faktura · Hva koster turen? *(opsjon, ellers Priser og bomstasjoner)* · Er dette svindel?
  - **Gjelder det deg?** (kundens målgrupper): **Privatperson · Bedrift · Utenlandsk bilist · Fritak**, hver med «Med avtale / Uten avtale». Sekundært: Tunge kjøretøy over 3,5 t · Leiebil og leasing · El og hydrogen.
  - **Om ordningen:** Rettigheter og plikter · Slik fungerer bompenger · Priser og bomstasjoner · Hvem står bak autopass.no.
- **Footer:**
  - «Hvem skal jeg kontakte?»-router.
  - Fem BPS-logoer med lik vekt.
  - **Tilgjengelighetserklæring** (egen side på autopass.no + uustatus-lenke).
  - Personvern («Vi bruker ikke informasjonskapsler»).
  - Nettstedskart, driftsmeldinger og `security.txt`.
- **Forsiden:**
  1. Oppgavefliser (med spot-illustrasjoner)
  2. Varselfelt
  3. «Hvem gjør hva?»-diagram
  4. Målgruppedører
  5. Kalkulator-teaser eller Priser
  6. Footer

### 6.3 URL-er og sidetyper

- **Språk:** nb på rot. `/en /es /de /pl` med oversatte slugs.
- **Ruter:**
  - Flyt: `/<oppgave>`. Utfall: `/<oppgave>/<utfall>`.
  - Postnummer: `/fritak/finn-bompengeselskap?postnr=1337` (med valgfri `&type=hc`).
  - Søk: `/sok?q=`. Router: `/kontakt`. Erklæring: `/tilgjengelighet`.
- **Kontekstparametre** (hviteliste i `packages/core/src/i18n/context.ts`): `avtale`, `kjt`, `reg`, `kunde`, `drivstoff`, `postnr`, `kommune`, `type`, `avsender` og `stasjon`.
- **Målgruppesider:** Standardvisningen er indekserbar. `?avtale=`-variantene har `noindex` og canonical.
- **Omdirigeringskart** fra gamle `/no/kunde/*` og `/en/user/*`.

### 6.4 Kjernemekanikk: `resolveActor` og Aktørkort

**Fire rutenøkler:**

| Nøkkel | Brukes til | Datakilde |
|---|---|---|
| Bosted (postnr → kommune → BPS) | HC-fritak og «Finn ditt bompengeselskap» | Kundens postnummerliste (K31) + Bring |
| Fakturaavsender | «Jeg har fått en faktura» | `actor` |
| Avtale/kjøretøy | Avtale → utsteder. Uten avtale → BPS. Utenlandsk uten brikke → Epass24/AutoPASS-avtale. Over 3,5 t → brikkeplikt | Spørsmål i flyten |
| Stasjon/prosjekteier | Klage, lokale regler, prosjektbaserte fritak | `tollStation` → `actor` |

```ts
// packages/core/src/routing/types.ts
type RouteContext = {
  task: TaskId; customerType?: "privat" | "bedrift";
  hasAgreement?: boolean | "unknown"; vehicleOrigin?: "no" | "foreign"; heavyVehicle?: boolean | "unknown";
  invoiceSender?: ActorId; fritakType?: FritakTypeId;
  postcode?: string; kommunenr?: string; stationId?: string;
};
type RouteResult =
  | { kind: "actor"; actor: ActorId; reason: ReasonCode; handoff: HandoffPurpose }
  | { kind: "ask"; question: "kommune" | "invoiceSender" | "hasAgreement" | "station" | "fritakType"; options: string[] }
  | { kind: "none"; reason: "svalbard" | "unknownPostcode" | "poBox" | "notEligible" | "noToll" };
export function resolveActor(ctx: RouteContext, data: RoutingData): RouteResult;
```

- **Motoren er ren og deterministisk.** Gyldne tester signeres av hver BPS i u8. Fram til da brukes `fixtures/demo-routing.json` (merket «Eksempeldata»).
- **Aktørkortet viser:**
  - logo og navn (+ aksent)
  - **Hvorfor**-forklaring
  - «Kan hjelpe med / Kan ikke hjelpe med»
  - «Før du går videre»
  - primær-CTA med **HandoffNotice**
  - telefon og åpningstid
  - «Feil selskap?»
  - **PrivacyNote**
  - **LastReviewed**
  - Når fritakstypen ikke er kjent: én dyplenke per relevant fritakstype (se §6.6)

### 6.5 Nøkkelreiser

| ID | Reise | Kjerne | Maks steg |
|---|---|---|---|
| J1 | «Jeg har fått en faktura» | «Hvem står som avsender øverst på fakturaen?» → BPS eller utsteder. «Spar med avtale» | 2 |
| J2 | Søk fritak / Finn ditt bompengeselskap (E32) | §6.6 | ≤3 (4) |
| J3 | Utenlandsk bilist | Steg for steg: brikke? → Epass24 eller AutoPASS-avtale → leiebil → faktura i posten → betal eller bestrid | – |
| J4 | Kjøpt eller solgt bil | Steg for steg: eierskifte → brikken følger avtalen → overgangsperiode → «Skaff brikke» | – |
| J5 | Klag på passering eller faktura | «Har du avtale?» Ja → utsteder. Nei → «Hvilken bomstasjon?» → stasjonseier | 2 |
| J6 | Er dette svindel? | Tre sjekker, `danger`-Alert, ekte avsendere | 1–3 |
| J7 | Bedrift (flåte, leasing, tunge) | Steg for steg: bedriftsavtale, passeringsfiler/MVA, leasing, tunge kjøretøy | – |
| J8 | «Hvem skal jeg kontakte?» | Avtale? → norsk/utenlandsk? → hva gjelder det? → Aktørkort | ≤3 |

### 6.6 Postnummervelger (K31, E32)

**Forutsetning** (W-10 og W-04-teksten): *«Basert på dagens praksis, der fritak for forflytningshemmede søkes hos BPS i bostedsfylket. Øvrige fritak rutes etter prosjekt.»* Løsningen fungerer også om kundens postnummerliste skal gjelde alle fritakssøknader.

**Innganger:** J2 · `/fritak/finn-bompengeselskap` · routeren · søk (4 siffer) · assistentens handlingskort · delbar `?postnr=`.

**To veier, begge ≤3 steg:**

**A. «Finn ditt bompengeselskap»** (direkte inngang, slik linje 239 beskriver: postnummer og/eller kart → riktig BPS for å fullføre fritakssøknaden):
1. Postnummer (skjerm 2).
2. Aktørkort. Fritakstypen velges **på Aktørkortet**, ved valg av dyplenke: «Søk fritak for forflytningshemmede → / Andre fritak (buss, landbruk, bosted ved bomstasjon) → sjekk hvilket prosjekt». Prosjektbaserte typer får en kort forklaring og router videre.

Normalt 2 steg, 3 ved tvetydighet.

**B. «Søk fritak»** (oppgaveinngang): skjerm 1 «Hva vil du søke fritak for?» → bare `basis=bosted` (HC) går videre til postnummer → Aktørkort. Buss, landbruk og bostedsfritak går til prosjekt- eller adresseruting.

Normalt 3 steg, 4 ved tvetydighet.

**Skjermene:**
- **Skjerm 1 (bare vei B):** Fieldset + Radio fra `fritakType`. For HC vises en sjekkliste for vilkår som ikke blokkerer, med egen variant for barn under 18.
- **Skjerm 2: «Hvor er du folkeregistrert?»**
  - Textfield `inputmode="numeric" autocomplete="postal-code" maxlength=4 pattern="\d{4}"`.
  - Polite live region etter 4 siffer. Uten JS skjer oppslaget ved innsending.
  - Serveren setter `aria-describedby` og `aria-invalid`.
  - **Bring-kategorier:**
    - `G` (gate), `B` (både gate og boks) og **`F` (flere bruksområder)** er gyldige for bosted. `F` behandles som `B`. Hvis kommunen er tvetydig, spør løsningen (testes i T-09).
    - `P` (postboks) og `S` (servicenummer) gir meldingen «1301 er et postboksnummer. Skriv postnummeret der du bor.»
    - Svalbard (9170–9179) får eget utfall (regelen verifiseres).
    - Ukjent postnummer gir meldingen «Postnummeret 0000 finnes ikke …».
  - **Sekundære valg:**
    - **«Bruk min posisjon»** sender koordinaten til `kommuneinfo/v1/punkt` via proxy og får kommunenummeret direkte.
    - **«Velg i kart eller liste»**.
- **Skjerm 2b: tvetydighet.** «Postnummer 1481 dekker flere kommuner. Hvilken bor du i?» Fallback: adressefelt via Kartverkets Adresse-API, gjennom proxy.
- **Skjerm 3: Aktørkort**, med dyplenke per BPS × fritakstype × språk.

**Kart og liste** (progressiv forbedring, DSA-003, ikke i tilbudsdemoen):
- SVG med 5 BPS-regioner fra Kartverkets illustrasjonskart.
- Valg av region zoomer til en kommuneliste.
- Ekte `<button>`, speilet av en liste.
- Mobil viser listen først.

**Måling:** `pnr_resolved`, `pnr_ambiguous`, `pnr_unknown`, `pnr_pobox`, `wrong_company_clicked`, `handoff_clicked{bps}`.

**Tilbudstekst (W-04):** «≤3 steg uansett inngang, ett ekstra steg bare ved tvetydige postnumre. Kart er et tillegg, aldri eneste vei. Løsningen spør heller enn å gjette.»

### 6.7 «Søk eller spør»: deterministisk stige

0. **Masker** fødselsnummer, registreringsnummer, e-post og telefon i nettleseren, og vis en melding.
1. **Postnummer** gir postnummerkortet.
2. **Rutemønstre per språk** gir kalkulatoren (opsjon) eller «Priser og bomstasjoner».
3. **Synonymer** (`task.synonyms`).
4. **Fulltekst:** GROQ `score()`/`boost()`, gruppert som Svar · Veiledninger · Aktører.
5. **Assistent:** bare hvis opsjonen er bestilt.
6. **Null treff** gir routeren og A–Å-registeret.

Analysen får bare `intentId`, stigetrinn, språk og null-treff-flagg.

### 6.8 Opsjon 1: Bompengekalkulator (K40, E41)

- **UX på én skjerm:**
  - fra/til med autocomplete og stopp
  - avreise
  - kjøretøy i vanlige ord
  - drivstoff
  - avtalebryter, men begge prisene vises
- **Resultat:**
  - total
  - passeringer med klokkeslett
  - regel-chips
  - kart + liste
  - «Slik regnet vi»
  - prisdato og «Estimat»
  - «Spar X kr med avtale»
  - ruterkrok til J5
- **Motor:**
  - Valhalla selvhostet (Geofabrik Norway, ukentlig) i Azure Norway East.
  - `packages/toll-engine` med porter fra NVDB objekttype 45, flatbush + turf og takstregler fra kundens prisdata i Neon EU.
  - Gyldne tester.
  - **Aldri** Vegvesens Ruteplantjeneste eller andre eksisterende kalkulator-API-er.

### 6.9 Opsjon 2: Assistent (K42, E43)

- **Samme felt som «Søk eller spør», ingen chatboble.**
  - Svarpanelet er KI-merket.
  - Før første melding vises «Ikke skriv personopplysninger». Svaret strømmes.
- **Dialog:**
  - Panelet støtter **oppfølgingsspørsmål med kontekst** (multi-turn).
  - Samtalen holdes **bare i nettleserens tilstand** og lagres aldri på server.
  - Den forsvinner når fanen lukkes, og «Ny samtale» nullstiller den.
  - Tilbudsfiguren viser én dialog med et oppfølgingsspørsmål, for eksempel «Jeg har fått faktura fra Fjellinjen» → «Hva om jeg har brikke?».
- **Grunnlag:**
  - Publiseringswebhook → `/api/index`.
  - Chunker per flytnode og utfall.
  - Embeddings i Neon EU pgvector + `tsvector` (RRF).
- **Verktøy:** `resolveActor`, `startFlow(flowId, prefill)` og `estimateToll`. Assistenten **kan ikke finne på kontakter**.
- **Personlige saker:** høflig avvisning og ruting videre.
- **Data:** maskering før LLM og logging. Ingen transkripter. Anonym 👍/👎 + siterte dokument-ID-er i 30 dager.
- **Kvalitet:** eval-sett med ~200 spørsmål per språk i CI, inkludert flertrinnsdialoger. BotID og WAF.
- **Modell:** Mistral EU (ZDR) eller Claude via Bedrock EU (D-14).

### 6.10 Tillit og personvern i UI

- Offisiell linje
- LastReviewed
- HandoffNotice
- PrivacyNote
- FraudCheck
- Ingen tredjepartsskript
- Selvhostede fonter
- Kart uten grunnkart
- Ingen popups
- `security.txt`
- «Ingen samtykkebanner – fordi vi ikke sporer deg»

### 6.11 Gevinstmåling (Bilag 2: «Slik måler vi gevinst»)

| Mål | Gevinst | Kilde | Mål ved slutten av akseptanseperioden |
|---|---|---|---|
| Løsningsgrad | B1 | Plausible-hendelser | ≥85 % nb (foreslått) |
| «Feil selskap?»-rate | B2 | `wrong_company_clicked` / overleveringer | Baseline etter u19 |
| Postnummerflyt: fullføring og mediantid | B1 | hendelser | – |
| Null-treff-rate per språk | B1 | søkehendelser | <5 % nb/en, <10 % es/de/pl |
| «Fikk du svar?» ja-andel | B1 | FeedbackPrompt | – |
| Feilrettede henvendelser per BPS | B2 | **Baseline fra BPS i u1** | Nedgang |
| Konvertering «Spar med avtale» → utstedervalg | B3 | hendelser | – |

### 6.12 Frontendregler for UU og i18n

- `lang` på `<html>`, på hvert språkvalg og på hver fallback-tekst.
- Plass til lange de/pl-strenger.
- Ingen tekst i bilder.
- Reflow ved 320 px og zoom 400 %.
- Mål ≥ 24×24.
- `prefers-reduced-motion`.
- ErrorSummary-mønster.
- Axe-tags `wcag2a, wcag2aa, wcag21a, wcag21aa`.

---

## 7. Figma

### 7.1 Filer og sider

**Eierskap:** Etter kontrakt ligger alle profil- og designsystemfiler i **kundens Figma-team/org**, med leverandøren som medlem (K05/K18). Konseptfilen er intern fram til kontrakt.

1. **«AutoPASS – Designsystem»** (kundens org fra u1): kopi av Designsystemet Core UI Kit (community 1322138390374166141), variabler fra `design-tokens/`, illustrasjonssett og typografi.
2. **«AutoPASS – Konsept (internt)»** (mellomfasen): kommer aldri med i tilbudet.

| Side | Innhold |
|---|---|
| 00 Forside og status | Beslutningslogg |
| 01 INSPO | Utsnitt per kategori med «liker:»-notater |
| 02 Prinsipper og merkearkitektur | P1–P9 |
| 03 Tema-konsept | Vegskilt/Landskap/Kvittering som Theme-modes. BPS-overleveringskort fra logofarger (kollisjonsregel). Kontrastmatrise |
| 04 IA og navigasjon | |
| 05 Nøkkelskjermer | 390/820/1440 |
| 06 Komponenter | |
| 07 Studio-skisser | Veiviser-bygger, Postnummer-verktøy, Oversettelsessenter, ToneInput |
| 08 Tilbudsfigurer (nøytralt DS-tema) | Bare hvis tiden tillater det i tilbudsuka. Ellers kommer tilbudsfigurene fra T-20 |
| 99 Lekeplass | |

3. **FigJam «AutoPASS – Flyter og verksted».**

### 7.2 Bruk av Figma MCP

- **Ny fil:** last `figma:figma-create-new-file`, deretter `create_new_file`, deretter `create_session`.
- **Skriving:** last **alltid** `figma:figma-use` før `use_figma`.
  - Variabler fra `design-tokens/*.json` via `figma:figma-generate-library`.
  - Skjermer via `figma:figma-generate-design`.
- **Flytdiagrammer:** `figma:figma-generate-diagram` → `generate_diagram`.
- **Inspo:** `upload_assets`.
- **Design til kode:** `figma:figma-design-to-code`.
- **Code Connect** krever Organization eller Enterprise (D-08).
- **Mode-grense:** Pro har 10 og Org 20 modes per collection (D-08).

---

## 8. INSPO

### 8.1 Metode

- **`inspo/sources.json`:** `{ slug, url, kategori, viewports, dark?, clip?, notes }`.
- **`tooling/scripts/inspo.ts`:** `puppeteer-core` med systemets Chrome.
  - Puppeteer velges fordi Playwright henger under Bun på Windows (poynt-notat). Playwright-tester kjøres derfor alltid med Node.
  - Viewports 390/820/1440.
  - Hook som lukker cookiebannere, `fullPage`, flaggene `--dark` og `--forced-colors`.
- **Lagring:** rå PNG i `_raw/` (gitignored), komprimert webp committet.
- **Notater:** `inspo/README.md` + `docs/design/DESIGN.md#inspirasjon` med URL, dato, **«liker: …»** og hvilket krav det informerer.
- Ad hoc brukes Playwright MCP. **Tredjepartsinnhold er bare til intern bruk.**

### 8.2 Mål (første runde, 390 + 1440)

| Kategori | Nettsteder |
|---|---|
| handlingsstier | gov.uk/learn-to-drive-a-car · design-system.service.gov.uk/patterns/step-by-step-navigation · gov.uk/pay-dartford-crossing-charge · aksel.nav.no (søknadsdialog) · skatteetaten.no (spørsmålsveiviser, importere bil) |
| situasjon/inngang | nav.no/familie · helsenorge.no |
| postnummer | gov.uk/find-local-council · nav.no/sok-nav-kontor |
| bom/BPS | autopass.no · fjellinjen.no · ferde.no · vegfinans.no · vegamot.no · bpsnord.no · eflow.ie |
| tema/design | designsystemet.no · theme.designsystemet.no · aksel.nav.no · vegvesen.no · Digdir-merkene |
| KI | insidegovuk.blog.gov.uk (GOV.UK Chat) |
| peer (bom) | Øresundsbron/BroBizz · Transportstyrelsen trängselskatt |

---

## 9. Agenter, skills og CLAUDE.md

### 9.1 Vurdering

**Klar til start.** Oppsettet holdes minimalt fordi modellbudsjettet er begrenset.

Brukeren må gjøre dette selv, interaktivt:
- `git init -b main`, og commit `.gitignore` **før** første commit. `.env.local` inneholder DB_STRING.
- **U-04 Sanity-tilgang** (§10.1). Den trengs ikke for tilbudsdemoen.

**Sikkerhetsfunn som må videreformidles:** `poynt/.mcp.json` og `handlo/.mcp.json` er sporet i git og inneholder en context7-API-nøkkel i klartekst. **Roter nøkkelen.** Bruk `${CONTEXT7_API_KEY}` framover. `handlo/.mcp.json` peker dessuten til en mappe som ikke finnes lenger.

### 9.2 Installasjon (trinnvis)

- **Tilbudsuka:** ingen nye plugins. AGENTS.md/CLAUDE.md + eksisterende Figma- og Playwright-MCP er nok. Sanity-plugin installeres først når U-04 er gjort:
  ```bash
  claude plugin install sanity@claude-plugins-official --scope project
  ```
- **Mellomfase og leveranse,** ved behov:
  ```bash
  claude mcp add next-devtools --scope project -- npx -y next-devtools-mcp@0.4.2
  npx skills add vercel-labs/agent-skills --skill react-best-practices -a claude-code
  npx skills add shadcn/ui --skill shadcn -a claude-code
  claude plugin install typescript-lsp@claude-plugins-official --scope project   # krever: npm i -g typescript@6 typescript-language-server
  ```
- **TypeScript-LSP:**
  - typescript-language-server trenger `tsserver`, så den globale installasjonen må være **`typescript@6`**.
  - TS 7 gir ingen `tsserver`. Bruk da TS 7 sin innebygde LSP eller VS Code-utvidelsen «TypeScript Native Preview».
- **Ikke:** context7, puppeteer MCP, Deque axe-plugin, mapbox/posthog, superpowers/feature-dev.

**`.claude/settings.json`** (foreslås og godkjennes av brukeren):
- `ask` for:
  - Sanity `publish_documents`, `deploy_studio`, `create_dataset`/`update_dataset` og `*cors*`
  - `bunx sanity deploy*` og `bunx sanity schemas deploy*`
  - Vercel-deploy
- `deny` for `Read(./.env*)`.
- `allow` for `bun run *`, `bunx @digdir/designsystemet*` og `bunx sanity typegen*`.
- Konvensjon: MCP-skriving bare mot leverandørprosjektets datasett `development`/`demo`. Produksjonspublisering gjøres bare av mennesker.

### 9.3 Egne skills og subagenter (trinnvis)

1. **Tilbudsuka:** ingen permanente skills eller subagenter. W-11 er én prompt med bare lesetilgang over `pass-bid/krav.md`.
2. **Før u1 (mellomfasen):**
   - Skill **`sanity-schema`** (husregler, i18n-valg, `nodeId`/`optionId`, sjekkliste for egne inputs, typegen + Presentation).
   - Skill **`cl-component`** (nivåvalg, DS-klasser, test + axe, DSA-post).
3. **Når første oppgave som trenger dem starter:** `a11y-reviewer`, `theme-tokens`, `capture-inspo` og `requirements.yaml` + tracer-prompt (T-02).

### 9.4 Disposisjon for AGENTS.md (CLAUDE.md = `@AGENTS.md` + Claude-notater)

1. **Prosjektet:** lenke til `docs/PLAN.md`, målgrupper og frister. **Repo-regelen (D-06b):** hvilken oppgave skriver til hvilket repo (`pass` / `pass-bid` / kunderepo fra u1).
2. **Ufravikelige regler med K-nr:**
   - WCAG 2.1 AA for nettsted og Studio (K21)
   - DS først (K06)
   - ingen personopplysninger om bilister og ingen sporing (K22, K38)
   - data i EU/EØS (K38)
   - 5 språk komplett ved lansering (K26)
   - IaC (K17)
   - kunden eier alt (K18)
   - kalkulatoren bruker aldri eksisterende bom-API-er (K40)
   - konseptet er internt til kontrakt (K07)
3. **Stack og kommandoer:** `bun run check|dev|tokens|cms:typegen|inspo`. **`e2e` kjøres med Node:** `"e2e": "node ./node_modules/@playwright/test/cli.js test"`.
4. **Struktur og pakkegrenser** (§3.4).
5. **Dokumentasjon først:**
   - `node_modules/next/dist/docs/`
   - `node_modules/@ui-sdk/react/docs/llms.txt`
   - `https://designsystemet.no/llms.txt`
   - Sanity MCP `search_docs`
6. **Regler:**
   - server først
   - komponenter ≤ ~400 linjer
   - `stegaClean` på verdier
   - `'use cache'` bare i helpers og komponenter
   - typegen etter skjemaendringer
   - flyter er innhold
7. **Verifiseringssløyfe:** `get_errors`/`compile_route` → skjermbilde 390/1440 → axe → `bun run check`.
8. **Sporbarhet:** K-nr i commit og PR.
9. **Budsjett:** Hold deg innenfor oppgaven. Ikke start oppgaver utenfor gjeldende fase.
10. **Ikke gjør:**
    - commit `.env*`
    - bruk DB_STRING (us-east-2)
    - importer `@ui-sdk/*` i apps
    - bruk AutoPASS- eller BPS-farger i tilbudsfigurer
    - publiser til produksjon via MCP
    - bruk `bunx playwright`

---

## 10. Gjennomføringsplan

### 10.1 (a) Tilbudsfasen: tirsdag 1.12 → innlevering søndag 6.12 (frist verifiseres i U-01)

**Bid demo-skive (standardplanen, maks 7 agentoppgaver):**

| # | Oppgave | Innhold (slank) |
|---|---|---|
| 1 | T-01s | Bare rotfiler + AGENTS.md/CLAUDE.md + ADR 0004 (D-02-svaret) |
| 2 | T-04s | Bare `standard`-tema. Ingen `autopass`-utkast og ingen 7-farge-matrise |
| 3 | T-06s | Bare de ~10 komponentene T-13 trenger + sjekk av lagrekkefølge |
| 4 | T-08 | `resolveActor` + gyldne tester |
| 5 | T-09 | Postnummerparser + `fixtures/demo-routing.json` |
| 6 | T-13 | Postnummerflyt (minimal `apps/web` med fixtures) + **én røyk-e2e** (T-15s) |
| 7 | T-20 | Tilbudsfigurer + statiske skisser av Veiviser-bygger og Oversettelsessenter merket «Skisse» |

| Dag | Bruker (U/D) | Agenter (T) | Skriving (W) |
|---|---|---|---|
| Tir 1.12 | **Første gate:** **U-01** (bekreft frist og TED i Mercell, «Vis interesse», last ned 13 dokumenter til `pass-bid\mercell\`) + **U-02/D-01** (referanser + MDM-plan: Windows 11 Pro + Intune). **D-02** besvares. U-03 git | **Fram til D-01 = ja: bare T-08 og T-09** (de lønner seg med eller uten tilbud). Etter ja: T-01s | W-00 disposisjon |
| Ons 2.12 | Les Konkurransegrunnlag. **Sjekkpunkt kl. 12:** D-03 (opsjoner, om demolenker og skjermbilder er tillatt, sidegrenser, CV-krav). **T-listen kuttes på nytt.** Windows 11 Pro-oppgradering og Intune-innrulling startes | T-04s, T-06s | W-02 (E7-metode), W-08 (E8), W-07-research (underleverandørtabell §3.7) |
| Tor 3.12 | Sjekk demoen lokalt | T-13 (inkl. røyk-e2e) | W-04 (E32) |
| Fre 4.12 | Prising (Bilag 5a, SSA-V 7a, §11.2) | T-20 | W-03 (E27 + prismodell), W-05 (E36) |
| Lør 5.12 | Referansedokumenter (E7/E13/E14), CV-er (hvis krevd) | (reserve) | W-01, W-06 (Bilag 3), W-07, W-09 (hvis aktuelt), W-10 |
| Søn 6.12 | Bekreft at MDM-innrullingen er fullført. Signering, opplasting **før kl. 18** | – | W-11 sluttkontroll |

- **U-04 (Sanity-tilgang) ligger ikke på den kritiske stien.** Den gjøres før T-10 og kan skje i mellomfasen:
  - OAuth i `/mcp`.
  - Lag viewer- og skrive-token i sanity.io/manage.
  - Gi `SANITY_PROJECT_ID` nytt navn → `NEXT_PUBLIC_SANITY_PROJECT_ID`, og legg til `NEXT_PUBLIC_SANITY_DATASET` og token-variabler i `.env.local`. Agenter leser ikke filen.
  - CORS for `http://localhost:3000` og Vercel-preview.
  - `sanity login`.
  - **Les prosjektets region og eierorganisasjon.**
- **Tilbudsteksten om Sanity** formuleres som «prosjekt opprettes i EU-region i kundens org ved oppstart». Skjermbilder viser aldri prosjekt-ID eller domene.
- **Kutt-rekkefølge ved tidsnød:**
  1. Behold T-08, T-09 og T-13.
  2. T-20 kan erstattes av manuelle skjermbilder.
  3. T-06s kan redusere komponentlisten.
  4. T-01s kan reduseres til det T-08/T-09 trenger.

### 10.2 Oppgaveliste (hver oppgave er agentstørrelse)

| ID | Fase | Oppgave | Filer | Avh. | Ferdig når | K |
|---|---|---|---|---|---|---|
| T-01s | Bud | Rotfiler: `package.json` (workspaces, catalog §3.2, `engines.node: "26.x"`), `bunfig.toml`, `turbo.json`, `biome.jsonc` (grenser §3.4), `tsconfig.json`, `vitest.config.ts` (`passWithNoTests: true`), `.gitignore`, `.gitattributes`, `.editorconfig`, `.env.example`, `AGENTS.md` (inkl. repo-regel og budsjett), `CLAUDE.md`, ADR 0004 | rot, docs/adr | U-03, D-02 | `bun install && bun run check` gir exit 0 med null pakker. Første commit uten `.env*` | K16, K18 |
| T-08 | Bud | `packages/core/routing`: typer + `resolveActor` + gyldne tester med merkede eksempeldata (flere kommuner, postboks, Svalbard, avtale ja/nei, utenlandsk, fritakstype ukjent) | packages/core | – (egen package.json hvis T-01s ikke er klar) | ≥25 gyldne tester grønne | K31, K32, K35 |
| T-09 | Bud | `packages/core/postcode` + `tooling/scripts/bring-postcodes.ts`: Bring-register (vilkår verifiseres), kategorier G/B/F/P/S, Svalbard, join med **dummy** BPS-kommuneliste, genererer `packages/core/fixtures/demo-routing.json` («Eksempeldata») | packages/core, tooling | T-08 | Lookup-tester: P/S → postboks, F → gyldig/ask, 9170–9179 → Svalbard | K31 |
| T-04s | Bud | `packages/tokens`: config med bare tema `standard`, `output` med eksplisitte `dir`, `exports` | packages/tokens | T-01s | `bun run tokens` genererer `dist/standard*.css` | K06 |
| T-06s | Bud | `packages/ui` med ~10 core-wrappere og composed-komponenter for T-13 (Button, Link, Field/Textfield, Radio, Fieldset, ErrorSummary, ValidationMessage, Alert, Card, Heading/Paragraph). Tailwind-entry `apps/web/src/styles/site.css` med lagrekkefølge og `@source` | packages/ui, apps/web/src/styles | T-04s | Tester grønne. **Lagrekkefølgen er verifisert:** en DS Button ved siden av preflight beholder bakgrunn, border og radius. Layoutklasser fra `packages/ui/src` genereres. Importstien er `@autopass/tokens/dist/…` | K06 |
| T-13 | Bud | Minimal `apps/web` (Next 16.4.6, `(site)/[locale]` med `lang`, DS-web-øy) + postnummerflyt vei A og B som GET-skjema, RoutingData fra fixtures. QuestionStep, EligibilityChecklist, PostcodeField, ActorCard, HandoffNotice, PrivacyNote, LastReviewed. **Røyk-e2e** (Node-runner) | apps/web, packages/ui | T-06s, T-08, T-09 | Fungerer uten JS (ARIA satt av serveren). 390/820/1440 riktig. Røyk-e2e grønn med Node på Windows | K31, K32 |
| T-20 | Bud | Skjermbildeskript for tilbudsfigurer (nøytralt tema, 390/820/1440, bildetekster) + figuren «fire innganger → samme Aktørkort» + statiske skisser av Veiviser-bygger og Oversettelsessenter merket «Skisse» | tooling | T-13 | PNG + bildetekster i `pass-bid/figurer/`. Ingen prosjekt-ID eller domene synlig | K32, K27, K36 |
| T-21 | Mellomfase | Inspo-skript + første kjøring (§8) | tooling, inspo | T-01s | webp + README | – |
| T-22 | Mellomfase | Figma-konseptfil (§7.1), inspo, Theme-modes | Figma | T-21 | lenke i PLAN §7 | K07 (internt) |
| T-04b | Mellomfase | Konsepttemaer i `designsystemet.concept.jsonc`, `?theme=`-bryter. `autopass`-utkast fra **logofarger**, 7-farge kontrastmatrise | packages/tokens | T-04s | matrise kjører | K06 |
| T-07 | Mellomfase | ui-sdk/DS-CSS-spike (½ dag): kompatibilitetsmatrise + polyfill-konflikter (popover, focusgroup, dialog `closedby`). Kan bare legge til B-unntak | packages/ui/docs | T-06s | matrise grønn/gul/rød | K06 |
| T-02 | Mellomfase | `docs/tender/requirements.yaml` (K01–K43, S01–S09, G1–G3, B1–B3) + tracer-prompt | docs/tender | T-01s | matrise produseres | alle |
| T-03 | Mellomfase | `packages/config` (env.ts med zod), ADR 0001–0003, 0013 | packages/config | T-01s | typecheck grønt | K16 |
| T-10 | Mellomfase | `packages/cms`: config-fabrikk, språkregister, skjema-MVP, norsk structure, `defineQuery`, typegen (leverandørprosjektet) | packages/cms | **U-04**, T-03 | Studio bygger, `sanity.types.ts` generert | K19, K20, K26 |
| T-11 | Mellomfase | Embedded Studio på `/studio` (**uten** route segment config), draft-mode, `defineLive`, `cacheComponents`, `presentationTool` per flytnode. RoutingData bytter fra fixtures til `getRoutingData()`. **Studio-e2e med axe i CI** | apps/web, packages/cms | T-13, T-10 | Presentation viser et flytsteg live. Studio-axe grønn | K20, K21 |
| T-12 | Mellomfase | `seed-demo.ts` → dataset `demo` i **leverandørprosjektet** | tooling | T-10 | idempotent | K09, K26 |
| T-15 | Mellomfase | Full Playwright + axe e2e: nb + pl, tastatur, `javaScriptEnabled:false` (ARIA), tvetydig/postboks/ukjent/F. Kjøres med Node | apps/web/e2e | T-13 | e2e grønt | K21, K23, K32 |
| T-18 | Mellomfase | Router J8 | apps/web | T-13 | e2e | K09 |
| T-14 | Leveranse | Regionkart + kommuneliste | packages/ui/extensions | T-13 | DSA-003, tastaturtest | K32 |
| T-16 | Leveranse | Veiviser-bygger v0 → u10 | packages/cms/tools | T-10, T-08 | skjermbilder, axe, 820 px | K09, K20, K21 |
| T-17 | Leveranse | Oversettelsessenter v0 → u10 | packages/cms, packages/translate | T-10 | nb→pl med ordliste og overstyring | K27 |
| T-19 | Leveranse (evt. bud hvis D-03 tillater demolenke) | Demo-deploy: Vercel, `fra1`. **Vercel Authentication + Shareable Link** til evaluator (gratis) eller budsjetter $20/mnd for passordbeskyttelse. **Protection Bypass for Automation** for webhooks og e2e | apps/web | T-13 | URL fungerer | K39 |

**Skriveoppgaver (W)**, i `c:\development\pass-bid\`:
- **W-00** Disposisjon etter svararket.
- **W-01** M-bekreftelser K01–K43, uten forbehold.
- **W-02** E7-metode (≤2 s.).
- **W-03** E27 + prismodell:
  - nb er kilden, og **en/es/de/pl er de fire målspråkene** i prisen (månedlig og engangs).
  - Konsistent opplevelse: 100 % ved lansering, og etter lansering 10-dagersregelen (§5.4).
  - UU per språk.
- **W-04** E32 med figurer (vei A/B) og forutsetningen i §6.6.
- **W-05** E36 + gevinstmåling.
- **W-06** Bilag 3, med relative og absolutte uker, komprimert variant, testplan og risikoliste med ADR 0007-fallback.
- **W-07** K37/K38/K39:
  - **endepunktregister:** utvikler-PC-er (Windows 11 Pro/Enterprise, Intune), CI-runnere (GitHub-hosted på ghe.com EU eller self-hosted i Azure Norway East), Vercel-byggeinfrastruktur og AI-agentøkter
  - håndhevede policyer: diskkryptering, patching, EDR, MFA
  - underleverandørtabell med bevis
  - TIA (lagring vs. transitt)
  - DPIA og W-07-listen med **redaktørdata som kjent, minimert kategori**
- **W-08** E8 merkearkitektur.
- **W-09** E41/E43 (hvis opsjonene tilbys), inkludert oppfølgingsdialog.
- **W-10** Forutsetninger (aldri avvik), inkludert postnummer-forutsetningen, logorettigheter og BPS-fargeforutsetningen.
- **W-11** Sluttkontroll: én prompt over `krav.md`, sjekk av hver prislinje mot §11.2, ingen konseptvisualer, sladdet versjon og CV-krav.

### 10.3 (b) Leveranse uke 1–19 2027 (grunnlag for Bilag 3)

**To tidsakser i Bilag 3:**
- **R** = uke etter kontraktsignering.
- **u** = kalenderuke 2027, under antakelsen om at signering skjer senest i u52 2026, slik at R1 = u1 (4.–10. jan.).

Lansering er «senest u19, etter kontraktsignering». Hvis signering skjer senere, gjelder den **komprimerte varianten**.

Kalendermerknader:
- Uke 19 = 10.–16. mai.
- Påske i u12–13.
- Kristi himmelfart torsdag 6.5 (u18).
- 17. mai og 2. pinsedag faller på mandag i u20.
- Fellesferie er normalt u28–30.

| R/u | Milepæl / arbeid | Kundens deltakelse |
|---|---|---|
| 1 | **M0 Oppstart:** kickoff, **K16-godkjenning** av ADR-pakken (bekrefter tilbudt stack), **rent kunderepo** på innrullerte enheter, kontoer i kundens navn (§3.11, inkludert Figma, Plausible, DeepL, Sentry, DNS), bootstrap + IaC-grunnmur, CI. Kunden leverer postnummerliste, prisdata (opsjon), logo- og brevhodetillatelser, **rettigheter og kildefiler til AutoPASS-logoen**, baseline og toppkontaktårsaker | PL, IT/sikkerhet, 1 per BPS |
| 1–4 | Innsikt: toppoppgaver (**verksted u2**), innholdsinventar, IA, omdirigeringskart | Kundesentre 2×3 t |
| 2–9 | **Profil:** verksted 1 (u3: retninger + **typografikandidater**), verksted 2 (u5: valg av retning og font), **illustrasjonsstil u5, illustrasjonssett u6–9**, **BPS-farge- og avsendergodkjenning u7**, **profilhåndbok v1 u9** | Merkevareansvarlig + 1 per BPS |
| 3–5 | Innholdsdesign: spørsmålstrær, regelinventar. **M1 u5: spørsmålstrær signert** | Fagpersoner per BPS |
| 2–16 | 2-ukers sprinter S1–S8 med demo | Produkteier 1 t/sprint |
| 4–8 | DPIA, ROS, TIA, DPA-er, underleverandørtabell | Personvernombud |
| 6–10 | Postnummervelger med ekte liste (import u6). **M2 u8: gyldne rutingstester signert** | 1 per BPS |
| 6, 11 | Brukertester | Rekruttering via BPS |
| 7 | **M3: Studio og innholdsmodell klar.** Kunden skriver u7–15. **Intern Studio-audit for UU og responsivitet** (axe, tastatur, NVDA, 820 px) | Redaktører |
| 8 | **Opplæring dag 1:** publiserere og administratorer. Struktur, Presentation, utfall og regler, publisering | 13 personer |
| 10 | **M4: Oversettelsespipeline, Veiviser-bygger og Oversettelsessenter klare** | – |
| 11 | **Opplæring dag 2:** Veiviser-bygger, Oversettelsessenter, postnummerverktøy, roller og planlagte utkast/releases. **Ekstern UU-audit av Studio og egne verktøy (K21)** | 13 personer |
| 12–13 | Påske, redusert kapasitet | – |
| 14–15 | **Ekstern UU-revisjon av nettstedet** (nb + ett målspråk) + **pentest** + sikkerhetsgjennomgang | – |
| 14–17 | Oversettelse → kundens språk-QA | Språkansvarlige |
| 16–17 | Utbedring + **målrettet UU-retest av nøkkelreiser på alle språk** (lang-attributter, lange strenger, reflow) + Studio-retest. **M5 u17: Innholdsfrys** | Redaksjon |
| 18 | **M6: Go/no-go** (før Kristi himmelfart). Se kriteriene under tabellen | Styringsgruppe |
| 19 | **M7: Lansering** (anbefalt tirsdag 11.5). **v1.0 fryses** | – |
| 19–27 | **Godkjenningsperiode 8 uker (K29): bare testing og feilretting på v1.0.** Første gevinstrapport (måling, ikke utvikling). Testplan: navngitte testere (1 per BPS + språktestere), **planlagte testuker u21 og u23**, sluttrapport u26, godkjenning u27 før fellesferien | Navngitte testere |

**M6 go/no-go-kriterier (alle må være oppfylt):**
1. **100 % av lanseringsinnholdet publisert og kvalitetssikret på alle 5 språk.** Beviset er Oversettelsessenterets dekningsrapport (K26).
2. Ingen åpne kritiske eller høye funn fra UU-revisjon og pentest. Middels funn står i tilgjengelighetserklæringen med plan.
3. Tilgjengelighetserklæringen er publisert på autopass.no på 5 språk, med uustatus-lenke.
4. Gyldne rutingstester er grønne.
5. Rollback-øvelse er gjennomført.
6. DNS og omdirigeringer er klare.
7. Overvåking og vakt er aktive (§3.14).

**Utenfor akseptanseperioden:** Søkeinnsikt, Tema-lab og P3-verktøy ligger i SSA-V-veikartet eller bestilles under K34.

**DS-versjon:** DS 1.x låses gjennom lansering. v2 tas inn i SSA-V, eller før u1 bare hvis v2 allerede er GA ved start.

**Komprimert variant (signering etter u52 2026, inntil R1 = u5):** Lanseringen holdes i u19 med forhåndsdefinerte kutt som **ikke berører noe M-krav**:
- Aktøroversikt, Svartest og Start-dashboard (P2) flyttes etter lansering.
- Regionkartet (DSA-003) flyttes. K31 dekkes av postnummer.
- Brukertest-runde 2 kuttes.
- Storybook-håndboka leveres som MDX-sider med samme innhold.
- Profilverkstedene slås sammen til ett lengre verksted.
- Innsiktsfasen komprimeres til 2 uker.

Postnummervelger, 5 språk, opplæring (2 dager), UU-revisjoner, IaC, sikkerhet og håndbok beholdes alltid. Mer enn 4 ukers forsinkelse eskaleres til styringsgruppen.

### 10.4 Kundens ressurser (tabell til Bilag 3)

| Rolle | Når | Omfang (anslag) |
|---|---|---|
| Prosjektleder (kunde) | Hele perioden | 20 % |
| Fagkontakt per BPS (5) | u2, u3–5, u7, u8, u11 | ~2–3 dager hver |
| Kundesenterrepresentanter | u2 + rekruttering | ~1 dag hver |
| Merkevare- og kommunikasjonsansvarlig | u3, u5, u7, u9 | 4 verksteder |
| Redaktører/skribenter | u7–17 | etter tekstmengde |
| Kursdeltakere (5 admin + 8 publiserere) | u8 (dag 1), u11 (dag 2) | 2 dager |
| Språk-QA (4 målspråk) | u14–17 | – |
| IT, sikkerhet og personvernombud | u1, u4–8, u14–16 | – |
| Navngitte testere | u21, u23 (testuker), u26–27 | ~2 dager hver |

### 10.5 Videreutviklingsmodell (K34, K36 → W-05)

1. **Inntak:** felles backlog med mal for behov, gevinst, K-referanse og hastegrad.
2. **Prioritering:** kvartalsvis gjennomgang av toppoppgavene med de 5 BPS-ene, drevet av måledata. Månedlig 30-minuttersrutine.
3. **Estimat:** timepris per rolle. **Fastpris på forespørsel** basert på estimat med T-skjorte og risikopåslag (K34).
4. **Gjennomføring:** PR → forhåndsvisnings-URL → godkjenning → manuell promotering → release notes.
5. **Mye krever ingen kode:** nye oppgaver og veivisere er innhold.
6. **Årshjul:**
   - K11-erklæring
   - halvårlig helsesjekk (§3.14)
   - DS v2 og ui-sdk-oppgraderinger
   - rollback-øvelse
   - restore-test
   - SSA-V-veikart: Søkeinnsikt, Dekningsmatrise, Tema-lab

### 10.6 Første leveransesprint (u1–2), i rekkefølge

1. **Obligatorisk:**
   - Bekreft K16-godkjenningen.
   - Opprett kundens kontoer og **et nytt, rent repo** i kundens GitHub-org (ghe.com EU) på MDM-innrullerte enheter.
   - Kopier inn `apps/`, `packages/`, `infra/`, `docs/adr` og `docs/api` fra prototypen og gjennomgå dem ved kopieringen. Ingen historikk følger med.
2. `infra/tofu` (GitHub, Vercel `fra1`, state i EU, secrets) + `sanity.blueprint.ts` (production og staging, CORS, webhooks, tokens) + `infra/BOOTSTRAP.md`.
3. CI-workflow (check → e2e med Node → bygg → `sanity deploy --external`, `tofu plan`-kommentar).
4. Overvåking: Sentry EU og uptime (D-21).
5. Importer ekte postnummerliste i staging → dekningsrapport.
6. T-07, hvis den ikke er gjort i mellomfasen.
7. Storybook-skall for håndboka.
8. Verkstedmateriell (u2, u3), inkludert typografikandidater.

### 10.7 Mellomfase 8.12.2026–3.1.2027 (internt, mens vi venter på tildeling) – D-19

**Formål:** brukerens ønsker om konseptarbeid, uten risiko for tilbudet. Arbeidet er internt og utføres i `c:\development\pass`.

**Innhold, i prioritert rekkefølge:**
1. T-21 inspo-capture.
2. T-22 Figma-konseptfil med Theme-modes Vegskilt/Landskap/Kvittering.
3. T-04b konsepttemaer bak `?theme=` + `autopass`-utkast fra logofarger.
4. T-07 ui-sdk-spike.
5. U-04 → T-10/T-11/T-12 Studio-skall og seed (leverandørprosjektet).
6. T-15, T-18 og T-02/T-03.
7. Skills `sanity-schema` og `cl-component`.

**Budsjett og styring:**
- Tak: maks 5 menneskelige arbeidsdager og et fast modellbudsjett som brukeren setter.
- Stopp ved tak.
- Go/no-go for videre arbeid etter tildelingsbeslutningen: avslag gir stopp og arkivering.

**Risiko:** arbeid uten kontrakt. Koden kopieres bare inn i kunderepoet etter K16-godkjenning (§10.6 steg 1).

---

## 11. Sjekkliste for tilbudsleveranser

Formkrav bekreftes mot Konkurransegrunnlag og svarark så snart de er lastet ned (U-01, sjekkpunkt onsdag kl. 12).

### 11.1 Dokumenter

| # | Dokument | Innhold | Grense / merknad | Ansvar |
|---|---|---|---|---|
| 1 | Tilbudsbrev | Signert, avansert e-signatur | Norsk | Bruker |
| 2 | Kvalifikasjonsdokumentasjon / egenerklæring | Etter Konkurransegrunnlag | ukjent | Bruker |
| 3 | `SSA-B Bilag 2 Vedlegg 1.xlsx` | Svar på K01–K43. Konkret stack navngitt (K16) | Bilag 2 blir kontrakt | W-01…W-09 |
| 4 | E7-referanse + metode | | **Metode maks 2 sider** | Bruker + W-02 |
| 5 | E8-tekst | Merkearkitektur | – | W-08 |
| 6 | E13-referanse | | **Maks 2 sider** | Bruker |
| 7 | E14-referanse | | **Maks 2 sider** | Bruker |
| 8 | E27-beskrivelse + pris | Modell, de 4 målspråkene, UU per språk, ordnivå, KI, prismodell | Månedspris + engangspris | W-03 |
| 9 | E32-beskrivelse | Vei A/B + skjermbilder 390/820/1440 | Nøytralt tema, merket | W-04, T-20 |
| 10 | E36-beskrivelse | Prosess + gevinstmåling | – | W-05 |
| 11 | Bilag 3 Fremdriftsplan | Relative og absolutte uker, komprimert variant, testplan, risikoliste | Lansering ≤ u19 | W-06 |
| 12 | K37/K38/K39-dokumentasjon | Endepunktregister, underleverandørtabell, TIA/DPIA, endringsprosess | M-krav | W-07 |
| 13 | `SSA-B Bilag 5a Prisskjema.xlsx` | Se §11.2 | Alt som beskrives skal være priset (K01) | Bruker |
| 14 | SSA-V Bilag 1–10 + 7a | Drift og support (§3.14), helsesjekk, SLA, lisenser, UU-erklæring, 5-års kostnadsoversikt | – | Bruker + W |
| 15 | Opsjoner E41/E43 + priser | Bare hvis vi tilbyr dem | | W-09 |
| 16 | Bilag 8 / 11 | Underleverandører (hvis noen) | – | Bruker |
| 17 | Referanseliste | Etter mal | – | Bruker |
| 18 | **Avviksskjema** | **Tomt** | Forbehold kan gi avvisning | Bruker |
| 19 | Demo-lenke (valgfri, bare hvis D-03 tillater det) | Vercel Authentication + Shareable Link (gratis), eller passordbeskyttelse ($20/mnd på Pro). Protection Bypass for Automation | Figurene i dokumentene bærer budskapet | T-19 |
| 20 | **Sladdet versjon** (forretningshemmeligheter) | For innsynsbegjæringer | Sjekk formkrav | Bruker + W-11 |
| 21 | **Nøkkelpersonell/CV** | Bilag 4 pkt. 5.2. Sjekk mot Konkurransegrunnlag | ukjent | Bruker + W-11 |

### 11.2 Prislinjer som må finnes (W-11 sjekker hver linje)

| # | Prislinje | Hvor |
|---|---|---|
| P-01 | Utvikling (fast pris for leveransen u1–19) | 5a |
| P-02 | Profil: verksteder, typografivalg, **illustrasjonssett**, profilhåndbok | 5a |
| P-03 | Oversettelse: engangspris (pipeline, verktøy) + månedspris for 4 målspråk | 5a |
| P-04 | Opplæring 2 dager (dag 1 u8 + dag 2 u11). **Valgfri oppfriskning som egen linje** | 5a |
| P-05 | **Ekstern UU-revisjon** (Studio u11 + nettsted u14–15 + retest) og **pentest** | 5a |
| P-06 | Hosting og lisenser i godkjenningsperioden (K29) | 5a |
| P-07 | **Timepris per rolle** + fastprismodell (K34) | 5a / 7a |
| P-08 | **Reise og utlegg:** fjernmøter som standard + N fysiske samlinger (forslag: oppstart u1, profilverksted u5 og opplæring dag 1 u8 i Oslo), eller oppgi «inkludert» | 5a |
| P-09 | **Lisensliste** med eier (kunden), valuta og månedskostnad: Sanity (USD), Vercel (USD), GitHub Enterprise (USD), Figma, Plausible (EUR), DeepL (EUR), Sentry, uptime, domene | 7a |
| P-10 | Drift, support og halvårlig helsesjekk (§3.14) | 7a |
| P-11 | **5-års kostnadsoversikt** (SSA-V anslått 5 år, maks 10, Bilag 1 linje 316) | 7a |
| P-12 | **Valutarisiko:** USD-lisenser mot Bilag 5 «Prisendring». Avklar om lisenser faktureres videre til kost eller prises i NOK med buffer | 5a/7a-tekst |
| P-13 | Enterprise-opsjon: roller per BPS, SSO, **Content Releases som tillegg** | 5a (opsjon) |
| P-14 | Opsjoner: kalkulator og assistent (utvikling + drift + LLM- og hostingkost) | 5a / 7a |
| P-15 | Ekstra Sanity-datasett **bare hvis** demo/dev må ligge i kundens prosjekt ($999 per datasett) | 5a (normalt 0) |

**Sluttkontroll (W-11):**
- Ingen AutoPASS-farger, BPS-farger, «Rett vei» eller stemningstemaer.
- Figurene er merket.
- Eksempeldata er merket.
- Alle løfter finnes i §11.2.
- Ingen personopplysninger i metadata.
- Ingen prosjekt-ID eller domene i skjermbilder.
- Sladdet versjon og CV-krav er avklart.

---

## 12. Risiko, åpne spørsmål og beslutninger

### 12.1 Beslutninger brukeren må ta (med anbefaling)

| ID | Beslutning | Anbefaling | Når |
|---|---|---|---|
| **D-01** | Gi tilbud? Har vi **ekte referanser** for E7, E13 og E14 (valg av referanseprosjekt avgjør E14), og **MDM på alle endepunkter** (K37)? | Gi tilbud bare hvis begge kan bekreftes. **Denne maskinen kjører Windows 11 Home, og Intune støtter ikke full MDM-innrulling på Home (verifiseres).** Oppgrader til Windows 11 Pro, rull inn i Intune (eller Kandji/Jamf) og registrer enheten **før tilbudet signeres**. Endepunktregisteret omfatter også CI-runnere, Vercel-bygg og AI-agentøkter (W-07) | **Tir 1.12, første gate** |
| **D-02** | CL-modell | **Modell A:** CL-et er vårt (shadcn-tankegang). DS React/CSS for alt DS dekker. ui-sdk bare som atferdsmotor i utvidelser, fordi K06 krever DS der DS dekker behovet. ui-sdk navngis i Bilag 2 som valgfri beta-avhengighet. T-07 kan bare legge til B-unntak | **Nå** (føres i ADR 0004 i T-01s) |
| **D-03** | Opsjoner, demolenke og skjermbilder | Bestem etter Konkurransegrunnlag. Ingen demo for opsjoner som ikke vektes | Ons 2.12 kl. 12 |
| **D-04** | Pakkescope | `@autopass/*` | T-01s |
| **D-05** | Bun eller pnpm 12 | **Bun 1.4.5.** Playwright kjøres med Node | T-01s |
| **D-06** | Tilbudsmateriale i eget repo? | **Ja:** `c:\development\pass-bid\` | Nå |
| **D-06b** | Hvilket repo blir kundens? | `pass` er internt prototype- og planrepo. **Nytt, rent kunderepo i u1** etter K16, der bare `apps/`, `packages/`, `infra/`, `docs/adr` og `docs/api` kopieres inn. Regelen står i AGENTS.md | Nå |
| **D-07** | Sanity Growth eller Enterprise | Growth i grunntilbudet. Enterprise som priset opsjon. Content Releases er tillegg også der | Prising |
| **D-08** | Figma-plan (kundens org) | Pro hvis alvorlighetsfargene holdes utenfor Color-collection. Org hvis Code Connect ønskes | u1 |
| **D-09** | Mørk modus ved lansering? | Nei | u2 |
| **D-10** | Tailwind v4? | Ja, bare layout. `@source` eksplisitt | T-06s |
| **D-11** | Oversettelsesmotor | DeepL API Pro EU. Agent Actions og AI Assist bare etter skriftlig EU-bekreftelse | T-17 |
| **D-12** | Håndbok: Storybook eller `/profil` | Storybook 11 MDX nå | u2 |
| **D-13** | Font | **Velges i profilverksted 1/2.** Inter er kandidat | u3–u5 |
| **D-14** | LLM (opsjon) | Mistral EU (ZDR) eller Claude via Bedrock EU | Ved bestilling |
| **D-15** | Studio-vertsnavn | `/studio` på samme domene | u1 |
| **D-16** | Hosting med US-morselskap (Vercel, Sanity) | Fortsett med Vercel `fra1` og Sanity EU, underleverandørtabell, TIA/DPIA og **priset fallback i ADR 0007** (Azure Norway East). Ingen personopplysninger om bilister lagres | Tilbud |
| **D-17** | Analyse | Plausible Cloud EU via proxy | Tilbud |
| **D-18** | Neon EU-prosjekt | Opprettes ikke før opsjonene bestilles | – |
| **D-19** | Skal vi bruke tid på konseptarbeid før tildeling (§10.7)? | Ja, med tak (5 dager + modellbudsjett) og stopp ved avslag. Risiko: arbeid uten kontrakt | Etter innlevering |
| **D-20** | Git-hosting med EU-dataresidens | **GitHub Enterprise Cloud med EU-dataresidens (ghe.com)**, priset. Alternativ: EU-hostet GitLab | Prising / u1 |
| **D-21** | Uptime-tjeneste | Checkly (DE) eller Better Stack (EU). Fallback: Playwright-cron i Actions | u1 |

### 12.2 Risikoer

| Risiko | Konsekvens | Tiltak |
|---|---|---|
| Tilbudet tolkes som nytt konsept eller ny profil (K07) | Ignoreres eller trekkes ned | Nøytralt DS-tema, intern konseptfil |
| Fristen er ikke verifisert, og Konkurransegrunnlag mangler | Feil prioritering, formfeil | U-01 som første gate. Sjekkpunkt onsdag kl. 12 |
| Ingen referanser eller MDM, Windows Home | Lav score eller avvisning | D-01: Pro + Intune før signering |
| Modellbudsjettet tar slutt | Ufullstendig tilbud | Demo-skive med maks 7 oppgaver, tekst prioriteres over kode |
| Kontraktsignering forsinkes | u19 trues | Relative uker + komprimert variant uten M-kutt |
| Kunden avviser stack i u1 (K16) | Omarbeid | Stacken navngitt i Bilag 2. ADR 0007-fallback (+2–3 uker, tas fra P2) |
| Postnummer → BPS-regelen er uklar | Kjerneløftet svikter | `ask`, dekningsrapport, gyldne tester u8, forutsetning i W-10 |
| Språk ikke komplett ved lansering (K26) | Brudd på M-krav | Hardt M6-kriterium, dekningsrapport, frys u17 |
| Over-veiviserifisering | Frustrasjon | «Vis alt på én side», maks 3–4 spørsmål, brukertester |
| Kundens kapasitet | u19 sklir | Verksteder før prosa, KI-utkast, frys u17 |
| BPS avviser farger, eller merkefargene kolliderer | Forsinkelse, uklar avsender | Farger avledes fra logo. Logo og navn er primær identifikator, aksent bare i stripe og border. Godkjenning u7 |
| BPS-dyplenker brekker | Blindvei | Nattlig lenkesjekk, «Ring oss» |
| Oversetter endrer `_key` | Grener brekker | Eksplisitt `nodeId`/`optionId` |
| UU i Studio (K21) | M-risiko | Audit u7 + u11 + retest, Studio-e2e i CI, utbedringsvei (§5.9) |
| ui-sdk beta | Omarbeid | Bare i utvidelser, eksakte versjoner, DS React som fallback. DS 1.x låst til etter lansering |
| Dataresidens (K38) | M-krav | Underleverandørtabell, ghe.com EU, `fra1` uten failover, verifisering av build-region, TIA (lagring vs. transitt) |
| `experimental.sri` støtter ikke inline RSC | Svakere CSP | Fallback `'unsafe-inline'` + streng CSP for øvrig + Trusted Types. Nonce-CSP er uaktuelt (bryter cacheComponents) |
| Lansering i u19 og akseptanseperiode mot fellesferie | Testere utilgjengelige | Navngitte testere, testuker u21/u23, godkjenning u27 |
| Omfanget av Veiviser-byggeren | Overskridelse | Grafen er bare til lesing, timeboks |
| Kalkulatorens nøyaktighet (opsjon) | Omdømme | Gyldne tester, «Estimat» |
| Hallusinering i assistenten (opsjon) | Feil ruting | Kontakter bare fra `resolveActor`, eval-sett |
| Lekket context7-nøkkel i andre repoer | Misbruk | Roter nå (§9.1) |

### 12.3 Åpne spørsmål

Spørsmålsfristen er passert. Ved tilbud formuleres spørsmålene som **forutsetninger**, aldri som avvik.

1. **Postnummerlisten:** nøkkel på postnummer eller kommune? Postnummer delt mellom kommuner? *Forutsetning: kommunenivå + unntak, og løsningen spør ved tvetydighet.*
2. **Gjelder postnummerlisten bare HC-fritak eller alle fritak?** *Forutsetning (§6.6): HC rutes etter bosted, øvrige fritak etter prosjekt. Vei A håndterer begge tilfeller.*
3. Stabile dyplenker per BPS × fritakstype × språk? Prefill tillatt?
4. Data om stasjon → eier (J5)?
5. Tillatelse til logoer, brevhoder og farger fra BPS, utstedere og Epass24. **BPS-fargene avledes fra logo (§4.4).**
6. **AutoPASS-logo og varemerke:** eies av Statens vegvesen (verifiseres). *Forutsetning: kunden sikrer rettigheter og kildefiler fra varemerkeeier før u1.*
7. Toppkontaktårsaker og baseline i u1.
8. Bokmål bare? *Forutsetning: bokmål.*
9. **K27 sier «utover de fire som følger av krav 26», mens K26 lister fem språk.** *Forutsetning (W-03): nb er kilden, og en/es/de/pl er de fire målspråkene.*
10. Omdirigeringer, bransjeinnhold (SVV), DNS og registrar?
11. Ordlyd om svindel, brikkeplikt og rabatt verifiseres av kunden.
12. Entra ID SSO (avgjør Enterprise)?
13. Svalbard-regelen?
14. Vercel build-region: kan den settes til EU på vår plan? (Verifiseres i W-07-research.)
15. Region og eierorganisasjon for leverandørens eksisterende Sanity-prosjekt (U-04).

**Revisjonsnotater (motstridende review-punkter, løst slik):**
- **Oppfriskning av opplæring:** fjernet fra grunnplanen og priset som valgfri linje (P-04). Ingen oppfriskning ligger inne i «to dager samlet».
- **core-static:** tieret er fjernet, og DS React brukes fra RSC. Custom-element-markup + `designsystemet-web` er beholdt som dokumentert bruksmerknad for en eventuell senere bundleoptimalisering, ikke som avvik.
- **UU-revisjoner:** intern Studio-audit u7 (M3), ekstern Studio-audit u11, nettsted og pentest u14–15, retest u16–17. Dette kombinerer begge forslagene.
- **Token-filer:** `.tailwind.css` og `<tema>.css` importeres begge, til T-06s har verifisert om tailwind-varianten allerede inneholder `--ds-*`-verdiene. Da droppes den ene.

---

*Slutt på PLAN v1.1. Neste revisjon gjøres ved sjekkpunktet onsdag 2.12 kl. 12 (D-03, re-kutt av T-listen) og etter tildeling (D-19, §10.7).*
