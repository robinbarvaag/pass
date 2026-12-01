# Konsept: «Rett vei»

> Nye autopass.no forklarer ikke bompengesystemet. Den spør **«Hva skal du gjøre?»** og sender deg til riktig selskap første gang, på tre steg eller færre.

Konseptet er arbeidsgrunnlaget for Figma-filen **«AutoPASS – Konsept»** og for tokens og komponentbiblioteket. Detaljene om krav og arkitektur står i [PLAN.md](../PLAN.md). Dette dokumentet beskriver *ideen*, *uttrykket* og *hvordan vi jobber det fram*.

---

## 1. Problemet vi løser

- Fem regionale bompengeselskaper (BPS), sju utstedere og Epass24. Brukeren vet ikke hvem som gjør hva og havner hos feil aktør. Det koster kundeservice tid (gevinst B2) og bilisten tålmodighet (B1).
- Dagens autopass.no er organisert etter tema og eier. Svarene ligger i FAQ-er og PDF-er.
- Bilister uten avtale betaler fullpris. Hver gang noen forstår at de kan spare med avtale, er det en gevinst (B3).

## 2. Ideen

**Én motor og mange dører.** Alle innganger ender i samme mekanikk, *Aktørkortet*:
- oppgavefliser og meny
- «Søk eller spør»
- «Hvem skal jeg kontakte?»
- postnummerfeltet
- (senere) assistent og kalkulator

Aktørkortet sier:
1. **hvem** som kan hjelpe deg (logo, navn, avsenderfarge)
2. **hvorfor** akkurat dem («Fordi du er folkeregistrert i Bergen»)
3. **hva du må ha klart** før du går videre
4. **neste steg**: én tydelig knapp videre, med beskjed om at du forlater autopass.no

Motoren er `resolveActor` (`packages/core/routing`). Den spør bare når svaret endrer utfallet.

### Fem sidetyper

| Sidetype | Rolle |
|---|---|
| Forside | «Hva skal du gjøre?» + oppgavefliser + målgruppedører |
| Veiviser | Ett spørsmål per skjerm, maks 3–4, «Vet ikke» med hint |
| Steg for steg | Lengre prosesser (utenlandsk bilist, kjøpt/solgt bil) |
| Utfall | Konklusjon → Dette må du gjøre → Dette har du rett til → Aktørkort |
| Referanse | Priser, rettigheter og plikter, om ordningen |

### Målgrupper (oppdragsgivers egen modell)

**Privatperson · Bedrift · Utenlandsk bilist · Fritak**, hver med *med avtale* og *uten avtale*. Avtalestatus er også rutenøkkelen:
- Med avtale går du til utsteder.
- Uten avtale går du til BPS.
- Utenlandsk uten brikke går til Epass24.

## 3. Prinsipper (P1–P9)

1. **Oppgaven først**, med brukerens ord.
2. **Ett spørsmål per skjerm.** Vanligste svar først.
3. **Fast utfallsmal:** konklusjon, plikter, rettigheter, aktør.
4. **Alle utfall har en URL**, som kan deles, indekseres og skrives ut.
5. **Fungerer uten JavaScript.**
6. **Aldri blindvei:** «Usikker? Se alle alternativer» og «Feil selskap?».
7. **«Vis alt på én side»** for dem som vil lese.
8. **Avsender betyr ansvar.** Fargen skifter bare når ansvaret går over til et selskap.
9. **Spør om fakta, ikke identitet.** For eksempel «Er kjøretøyet over 3,5 tonn? (står i vognkortet, felt F.2)».

## 4. Merkearkitektur

- **AutoPASS-logoen er hovedmerket.** Logo-navy `#253672` er kjernen i alle retninger.
- Endorsement: «Drevet av de regionale bompengeselskapene». Footer har fem BPS-logoer med lik vekt.
- **Rolig kjerne, overlevering med avsender:** alt felles innhold er nøytralt og navy. BPS-farge brukes bare som stripe eller kant på Aktørkort, postnummerresultat, kontaktblokker og kartregioner. Den vises alltid sammen med logo og navn, aldri farge alene (WCAG 1.4.1).
- Flere BPS-farger ligner hverandre (navy, teal, grønn). Logo og navn er derfor primær identifikator, og fargen er bare en markør.

## 5. Profilkonsept: «Signal» (valgt 2026-12-01)

> En brikke sender et signal, og bomstasjonen vet med en gang hvem du er. Nye autopass.no gjør det samme for folk: noen få spørsmål, og du er hos riktig selskap.

