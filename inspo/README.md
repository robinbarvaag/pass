# Inspo: konseptoppgave C-01

Skjermbilder av referansenettsteder for konseptet «Rett vei» ([KONSEPT.md](../docs/concept/KONSEPT.md), [PLAN §8](../docs/PLAN.md)). **Tredjepartsinnhold er bare til intern bruk.**

- **Kilder:** [`sources.json`](sources.json) (`slug`, `url`, `category`, `viewports`, `notes`)
- **Skript:** `bun run inspo` (rot) → [`tooling/scripts/inspo.ts`](../tooling/scripts/inspo.ts)
  - `-- --only=autopass,ferde` tar bare utvalgte kilder
  - `-- --dark` / `-- --forced-colors` gir suffiks `-dark` / `-forced`
- **Filer:** `inspo/<category>/<slug>-<390|1440>.webp` (committes), rå PNG i `inspo/_raw/` (gitignored)
- **Metode:**
  - `puppeteer-core` med systemets Chrome (`CHROME_PATH` kan overstyre)
  - Kjører fint under Bun 1.4.3 på Windows. Playwright henger under Bun, derfor Puppeteer. Skriptet bruker ingen Bun-API-er og kan også kjøres med `node inspo.ts`.
  - Én nettleser per arbeider (3 parallelt). Faner i bakgrunnen hang på screenshot i første forsøk.
  - `networkidle2` + 1 s, cookiebanner lukkes (også i iframes og shadow DOM, bare når knappen står i en cookie-/samtykkekontekst), deretter scroll for lazy-loading, så fullPage kappet på 4000 px
  - Mobil har DPR 2 og nedskaleres til maks 1440 px bredde. Alt er webp q70.
  - `prefers-color-scheme: light` settes eksplisitt, ellers arves mørk modus fra OS-et.

**Retninger:** A Vegskilt · B Landskap · C Kvittering. **Skjermer:** S1 forside · S2 postnummer → Aktørkort · S3 tvetydig postnummer · S4 «Jeg har fått en faktura» · S5 utfallsside · S6 utenlandsk bilist steg for steg · S7 meny · S8 Studio.

Alle skjermbilder er tatt **2026-12-01**.

---

## handlingsstier

### govuk-learn-to-drive
<https://www.gov.uk/learn-to-drive-a-car> · 2026-12-01 · handlingsstier
- **liker:** nummererte steg i sirkler på en vertikal linje, med «and»/«or» mellom stegene der rekkefølgen er valgfri. Hvert steg kan foldes ut, og «Show all steps» åpner alle. → **S6**, retning A (stegnummer som vegnummer-skilt)
- **liker:** tittelmønsteret «Learn to drive a car: step by step» + én setning («Check what you need to do…»). Ingen innledning ut over det. → S6
- **liker:** mobilversjonen er bare stegliste. Ingen hero, ingen bilder. → P2

### govuk-ds-step-by-step
<https://design-system.service.gov.uk/patterns/step-by-step-navigation/> · 2026-12-01 · handlingsstier
- **liker:** regelen «når ikke bruke»: ikke når de fleste stegene ligger utenfor nettstedet, og ikke inne i en transaksjon. Det passer autopass.no, der neste steg nesten alltid er hos et selskap. → avgrensning Steg for steg vs. Veiviser
- **liker:** sidekolonne-varianten «Part of: … step by step» på innholdssider. Den gir kontekst uten å tvinge brukeren inn i flyten. → S6, P6 (aldri blindvei)

### govuk-dartford-crossing
<https://www.gov.uk/pay-dartford-crossing-charge> · 2026-12-01 · handlingsstier
- **liker:** startsiden for bompenger:
  - én frist i klartekst («by midnight the day after you cross»)
  - ⚠ «you might get a fine»
  - «You need your: registration number…» og én grønn «Start now»
  → **S5**-mal, Aktørkortets «hva du må ha klart»
- **liker:** «There are 3 ways you can pay» (One-off / Pay as you go / Pre-pay), med rabatt nevnt nøkternt («discount of up to 20%»). → **S4** «Spar med avtale» uten salgsspråk
- **liker:** innholdsliste med tankestreker øverst og «View a printable version of the whole guide». → P7 «Vis alt på én side»

