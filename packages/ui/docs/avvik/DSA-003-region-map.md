# DSA-003: RegionMap (kart + speilet kommuneliste)

| Felt | Verdi |
|---|---|
| Type | Extension |
| DS-referanse | Ingen. Designsystemet 1.24 har ikke kart, regionvelger eller geografisk visning |
| Brukerbehov | Finne riktig bompengeselskap ut fra bostedskommune når man ikke vil eller kan bruke postnummer (K31, PLAN §6.6, «Velg i kart eller liste») |
| Atferd | Ingen ui-sdk og ingen JavaScript. Inline SVG, `<a>` per selskap, native `<details>` (DS `Details`) per selskap og et vanlig GET-skjema (DS `Field`, `Input`, `Button`) |
| Data | Kartverket kommuneinfo (Administrative enheter), kommunenummer fra 2024, CC BY 4.0, «© Kartverket». Hentet én gang offline av `tooling/scripts/region-map-data.ts` til `packages/core/fixtures/region-map.json` (≈110 kB) |
| Tokens | Bare `--ds-*`. Regionfarge fra `data-color` (fjellinjen, vegfinans, ferde, vegamot, bpsnord), signal-is som i `signal.css` |
| Komponent | `packages/ui/src/extensions/region-map/region-map.tsx`, CSS i `packages/ui/src/styles/region-map.css` |
| Side | `/bompengeselskap-kart` (`apps/web/src/app/(site)/[locale]/bompengeselskap-kart/page.tsx`) |
| Status | Utkast (konseptfase) |

## Hvorfor DS ikke dekker behovet
- Designsystemet har ingen kartkomponent. Kart med fliser (Leaflet, MapLibre og lignende) bryter med §6.10 «Kart uten grunnkart»: ingen tredjepartsskript, ingen kall til kartservere fra brukerens nettleser.
- Kartet er derfor en egen, liten primitiv: én SVG som tegnes på serveren. Alt rundt kartet er vanlige DS-komponenter.

## Kartet
- **Geometri:** kommunegrensene er forenklet med Douglas–Peucker per delt grense (toleranse 700 m), så nabokommuner får nøyaktig samme forenklede grense: ingen hull eller overlapp. Projeksjon EUREF89 UTM 33 (EPSG:25833), 1 enhet = 1 km.
- **Kystlinje:** kommuneflatene i Administrative enheter går ut til grunnlinjen. Kysten tegnes derfor som en rolig, administrativ kontur, ikke som strandlinje med øyer. Det gir en lettere fil og en form som leses godt i små størrelser, og vi trenger ikke klippe mot et eget kystdatasett.
- **Selskap per kommune** avgjøres av `resolveActor` (`@autopass/core/routing`), både i skriptet og på siden. Fordelingen er **eksempeldata** (fylkesvis, fra `demo-routing.json`), og siden sier det.
- **Farge er aldri alene (WCAG 1.4.1):** selskapsnavnet står på kartet og i tegnforklaringen, og hver region har en hvit kant mot naboen. Vegfinans (#1C2336) og Vegamot (#1D2B4F) er nesten like og skilles bare av navn og kant.
- **Prikken:** valgt kommune (ett treff i søket) markeres med AutoPASS-prikken og tre buer («full signal») og kommunenavnet i en pille.

## UU-analyse
- **Primærveien er listen.** Kommunene er gruppert per selskap i native `<details>` som åpner uten JavaScript. Hver kommune er en lenke til «Ditt kort» via postnummerflyten. Sámiske kommunenavn er merket med `lang` (se, sma, smj; WCAG 3.1.2).
- **Søk/filter** er et GET-skjema med synlig ledetekst og hjelpetekst (`aria-describedby` satt av serveren). Ingen treff gir en `Alert` med vei videre til postnummer.
- **Kartet** er et tillegg (PLAN §6.6: «Kart er et tillegg, aldri eneste vei»). SVG-en har et navn, og de fem regionene er lenker med navn fra `<title>` («Ferde: vis de 91 kommunene»). Det er fem tabulatorstopp, ikke 357. Kommuneflatene er ikke fokuserbare.
- **Fokus og hover:** fokusert region får fokusring (hvit + mørk) rundt hele regionen, og de andre dempes. Alt er CSS. Valgt selskap har `aria-current="true"`.
- **Rekkefølge:** listen kommer før kartet i kildekoden. På mobil står den først på skjermen. På brede skjermer står kartet til høyre, sticky. Lese- og fokusrekkefølge følger kilden (WCAG 1.3.2, 2.4.3).
- **Reflow:** ingen horisontal rulling ved 320 px (sjekket i nettleser).
- **Bevegelse:** buene rundt prikken tones inn bare ved `prefers-reduced-motion: no-preference`.
- **Testbevis:** `packages/ui/test/region-map.test.tsx`. Den dekker gruppering, filter (navn, samisk navn, nummer, æøå), valgt kommune, zoom, lenker med navn, `details` og GET-skjema, og axe WCAG 2.1 A/AA.
- **Gjenstår:**
  - Playwright + axe på `/bompengeselskap-kart` med fargekontrast
  - `forced-colors` i ekte nettleser
  - 200 % zoom
  - skjermlesertest av SVG-lenkene (NVDA, VoiceOver)

## Exit-plan
Får Designsystemet en kart- eller regionvelger, bytter vi SVG-delen ut og beholder listen, filteret og dataene. API-et (`viewBox`, `kommuner`, `companies`, `activeCompany`, `selected`) er uavhengig av tegneteknikken. Kundens postnummer- og kommuneliste (K31) erstatter eksempeldataene uten endring i komponenten. Kjør `bun run --cwd tooling/scripts region-map` på nytt etter kommunesammenslåinger.