Profilen bygges ut fra **dagens AutoPASS-logo** (K03, `docs/concept/brand/autopass-logo.svg`). Logoen består av tre ting, og hver av dem får en jobb:

| Element i logoen | Blir til | Brukes i |
|---|---|---|
| **Kortet**: stående, avrundet navy brikke | **Ditt kort**: Aktørkortet som svar | Aktørkort, oppgavekort, kontaktkort. Kan skrives ut og deles (egen URL) |
| **Signalet**: prikk og tre buer | **Stegindikator**: prikken er deg, buene er stegene, og «full signal» betyr riktig selskap funnet | Steg, søk/laster, «Treff», supergrafikk |
| **Ordbildet**: fet «auto» og tynn «PASS» | **Typografiregel**: fete overskrifter i brukerens ord og tynne, sperrede versaler for etiketter og tall | Hele nettstedet. Fonten Figtree avklares i profilverksted |

**Merkearkitektur, «AutoPASS i hjørnet» (K02, E8):**
- AutoPASS sine egne logoregler sier at BPS-ene skal bruke både AutoPASS-logoen og sin egen, med AutoPASS øverst i høyre hjørne. Det blir et designprinsipp.
- **BPS-kort:** BPS-logo og -farge i toppfeltet, og et lite AutoPASS-merke i høyre hjørne.
- **Utstederkort:** nøytrale kort med «Godkjent AutoPASS-utsteder».
- **Felles innhold:** navy autopass.no-kort.

**Farger:**
- Logo-navy `#253672` er kjernen (11,4:1 på hvitt), med nøytraler og DS success for «Treff».
- Signalcyan `#59C3E8` brukes bare som pynt på navy.
- BPS-farger brukes bare på kort.

**Illustrasjoner:** bygget av signalbuen og veilinjen. Flate, navy og uten tekst.

**Lerret:** https://claude.ai/artifact/LyvGTnCZq5HW77GcVheFFp (siden «Konsept: Signal»)

| Del | Innhold |
|---|---|
| Konsepttavle og profil | Logoanalyse, signalsystemet, farger, typografi, komponenter og illustrasjoner |
| S1 Hjem | Mobil og desktop |
| S2 Finn ditt bompengeselskap | Interaktiv |
| S3 Ditt kort | Ferde, med AutoPASS i hjørnet |
| S4 Jeg har fått en faktura | Interaktiv, med fakta fra autopass.no |

**Innhold:** `content/autopass-no/` har 10 sider fra autopass.no, hentet 2026-12-01, klare til seed i Sanity. Se README der for mapping og mangler.

**Egenart: seks grep, alle fra logoen** (lerretets tavle «Egenart», og «S1 Hjem desktop v2»):
1. **Signalvifta:** bilder maskeres som en kvartsirkel (logoens ytterste bue) med prikken i hjørnet. Det er svaret vårt på Ferdes pille. Klassen er `.pass-signal-mask`.
2. **Prikken:** et eget ikonsett med 2 px navy strek og signalprikken øverst til høyre. Prikken lyser cyan når ikonet er aktivt.
3. **Offset-strek:** frontale illustrasjoner med navy strek og fargeflaten forskjøvet litt, som et trykk. Fire farger: navy, signal-is, kveldssol og sand. Signalet er alltid med i bildet. Det er svaret vårt på Fjellinjens illustrasjoner.
4. **Rett vei-linjen:** en stiplet veilinje går gjennom forsiden og flytene, og ender i prikken (Ditt kort).
5. **Signal i bevegelse:** buene ruller ut når du peker på et kort eller gir det fokus. De pulserer under lasting og fylles ved «Treff». Ved redusert bevegelse vises bare tilstanden.
6. **Flater:** navy, signal-is (`#dff2fa`), sand (`#f6f1e7`) og kveldssol (`#f2b84b`, bare som pynt). Navy tekst på alle lyse flater.

**Gjort i kode (2026-12-01):**
- Temaet `signal` erstatter de tre utforskningstemaene i `packages/tokens`.
- `SignalSteps` erstatter `StepIndicator`.
- `ActorCard` har fått et toppfelt med logo og AutoPASS-merke (`endorsement`) og en linje for «sist kontrollert».
- `.pass-signal-mask` er lagt til.

**Neste i kode:**
1. Tema `signal` i `packages/tokens`: accent/brand `#253672`, radius 12, Figtree.
2. `ActorCard` får toppfelt med logo og AutoPASS-hjørnemerke.
3. `SignalSteps` som et komponert mønster som erstatter `StepIndicator`.