### aksel-soknadsdialog-intro
<https://aksel.nav.no/monster-maler/soknadsdialog/introside-for-soknadsdialoger> · 2026-12-01 · handlingsstier
- **liker:** «Før du søker»-seksjonen:
  - oppgaver du må ha gjort
  - dokumentasjon du kan bli bedt om
  - antall steg og tidsbruk
  - frister
  → Aktørkortets «hva du må ha klart» og veiviserens intro
- **liker:** GuidePanel (avatar + snakkeboble) som kort, vennlig veiledning øverst. Det passer retning B, men bør være valgfritt. → S6, B
- **liker:** «begrens innholdet til det som gjelder selve søknaden, lenk til produktsiden for resten». → P1, redaksjonell regel for Studio (S8)

### aksel-soknadsdialog-oppsummering
<https://aksel.nav.no/monster-maler/soknadsdialog/oppsummeringsside-for-soknadsdialoger> · 2026-12-01 · handlingsstier
- **liker:** FormProgress «Steg 3 av 3» med «Vis alle steg» og «← Forrige steg» som lenke øverst. → **S3/S4** veiviser-header
- **liker:** FormSummary gruppert per steg med endre-lenker. → «Dine svar»-blokk på **S5** (svarene som ga utfallet, med «Endre»)

### skatteetaten-importere-bil
<https://www.skatteetaten.no/person/avgifter/bil/importere/> · 2026-12-01 · handlingsstier
- **liker:** temaside med få, store lenkekort: tittel, én linje og →-pil (Regn ut hva det koster / Slik importerer du / Engangsavgift). Kortene skilles med tykk linje, ikke boks. → S1-fliser, retning C (linjer heller enn kort)
- **liker:** fargekodet bunnflate (vinrød) gir tydelig avsender. → kontrast til vår «rolig kjerne»
- **merk:** mobilbildet har en spørreundersøkelse nederst (ikke et cookiebanner, derfor ikke lukket).

## situasjon

### nav-familie
<https://www.nav.no/familie> · 2026-12-01 · situasjon
- **liker:** «Hva er situasjonen din?» med kort skrevet i brukerens ord («Venter eller har nylig fått barn», «Bor ikke sammen med barnet mitt»). Hvert kort har ikon, én forklarende linje og etiketten «DETTE KAN DU HA RETT TIL». → **S1** oppgavefliser, målgruppedører, P1
- **liker:** kontaktblokken med live åpningsstatus («● Stengt nå, åpner i morgen kl. 9»). → kontaktdelen i Aktørkortet
- **liker:** samtykkebanneret med likeverdige «Ja»/«Nei» og forklaring av hva som lagres. → vårt eventuelle banner (vi sporer ikke, så helst ingen)

### helsenorge
<https://www.helsenorge.no/> · 2026-12-01 · situasjon
- **liker:** «Hva ser du etter?» som H1, med tre store tjenesteknapper (ikon + ord) og «Se flere tjenester» som progressiv avsløring. → **S1** (få fliser først, resten bak «Se flere»)
- **liker:** «Kvalitetssikret helseinformasjon»: offisiell linje uten å rope. → S1 «offisiell linje», K22
- **liker:** strektegnede ikoner med én aksentfarge (teal). → piktogramstil for B

## postnummer

### govuk-find-local-council
<https://www.gov.uk/find-local-council> · 2026-12-01 · postnummer
- **liker:** hele siden er ett felt:
  - «Enter a postcode / For example SW1A 2AA»
  - grått panel og én knapp «Find»
  - hjelpelenke «Find a postcode on Royal Mail's postcode finder»
  → **S2**, nesten 1:1 (eksempel-postnummer i hint, lenke til Posten)
- **liker:** ingen forklaring av forvaltningsnivåer før svaret. → P1, «én motor»

### nav-finn-nav-kontor
<https://www.nav.no/finn-nav-kontor> · 2026-12-01 · postnummer
- **liker:**
  - feltetiketten «Skriv inn adresse, postnummer eller sted/by»
  - hinten «Søket gir best resultater hvis du skriver hele adressen»
  - innlogget snarvei som sekundærvalg
  → **S2/S3** (godta postnummer og stedsnavn, spør heller ved tvetydighet)
- **liker:** illustrasjon (liste + lupe) ved H1 setter tonen uten å ta plass. → B

## bom

