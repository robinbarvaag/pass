# Innhold fra autopass.no (konseptgrunnlag)

**Kilde:** https://www.autopass.no/ (brukersiden `/no/kunde/` + én engelsk side). **Hentet:** 2026-12-01 med `curl`. Innholdet tilhører oppdragsgiver og brukes kun i et privat konsepttest-prototyp. Teksten er gjengitt ordrett (bokmål, nynorsk og engelsk som på kildesiden). Meny og bunntekst er fjernet. `lastUpdated` er sidens egen «Sist oppdatert»-dato.

## Filer

| Fil | Kilde | Oppgaver (`mapsTo.tasks`) | Målgrupper |
|---|---|---|---|
| `betaling.json` | /no/kunde/nyheter2/ («Betaling») | faktura | privat, bedrift |
| `kontakt-et-utstederselskap.json` | /no/kunde/kontakt-et-utstederselskap/ | brikke, kontakt, fritak | alle |
| `rabatt-med-brikke.json` | /no/kunde/rabatt-med-brikke/ | brikke, priser | privat, bedrift |
| `fritak.json` | /no/kunde/fritak/ | fritak | fritak, privat |
| `foreign-vehicles.json` | /en/user/foreign-vehicles-2/ | utenlandsk, faktura, klage, brikke, priser | utenlandsk |
| `klage.json` | /no/kunde/klage/ | klage, faktura, fritak, tunge | privat, bedrift, fritak |
| `takster-og-rabatter.json` | /no/kunde/takster-og-rabatter/ | priser, tunge, utenlandsk | privat, bedrift, utenlandsk |
| `eierskifte-bil.json` | /no/kunde/eierskifte-bil/ | eierskifte | privat, bedrift |
| `obligatorisk-brikke.json` | /no/kunde/obligatoriskbrikke/ | tunge, brikke | bedrift, utenlandsk |
| `om-bompengeordningen.json` | /no/kunde/om-bompengeordningen/ | kontakt (hvem gjør hva), faktura | alle |

- `index.json`: oversikt (slug, url, title, mapsTo).
- `actors.json`: 5 BPS, 7 utstedere, Epass24, Statens vegvesen og Vegdirektoratet. Hvert faktum har kilde-URL.
- Felt per side: `url`, `fetchedAt`, `lastUpdated`, `language`, `title`, `lead`, `siteNotice` (svindelvarselet), `sections[{heading, body}]` (markdown), `faqs` (tom: ingen sider har FAQ), `contacts`, `links`, `mapsTo` og eventuelt `structured`. `structured` er ordrette utdrag lagt til rette for regler og tabeller, for eksempel fritak per bypakke/BPS, takstgrupper og oppslagsgebyr per land.

**Svindel** har ingen egen side. Det eneste innholdet er banneret øverst på alle norske sider (`siteNotice`), som lenker til Statens vegvesens side om nettsvindel.

## Hull (mangler for konseptet)

- **Postnummer/region → BPS** finnes ikke. Fritak er bare knyttet til BPS per bypakke, og bare for forflyttingshemma. For andre fritakstyper (utrykning, kollektiv, NATO, diplomat, landbruk) står det ikke hvilken BPS som behandler dem.
- **Telefon og e-post** mangler for alle BPS og utstedere. Unntakene er SkyttelPASS (obligatorisk brikke) og Epass24. Sidene oppgir bare nettadresser.
- **Ingen beløp:** ingen takster, ingen tall for månedlig passeringstak og ingen fakturafrister. Purring og inkasso er ikke beskrevet.
- **Ingen FAQ-er** på de uttrukne sidene. Konseptets FAQ-innhold må hentes fra BPS- og utstedersider eller skrives nytt.
- **Utenlandsk på norsk:** /no/kunde/utenlandske-kjoretoy/ sier bare «Kun i engelsk versjon». `www.autopass.no/ed` (registrering av euroklasse) er bare nevnt.
- **Eierskifte:** det står ikke hvordan man sier opp avtalen hos den enkelte utsteder.
- **Bedrift:** ingenting om flåte eller flere kjøretøy, bortsett fra BroBizz (kun forretningskunder), Ayvens (leasing) og obligatorisk brikke.
- **Tunge kjøretøy:** kontroll, gebyr og klage ligger hos Statens vegvesen (ekstern side).
- **Feil på kildesiden:**
  - Lenken «Kontakt eit bompengeselskap» under Rabattar peker til utstedersiden.
  - Vegamot har to ulike URL-er på sidene.
  - Målformen blandes (nynorsk og bokmål).
  - Skrivefeil: «Østerrrike», «Årsapporter».

## Forslag til Sanity-mapping

| Doc-type | Kilde |
|---|---|
| `actor` | `actors.json` (kind: bps, issuer, epass24, authority; url/phone/email; helpsWith) |
| `task` | En per `mapsTo.tasks`-verdi. Ingress og «Dette må du gjøre» hentes fra sidene i tabellen over. |
| `flow` (veiviser/steg for steg) | `eierskifte-bil` (selger/kjøper × med/uten avtale), `foreign-vehicles` (Option 1/2), `betaling` (med/uten brikke → utsteder/BPS), `obligatorisk-brikke` (post vs. grensen/SkyttelPASS) |
| `rule` | `takster-og-rabatter.structured` (takstgrupper, 20 % brikkerabatt, 30–100 % nullutslipp), `obligatorisk-brikke.structured.rules`, `eierskifte-bil.structured.rules`, `klage` (hvem man klager til), `foreign-vehicles.structured.lookupFees` |
| `fritakType` | `fritak.structured.fritakTypes` og `forflyttingshemmaByProject` (prosjekt → BPS) + `forflyttingshemmaRequirements` |
| `faq` | Ingen kildeinnhold. Kandidater kan formuleres fra `klage`, `betaling` og `rabatt-med-brikke`, men må merkes som omskrevet. |
| `referencePage` | `om-bompengeordningen` (om ordningen, hvem gjør hva) |
