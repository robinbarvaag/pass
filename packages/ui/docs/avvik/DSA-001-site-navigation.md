# DSA-001: SiteNavigation

| Felt | Verdi |
|---|---|
| Type | Extension |
| DS-referanse | Ingen. Designsystemet 1.24 har ikke hovednavigasjon, megameny eller mobilmeny |
| Brukerbehov | Finne oppgaver og målgruppesider fra alle sider (K09, PLAN §6.2) |
| Atferd | `@ui-sdk/react/navigation-menu` (APG disclosure navigation) og `@ui-sdk/react/drawer` (dialog med fokusfelle) |
| Tokens | Bare `--ds-*`: farger, avstand, radius, skygge, fokus. Ingen `web.css` fra ui-sdk |
| Komponent | `packages/ui/src/extensions/site-navigation/site-navigation.tsx` |
| Status | Utkast (konseptfase) |

## Hvorfor DS ikke dekker behovet
- `Dropdown` er en meny for *handlinger* (`role=menu`). Navigasjon med lenker skal være disclosure-navigasjon, ikke ARIA-meny.
- `Dialog` kan brukes som mobilmeny, men har ikke sideplassering med dra-for-å-lukke. Drawer gir begge deler med samme fokus- og lukkeatferd.

## UU-analyse
- **Desktop:** knappene har `aria-expanded`, og panelene inneholder vanlige lenker. Aktiv side får `aria-current="page"`.
- **Mobil:** Drawer er en modal dialog navngitt av tittelen («Meny»). Escape lukker den, og fokus går tilbake til «Meny»-knappen.
- **Testbevis:** `packages/ui/test/site-navigation.test.tsx` (aria-expanded, aria-current, dialognavn, fokusretur, axe WCAG 2.1 A/AA).
- **Gjenstår:**
  - test i ekte nettleser (Playwright + axe) med fargekontrast
  - 200 % zoom
  - `forced-colors`

## Exit-plan
Får Designsystemet en navigasjonskomponent, bytter vi den inn i `core` og fjerner denne utvidelsen. API-et (`groups`, `currentHref`, `actions`) holdes uavhengig av ui-sdk.