### autopass
<https://www.autopass.no/> · 2026-12-01 · bom (dagens løsning)
- **liker:** svindelvarselet øverst («AutoPASS sender ikke ut SMS…»). Det må videreføres, men som en roligere varselstripe. → S1
- **liker:** landskapsillustrasjonen med blått vegskilt «autopass.no», Kr-skilt og kamera. Den er et godt utgangspunkt for **A** (skiltpiktogrammer) og **B** (vei gjennom landskap) samtidig.
- **lærer av:**
  - tre bokser (Betaling / Bestill brikke / Finn bomstasjon) som ser ut som knapper men er overskrifter
  - «Foreign vehicles» som lenke midt i norsk tekst
  - «Statens vegvesen har ansvaret» bare i footer
  → begrunner S1 og S6

### fjellinjen
<https://www.fjellinjen.no/> · 2026-12-01 · bom
- **liker:** rad med seks ikonfliser rett under hero (Min side, Takster og bomstasjoner, AutoPASS-bombrikke, Bomkalkulator, Faktura, Fritak). Dette er BPS-ens egne «oppgaver», og vi lenker hit fra Aktørkortet. → S1, kartlegging av mål-URL-er
- **liker:** «Smart søk – Beskriv hva du lurer på…» med personvernlinje under («Ikke oppgi personopplysninger i søkefeltet»). → «Søk eller spør» (S1), personvernregelen
- **merk:** sterkt isometrisk illustrasjonsuttrykk og grønne flater. Dette er Fjellinjens avsenderidentitet og ikke noe vi skal låne. Bekrefter P8.

### ferde
<https://www.ferde.no/> · 2026-12-01 · bom
- **liker:** fire tydelige oppgavekort (Bomanlegg og priser / Fritak / Faktura / Autopass) med teal strek-ikoner. → S1-fliser
- **liker:** «Kunngjøringer» som egne kort med dato, skilt fra «Nyheter». → BPS-meldinger i Aktørkortet (takstendringer per prosjekt)
- **merk:** tallene viste «0» i første runde fordi telleranimasjon krever scrolling. Skriptet scroller nå saktere.

### vegfinans
<https://www.vegfinans.no/> · 2026-12-01 · bom
- **liker:**
  - tre fargede oppgavekort (Faktura / Bomprosjekter og priser / Fritak)
  - «Har du fått faktura fra oss? Her finner du svar…» starter med brukerens situasjon
  → **S4**-tone
- **liker:** FAQ som mørke akkordeoner med ikon per spørsmål, blant annet «Hvorfor har jeg mottatt faktura fra Fair Collection?». → S4 må dekke inkasso og tredjeparts avsender
- **liker:** store tall (212 886 116 passeringer, 38,08 % elbil) i rolig grå flate. → C (tabell-sifre, presisjon)

### vegamot
<https://www.vegamot.no/> · 2026-12-01 · bom
- **liker:**
  - kunngjøringsbanner med dato og ⚠ i full bredde
  - kortrad der to av kortene er rene spørsmål: «Faktura fra Vegamot?» og «Utsatt for svindel?»
  → S4-inngang som spørsmål
- **liker:** bildet av bomstasjon med blått skilt («Kr 43 / 3,5t Kr 85»). Ekte vegskilt-typografi med takst per klasse. → **A**, og priskort på referansesider
- **liker:** stasjonskart med prosjektvelger og søk, og «AI-søk»-knappen i headeren. → KI-inngang (senere)

### bpsnord
<https://www.bpsnord.no/> · 2026-12-01 · bom
- **liker:** «Hva kan vi hjelpe deg med?» over et fjordbilde, med tre store kort der overskriften er en påstand og lenketeksten handlingen («AutoPASS-avtale tegnes her → Tegn AutoPASS-avtale»). → S1, P1
- **liker:** prisliste som enkle linjer med → per bompakke. → C (linjer og piler, ingen bokser)
- **liker:** de grønne pilsymbolene (veiskille, sirkel, bytte) i skiltlignende strek. → **A** piktogrammer

### eflow
<https://www.eflow.ie/> · 2026-12-01 · bom
- **liker:** tre store handlingskort (Open Account / Pay a Toll / Pay a Penalty). Det er hele forsiden for en toll-operatør, og mobilversjonen er tre fullbredde-knapper. → **S1** mobil
- **liker:** «Save Now By Opening An Account» som hovedbudskap. Gevinst B3 er satt i førersetet, selv om tonen er for kommersiell for oss. → S4 «Spar med avtale»
- **liker:** app-mockupen med reiseliste (dato, reg.nr., beløp) i tabell. → C-kvitteringslinjer