## 5b. Tidlig utforsking (erstattet av «Signal»): tre visuelle retninger

Alle tre er **Designsystemet-temaer** med de samme fargenavnene (`accent`, `brand`, `neutral` og alvorlighetsgradene). Komponentene er like, og bare tokenverdiene skifter. I Figma er de *modes* i samme variabelsamling, og i koden ligger de bak `?theme=` / `data-theme`. Vi velger én retning, eller en blanding, etter et konseptverksted.

### A. Vegskilt: «Tydelig som et skilt»
- **Følelse:** offisiell, funksjonell og lesbar i fart. Inspirert av norske vegskilt og vegoppmerking.
- **Farger:**
  - `accent` skiltblå `#0B5394`
  - `brand` AutoPASS-navy `#253672`
  - signalgul `#FFCC00` **bare** til markering og ikoner, aldri tekst på hvitt
  - `neutral` kald grå
- **Form:** lite avrunding (4 px). Tydelige rammer og piler. Steg-indikator som vegnummer-skilt.
- **Typografi:** Barlow (OFL, inspirert av skilttypografi) til overskrifter og Inter til brødtekst.
- **Illustrasjon:** enkle piktogrammer i skiltstil.

### B. Landskap: «Rolig vei gjennom landet»
- **Følelse:** vennlig, rolig og trygg. Norsk natur, fjord og vei.
- **Farger:**
  - `accent` fjordgrønn `#1F6F6B`
  - `brand` AutoPASS-navy
  - `neutral` varm sand- og steingrå
  - støttefarge lys himmel
- **Form:** myk avrunding (12 px). Romslig. Store flater med dempet tone.
- **Typografi:** Source Sans 3 (OFL) til alt.
- **Illustrasjon:** flate landskap med vei som linje gjennom.

### C. Kvittering: «Presist som en kvittering»
- **Følelse:** saklig, nøyaktig og etterprøvbar. Henspiller på fakturaen brukeren ofte har i hånda.
- **Farger:**
  - `accent` blekk-navy `#1B2A5E`, nær AutoPASS-navy
  - `brand` AutoPASS-navy
  - støttefarge stempelgrønn `#2E7D4F` for «riktig aktør funnet»
  - `neutral` papirhvit og kald grå
- **Form:** ingen eller minimal avrunding (2 px). Prikkede skillelinjer. Tall i tabell-sifre.
- **Typografi:** IBM Plex Sans + Plex Mono til tall, beløp og postnumre.
- **Illustrasjon:** ingen. Diagrammer og ikoner bærer uttrykket.

**Evalueringskriterier for valg av retning:**
1. tillit og «offisielt» (K22)
2. lesbarhet på mobil
3. kontrast i alle tilstander
4. skille mellom kjerne og BPS-overlevering
5. særpreg uten å bryte med Designsystemet (K06)

## 6. Nøkkelskjermer (det konseptet skal bevise)

| # | Skjerm | Viser |
|---|---|---|
| S1 | Forside «Hva skal du gjøre?» | Oppgavefliser, søk, målgruppedører, offisiell linje |
| S2 | Postnummer → Aktørkort | Kjernemekanikken (J2/E32): skriv postnummer og få riktig selskap |
| S3 | Tvetydig postnummer | «Hvilken kommune bor du i?» (spør heller enn å gjette) |
| S4 | «Jeg har fått en faktura» | Velg avsender ut fra brevhodet → utsteder eller BPS + «Spar med avtale» |
| S5 | Utfallsside | Konklusjon → plikter → rettigheter → Aktørkort |
| S6 | Utenlandsk bilist, steg for steg | Flerspråklig (pl), Epass24 eller avtale |
| S7 | Meny og navigasjon | Desktop-megameny + mobilpanel |
| S8 | Studio: Veiviser-bygger | Redaktøren ser flyten som et tre, med live forhåndsvisning |

Hver skjerm lages i 390 (mobil) og 1440 (desktop). S1 og S2 lages i alle tre retninger.

## 7a. Claude Design-lerret (primær arbeidsflate inntil videre)

**Lerret:** https://claude.ai/artifact/LyvGTnCZq5HW77GcVheFFp (privat)

**Innhold:**
- Konsepttavle med samme innhold som Figma-siden 00.
- S1 Forside, S2 Postnummer og S3 Aktørkort i 390 px for hver av retningene Vegskilt, Landskap og Kvittering.
- Skjermene er klikkbare: S1 «Finn ditt bompengeselskap» → S2 (postnummeret slås opp live mot eksempeldata) → S3.
- Fargeverdiene er de genererte tokenene fra `packages/tokens` (lys modus).
- Hver grunnskjerm har en Tweak «retning». Landskap- og Kvittering-variantene gjenbruker de samme skjermene.

