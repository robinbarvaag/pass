# DSA-001: SiteNavigation

| Felt | Verdi |
|---|---|
| Type | Extension |
| DS-referanse | Ingen. Designsystemet 1.24 har ikke hovednavigasjon, megameny, mobilmeny eller språkvelger-popup |
| Brukerbehov | Finne oppgaver og målgruppesider fra alle sider (K09, PLAN §6.2, S7 «Desktop-megameny + mobilpanel») |
| Atferd | ui-sdk 0.1.0-beta.23: `@ui-sdk/react/navigation-menu`, `@ui-sdk/react/drawer`, `@ui-sdk/react/popover` |
| Uten JavaScript | `<details>`/`<summary>` med vanlige lenker (progressiv forbedring) |
| Tokens | Bare `--ds-*`: farger, avstand, radius, skygge, fokus. Ingen `web.css` fra ui-sdk |
| Komponent | `packages/ui/src/extensions/site-navigation/site-navigation.tsx` |
| CSS | `packages/ui/src/styles/patterns.css`, blokkene «Header», «Official bar» og «DSA-001 SiteNavigation» |
| Status | Utkast (konseptfase) |

## Hva som er ui-sdk, og hvorfor DS mangler det

| Del | ui-sdk | Hva den gir | Hvorfor ikke DS |
|---|---|---|---|
| Desktop-megameny | `NavigationMenu`, `NavigationMenuList/Item/Trigger/Content/Link/Viewport` | APG *disclosure navigation*: knapper med `aria-expanded`, ett panel om gangen, Tab inn i panelet, Escape lukker og gir fokus tilbake, piltaster mellom gruppene og lenkene, lukker ved klikk utenfor og når fokus forlater menyen. Ett viewport som følger panelets størrelse | `Dropdown` er en meny for *handlinger* (`role=menu`). Navigasjon med lenker skal være disclosure-navigasjon, ikke ARIA-meny. DS har ingen megameny |
| Mobilmeny | `Drawer`, `DrawerTrigger/Backdrop/Content/Title/Close` | Modal dialog fra siden: `aria-modal`, fokusfelle, `inert` bakgrunn, scroll-lås, Escape og fokusretur til «Meny» | `Dialog` er sentrert og har ikke sideplassering eller dra-for-å-lukke. Drawer gir begge med samme fokus- og lukkeatferd |
| Språkpille | `Popover`, `PopoverTrigger/Content/Title` | Ikke-modal dialog ved pillen, navngitt av tittelen («Velg språk»), Escape og klikk utenfor lukker, fokus tilbake til pillen | DS har ingen popover med lenkeinnhold. `Dropdown` er `role=menu` og passer ikke for språklenker |

Alt annet er vanlig HTML eller DS: lenker, `ds-button` for «Hvem skal jeg kontakte?», `LanguageSwitcher` (vårt mønster) inne i popoveren, og `PrikkenIcon` i panelene.

## Oppbygging
- **Header (S1, Profil):** `BrandMark` («AutoPASS i hjørnet») til venstre. «Søk», «Hvem skal jeg kontakte?» og språkpillen («Norsk») til høyre, i den rekkefølgen (HjemDesktop2). På desktop (≥ 64rem) ligger de fem gruppene på en egen rad under, med samme venstrekant som logoen. Lange gruppenavn på alle språk får dermed plass uten å presse verktøyene.
- **Panel:** gruppen med Prikken-ikon på signal-is-flate og én fremhevet «Snarvei» til oppgaven (Rett vei: oppgaven først). Gruppens andre lenker står til høyre med korte hint.
- **Mobil (< 64rem):** «Meny»-pillen åpner skuffen. Gruppene er seksjoner med overskrift og ikon, snarvei og lenker. På telefon står logo, språk og «Meny» på rad én, og «Søk» og kontakt-pillen på rad to.
- **Én kontainer:** den offisielle linjen, header-raden, globale varsler og innholdet bruker `.pass-container` (maks 80rem, `padding-inline` `--ds-size-4`/`--ds-size-6` fra 48rem). De starter derfor på samme venstrekant.

## Progressiv forbedring
`useSyncExternalStore` gir `false` på serveren og under hydrering, og `true` når React kjører i nettleseren. Til da, og uten JavaScript:
- Hver gruppe er en `<details name>` (bare én åpen om gangen) med det samme panelet som vanlige lenker.
- «Meny» er en `<details>` som viser alle gruppene under headeren.
- Språkpillen er en `<details>` med de samme språklenkene.

Med JavaScript byttes de til ui-sdk-delene med samme klasser og utseende, uten layoutskift.

## UU-analyse
- **Desktop:** knappene har `aria-expanded`. Panelene inneholder vanlige lenker. Aktiv side får `aria-current="page"`. Lenkenavnet til snarveien begynner med «Snarvei».
- **Mobil:** skuffen er en modal dialog navngitt av «Meny». Tab og Shift+Tab blir i skuffen, og Escape lukker og gir fokus tilbake til «Meny».
- **Språk:** pillen heter «Velg språk: Norsk». Det synlige «Norsk» er med i navnet (WCAG 2.5.3) og merket med `lang` når det avviker fra siden.
- **Logo:** lenkenavnet kommer fra innholdet («autopass.no – til forsiden»), ikke fra `aria-label`. Slagordet er `aria-hidden`.
- **Fokus:** alle kontroller har `:focus-visible` med `--ds-color-focus-outer`. Alle kontroller i raden er 44 px høye.
- **Reflow:** ingen sidelengs rulling ved 320 px. Ved 320 px faller kevronen i språkpillen bort, og kontakt-pillen kan bryte.
- **Tabulatorrekkefølge på telefon:** logo → Søk → kontakt → språk → Meny. DOM-rekkefølgen følger desktop-raden, så på telefon kommer rad to før høyre side av rad én. Det er et bevisst valg for å holde én DOM for alle bredder.
- **Testbevis:**
  - `packages/ui/test/site-navigation.test.tsx` (Testing Library + axe): panel med `aria-expanded`/`aria-current`/snarvei, Enter/Tab/Escape med fokusretur, piltaster mellom gruppene, språkdialog med Escape, skuff med `aria-modal`, fokusfelle og fokusretur, lukkeknapp, og server-HTML uten JavaScript (`<details>`, ingen knapper, axe)
  - `packages/ui/test/brand-mark.test.tsx`
  - `apps/web/e2e` (Playwright + axe i ekte nettleser, desktop 1440 og mobil 390)
- **Gjenstår:**
  - 200 % zoom med skjermleser
  - `forced-colors`

## Exit-plan
Får Designsystemet en navigasjonskomponent, bytter vi den inn i `core` og fjerner denne utvidelsen. API-et (`groups` med `icon` og `shortcut`, `currentHref`, `search`, `language`, `actions`) holdes uavhengig av ui-sdk.