## tema

### designsystemet
<https://designsystemet.no/> · 2026-12-01 · tema
- **liker:** «Bruk egne tema»: identitet uttrykkes gjennom tema på samme fundament. Det er nøyaktig vår A/B/C-modell. → K06, tokens
- **liker:** kortene med ikon i rombe og understreket lenketittel. → basis for oppgaveflis

### designsystemet-theme
<https://theme.designsystemet.no/> · 2026-12-01 · tema
- **liker:**
  - fargematrisen accent/brand1/brand2/neutral/info/success/warning/danger × Background/Surface/Border/Text/Base
  - kontrasttabeller med AA/AAA/DECO-merker
  → verktøy for å sjekke A/B/C mot kriterium 3 (kontrast i alle tilstander)
- **liker:** «Se fargene dine i bruk»-kort (Primær/Sekundær + checkbox per farge). → mal for 03 Retninger i Figma

### aksel
<https://aksel.nav.no/> · 2026-12-01 · tema
- **liker:** «God praksis»-indeksen (Brev, Innholdsarbeid, Skjema og søknad, Universell utforming…). → struktur for vår egen veiledning i Studio (S8)
- **liker:** RadioCard og CheckboxCard (radio/avkryssing stylet som kort). → **veiviser-svaralternativer** (S3/S4: «Hvilken kommune bor du i?»)

### vegvesen
<https://www.vegvesen.no/> · 2026-12-01 · tema
- **liker:**
  - «Snarveier» som fire hvite kort på sand/gul flate med gul understrek
  - skiltpiktogrammer (bil med ?, info-pin, førerkort)
  → **A**: gul brukes bare til markering, aldri til tekst. Bekrefter regelen for signalgul.
- **liker:** «Akkurat nå»-blokk med elg-, refleks- og info-ikoner. → plass for driftsmeldinger/svindelvarsel på S1
- **liker:** mørk grå header/footer med riksvåpenlogo. Det er eierens visuelle språk som autopass.no i dag arver. → merkearkitektur (§4)

## peer

### oresundsbron
<https://www.oresundsbron.com/> · 2026-12-01 · peer
- **liker:** statuspillen «● The bridge is open» øverst. → driftsstatus som én liten, tydelig komponent
- **liker:**
  - segmentering i headeren (Private / Commuter / Business)
  - produktkort der det anbefalte har mørk topp «Valid for 30 days!»
  → målgruppedører (S1), «Spar med avtale»-sammenligning (S4)

### transportstyrelsen-trangselskatt
<https://www.transportstyrelsen.se/sv/vagtrafik/fordon/skatter-och-avgifter/trangselskatt/> · 2026-12-01 · peer
- **liker:**
  - statlig, nøkternt tema med ingress og tre kort per situasjon (Stockholm / Göteborg / Betalning och avisering)
  - blå bånd med «Undantag» og «Kontakta oss»
  → **S5**/referanse-sidetype
- **liker:** «Hur vet ni vem som har passerat?» med kort forklaring av kamera og avisering i en grå boks. → «Om ordningen» (forklar mekanikken én gang, ikke overalt)

## retning

### sbb
<https://www.sbb.ch/en> · 2026-12-01 · retning (A Vegskilt)
- **liker:** Fra/Til-feltet rett i den røde toppflaten. Oppgaven er det første du ser, uten hero-tekst. → S1 (postnummerfeltet som forsideoppgave)
- **liker:** stramt, skiltaktig typografisk hierarki med store, fete titler med punktum («Top offers.»), piktogrammer i strek og togklokka som eneste ornament. → **A**: lesbar i fart, få virkemidler
- **liker:** en signalfarge (rød) brukt konsekvent for primærhandling. → A, accent-disiplin

### barlow-specimen
<https://fonts.google.com/specimen/Barlow> · 2026-12-01 · retning (A Vegskilt)
- **liker:** Barlow fra Thin til Black, med Semi Condensed/Condensed tilgjengelig. Condensed SemiBold/Bold gir skiltpreg i overskrifter og stegnummer uten å bli kald. → **A**-typografi
- **merk:** tribby.com/fonts/barlow er en plassholderside per 2026-12-01 og er erstattet med Google Fonts.