## 7. Figma-fil: «AutoPASS – Konsept «Rett vei»»

**Fil:** https://www.figma.com/design/8XGbDD1lUdx02ctBt06rhJ (personlig team, Starter-plan)

**Status 2026-12-01:**

| Del | Status |
|---|---|
| Variabler | Ferdig. Samlingene `Vegskilt`, `Landskap` og `Kvittering` har 216 variabler hver: 13 farger × 16 roller, focus, radius og font. `Størrelse` har 20 variabler. Alt er generert fra `packages/tokens/dist/*.css` (lys modus), og code syntax er `var(--ds-…)`. |
| Side «00 Konsept» | Konsepttavle med pitch, problem og idé, «én motor – mange dører», P1–P9, målgruppetabell og tre retningskort. Hvert retningskort er bundet til sin egen samling. |
| «01 Designsystem» og «02 Skjermer» | Tomme. |

**Begrensninger i Starter-planen:**
- **3 sider.** Strukturen under er derfor slått sammen:
  - 00 Konsept: forside, inspo, konsept og flyter
  - 01 Designsystem: retninger, foundations og komponenter
  - 02 Skjermer
- **1 mode per variabelsamling.** Hver retning er derfor en egen samling med identiske variabelnavn. Bytte av retning gjøres ved å binde om etter navn.
- **Tak på MCP-kall.** Taket er nådd, og S1–S3 ble ikke bygget. Neste steg er 3 × 3 skjermer: S1 Forside, S2 Postnummer og S3 Aktørkort i 390 px for hver retning. Fortsett når taket nullstilles, eller etter oppgradering til Professional. Alternativet er å bygge skjermene i Next.js først (C-11) og fange dem inn i Figma senere.

Opprinnelig planlagt sidestruktur (ved Professional):

| Side | Innhold |
|---|---|
| 00 Forside | Status, beslutningslogg og lenker |
| 01 Inspo | Skjermbilder per kategori med «liker:»-notater |
| 02 Konsept | Pitch, problem, «én motor – mange dører», prinsipper, målgrupper |
| 03 Retninger | Moodboard per retning (A/B/C), farger, typografi, form |
| 04 Foundations | Variabler fra `packages/tokens` (modes = retninger), typografi, avstand, radius |
| 05 Komponenter | Kjernekomponenter (DS) + mønstre: Aktørkort, Oppgaveflis, Spørsmålssteg … |
| 06 Flyter | Brukerreiser J1–J8 som diagram |
| 07 Skjermer | S1–S8 i 390/1440 |
| 99 Lekeplass | |

**Kode er sannhetskilden for tokens.** Variablene i Figma genereres fra `packages/tokens/design-tokens/*.json`. Endringer gjøres i konfigurasjonen og synkes til Figma, ikke motsatt.

## 8. Arbeidsplan for konseptet

| ID | Steg | Resultat | Avh. |
|---|---|---|---|
| C-01 | Inspo-runde: skjermbilder av ~20 nettsteder (390 + 1440) | `inspo/` + notater | – |
| C-02 | Tokens: DS-konfig med tre temaer (A/B/C) + kontrasttest | `packages/tokens` | – |
| C-03 | Figma-fil med sidestruktur, konseptside og inspo-tavle | Figma-lenke i §7 | C-01 |
| C-04 | Figma-variabler fra tokens (3 modes) | 04 Foundations | C-02, C-03 |
| C-05 | Moodboards og retningsark A/B/C | 03 Retninger | C-03, C-04 |
| C-06 | Komponentbiblioteket `@autopass/ui` (core + mønstre: Aktørkort, Oppgaveflis, Spørsmålssteg, PostnummerFelt) | kode + 05 Komponenter | C-02 |
| C-07 | Flytdiagram J1–J8 | 06 Flyter | – |
| C-08 | Nøkkelskjermer S1–S3 i tre retninger | 07 Skjermer | C-04, C-06 |
| C-09 | **Retningsvalg:** vurder A/B/C mot kriteriene i §5 | Beslutning i 00 Forside + PLAN | C-08 |
| C-10 | S4–S8 i valgt retning | 07 Skjermer | C-09 |
| C-11 | Implementer S1–S3 i Next.js (T-13) med valgt tema | kjørbar demo | C-06, C-09 |

C-01, C-02 og C-07 kan gå parallelt.