### nasjonale-turistveger
<https://www.nasjonaleturistveger.no/> · 2026-12-01 · retning (B Landskap)
- **liker:** store landskapsbilder der veien er en linje gjennom bildet, med mye luft og sentrert, lett typografi. → **B**: rolig og romslig
- **liker:** sperret versalforhode («DER HAVET GÅR PÅ LAND») over en understreket stedstittel. → B, seksjonsoverskrifter
- **liker:** Norgeskart med prikker og tynn strek. → kartregioner for BPS (B og C)
- **merk:** Statens vegvesen eier dette, så det er et legitimt «familieuttrykk» for autopass.no.

### ibm-plex
<https://www.ibm.com/plex/> · 2026-12-01 · retning (C Kvittering)
- **liker:** Plex Mono brukt til små bildetekster og fotnoter («[↑] The first (and most obvious) detail…»). → **C**: mono for referanser, postnumre og beløp
- **liker:** nummererte seksjoner i navigasjonen («01 Intro · 02 Concept…»). → C-stegindikator (01/02/03 i mono)
- **liker:** grid med harde kanter, ingen avrunding og store flater i én farge. → C-form (0–2 px radius)

### stripe-invoicing
<https://stripe.com/invoicing> · 2026-12-01 · retning (C Kvittering)
- **liker:** fakturakortet (Invoice NOK 24,000.00, Due 8 October, Invoice number INV-1042, Bill to/From, Status, linjer og «Remaining balance»). Det er anatomien til Aktørkort/utfall i C. → **S4/S5** i C
- **liker:** høyrestilte beløp med tabell-sifre, statusbrikker («Overdue», «Partially paid») og «Pay now»-knapp per linje. → C, og S4 når vi forklarer en faktura
- **merk:** erstattet docs.stripe.com/receipts, som bare er tekst.

---

## Top 10 takeaways

1. **Ett felt, ett eksempel, én knapp.** gov.uk/find-local-council viser at S2 kan være hele siden: «Postnummer – For eksempel 5003», én knapp og en lenke til Posten. Ingen forklaring før svaret.
2. **Situasjoner i brukerens ord slår organisasjonskart.** nav.no/familie («Venter eller har nylig fått barn») og BPS Nord («Hva kan vi hjelpe deg med?») bekrefter P1. Flisene på S1 skrives som situasjoner, ikke som tema.
3. **Hver BPS har allerede de samme 4–6 oppgavene:** Faktura, Takster/bomstasjoner, Fritak, AutoPASS/avtale, Min side og kalkulator. Det er motorens naturlige mål og bør mappes eksplisitt i `resolveActor`.
4. **Faktura er inngangen nr. 1 hos alle BPS-er,** ofte formulert som spørsmål («Faktura fra Vegamot?», «Har du fått faktura fra oss?»). S4 bør også dekke tredjeparts avsender (Fair Collection, Epass24) og svindel.
5. **Steg for steg (gov.uk) er for reiser som ender utenfor nettstedet,** som er autopass.no sin normalsituasjon. Bruk nummererte, foldbare steg med «og/eller» for S6, og en veiviser med ett spørsmål per skjerm for S3/S4.
6. **«Hva du må ha klart» før neste steg** (Dartford «You need your…», Aksel «Før du søker») er det som gjør Aktørkortet bedre enn en lenke.
7. **Spar med avtale, sagt nøkternt.** Dartford («discount of up to 20%») og Øresundsbron (anbefalt kort med mørk topp) viser en sammenligning uten selgerspråk. eFlow viser hvor langt man ikke skal gå.
8. **Avsenderfarge hører hjemme hos BPS-ene.** Fjellinjen, Ferde, Vegfinans og Vegamot har hver sitt sterke uttrykk. En rolig navy kjerne som overleverer med stripe og logo (P8) blir dermed et tydelig skille og ikke enda en stemme.
9. **Hver retning har en tydelig referanse:**
   - **A:** SBB (en signalfarge, piktogrammer) og vegvesen.no (gul bare som markering)
   - **B:** Nasjonale turistveger (vei som linje, luft, sperret versal)
   - **C:** Stripe-faktura og IBM Plex (mono for tall, linjer framfor bokser, 0–2 px radius)
10. **Operasjonell status og svindel er førsteklasses innhold.** Øresundsbron («The bridge is open»), vegvesen («Akkurat nå»), autopass.no og vegamot (svindelvarsel) viser det. S1 trenger én kompakt komponent for status/varsel, ikke et stort gult banner.
