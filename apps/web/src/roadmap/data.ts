// Status of the prototype against docs/PLAN.md. Hand-maintained: update it when a round lands.

export type Status = "done" | "partial" | "in-progress" | "todo" | "out";

export type RoadmapItem = {
  id: string;
  what: string;
  status: Status;
  note: string;
};

export type RoadmapSection = {
  id: string;
  title: string;
  intro: string;
  items: RoadmapItem[];
};

export const UPDATED = "2026-12-02";

export const STATUS_LABEL: Record<Status, string> = {
  done: "Ferdig",
  partial: "Delvis",
  "in-progress": "Pågår",
  todo: "Gjenstår",
  out: "Utenfor omfang",
};

export const SECTIONS: RoadmapSection[] = [
  {
    id: "bygg",
    title: "Byggerekkefølgen",
    intro: "Oppgavene fra planen (PLAN §10.2), i rekkefølgen vi bygger dem.",
    items: [
      {
        id: "T-01s",
        what: "Monorepo, rotoppsett og sjekker",
        status: "done",
        note: "Bun, Turborepo, Biome, TypeScript 6, Vitest. «bun run check» må være grønn før commit.",
      },
      {
        id: "T-08",
        what: "resolveActor: rutingmotoren",
        status: "done",
        note: "Gyldne tester for kommuner, postboks, Svalbard, avtale, utenlandsk og fritak.",
      },
      {
        id: "T-09",
        what: "Postnummerregister",
        status: "done",
        note: "Bring-registeret, koblet mot eksempeldata for selskapenes kommuner.",
      },
      {
        id: "T-04s / T-06s",
        what: "Tokens og komponentbibliotek",
        status: "done",
        note: "Temaet «Signal», Designsystemet først, mønstre og egenart i @autopass/ui.",
      },
      {
        id: "T-13",
        what: "Postnummerflyten og de andre veiviserne",
        status: "done",
        note: "Finn selskap, faktura, fritak, klage, kontakt og brikke. Fungerer uten JavaScript.",
      },
      {
        id: "T-10 / T-11",
        what: "Sanity Studio på /studio med live forhåndsvisning",
        status: "partial",
        note: "Presentation og Visual Editing virker. Axe-test av Studio i CI gjenstår (krever innlogging).",
      },
      {
        id: "T-12",
        what: "Seed fra autopass.no",
        status: "done",
        note: "Innholdet kommer fra seeden; ingen redigerer i Studio.",
      },
      {
        id: "T-15",
        what: "Ende-til-ende-tester med axe",
        status: "done",
        note: "Playwright på 390, 820, 1440 og uten JavaScript. Null WCAG-brudd på alle sider som testes.",
      },
      {
        id: "T-18",
        what: "«Hvem skal jeg kontakte?» (J8)",
        status: "done",
        note: "Fører frem til riktig selskap på tre spørsmål eller færre.",
      },
      {
        id: "T-04b",
        what: "Konsepttemaer",
        status: "out",
        note: "Erstattet av én profil, «Signal», etter at konseptet ble valgt.",
      },
      {
        id: "T-21 / T-22",
        what: "Inspirasjon og konseptskisser",
        status: "done",
        note: "Inspo-skriptet er kjørt. Skissene ligger i docs/concept/canvas.",
      },
      {
        id: "T-07",
        what: "ui-sdk der Designsystemet mangler noe",
        status: "partial",
        note: "Menyen, skuffen og språkvelgeren (DSA-001) og kartet (DSA-003). Kompatibilitetsmatrisen gjenstår.",
      },
      {
        id: "T-14",
        what: "Regionkart og kommuneliste",
        status: "done",
        note: "Eget kart av Norge uten bakgrunnskart. Kommunelisten er hovedveien.",
      },
      {
        id: "T-16",
        what: "Veiviser-bygger i Studio",
        status: "todo",
        note: "Nedprioritert: fokuset er presentasjonslaget.",
      },
      {
        id: "T-17",
        what: "Oversettelse i Studio",
        status: "partial",
        note: "Handlingen «Oversett» og ordlisten (seedet som glossaryTerm, speilet i docs/oversettelse/ordliste.md) finnes. I Studio henger hver side sammen med oversettelsene sine (translation.metadata), og alle referansesidene har nå alle fem språk. Oversettelsessenteret gjenstår.",
      },
      {
        id: "T-19",
        what: "Demo på Vercel",
        status: "done",
        note: "Passordsperre (SITE_PASSWORD) og noindex på hele nettstedet.",
      },
      {
        id: "T-02 / T-03",
        what: "Kravmatrise som fil og ADR-er",
        status: "partial",
        note: "docs/tender/requirements.yaml har alle krav (K01–K43, S, G og B) med status og bevis, og «bun run check» sjekker at stiene finnes og at statusen stemmer med denne siden. ADR 0001–0004 og 0015–0017 finnes. env.ts med zod i packages/config og ADR 0013 (TypeScript-versjon) gjenstår.",
      },
    ],
  },
  {
    id: "krav",
    title: "Krav vi svarer på med kode",
    intro:
      "Krav fra anbudet (PLAN §2.1) som løses i det som bygges. Krav som bare besvares med tekst eller pris, er utelatt.",
    items: [
      {
        id: "K02",
        what: "Profilen viser at selskapene er ansvarlige",
        status: "done",
        note: "«Drevet av de regionale bompengeselskapene», logoene i bunnen og selskapets farge på kortet.",
      },
      {
        id: "K03",
        what: "AutoPASS-logoen ligger til grunn",
        status: "done",
        note: "Navy fra logoen, prikken og buene som motiv, ekte logo i toppen.",
      },
      {
        id: "K04",
        what: "Farger, fonter, illustrasjoner og profilhåndbok",
        status: "done",
        note: "Storybook med konsept, grunnmur, egenart og skjermer. Tolv illustrasjoner i «Offset-strek», blant dem «tur» til kalkulatoren og «eierskifte» til bil-oppgaven.",
      },
      {
        id: "K05",
        what: "Selskapene kan videreutvikle profilen",
        status: "partial",
        note: "Konfigurasjon i git og levende håndbok. Figma-kildefiler gjenstår.",
      },
      {
        id: "K06",
        what: "Designsystemet som grunnlag, avvik begrunnet",
        status: "done",
        note: "Tre nivåer og et avviksregister.",
      },
      {
        id: "K09",
        what: "Handlingsstier, ingen brukerdata",
        status: "done",
        note: "Svarene ligger i adressen og lagres ikke.",
      },
      {
        id: "K10",
        what: "Tilgjengelighetserklæring",
        status: "done",
        note: "Finnes på alle fem språk. Spansk, tysk og polsk er KI-oversatt, ikke kvalitetssikret.",
      },
      {
        id: "K19",
        what: "Åpne API-er, headless",
        status: "done",
        note: "Offentlig lese-API under /api/v1: oppgaver, selskap, ruting via resolveActor og bompengeestimat. OpenAPI 3.1 på /api/v1/openapi.json, beskrevet i docs/api.md. Innhold også via GROQ. Ligger bak passordsperren så lenge nettstedet er privat; rate limiting hører hjemme i WAF-en.",
      },
      {
        id: "K20",
        what: "Forhåndsvisning i sanntid",
        status: "done",
        note: "Presentation i Studio.",
      },
      {
        id: "K21",
        what: "WCAG 2.1 AA for nettsted og Studio",
        status: "partial",
        note: "Nettstedet er testet med axe, tastatur og 320 px. Studio er ikke revidert.",
      },
      {
        id: "K22",
        what: "Høy sikkerhet og innebygd personvern",
        status: "done",
        note: "Ingen sporing og ingen informasjonskapsler. CSP, security.txt og passordsperre. Skript tillater inline foreløpig (ADR 0015).",
      },
      {
        id: "K23",
        what: "Responsivt nettsted og grensesnitt",
        status: "partial",
        note: "Nettstedet fra 320 til 1440 px. Studio på 820 px er ikke testet.",
      },
      {
        id: "K25",
        what: "Integrasjoner",
        status: "partial",
        note: "Overlevering til selskapene. Kartdata og bomstasjoner er hentet én gang, ikke koblet løpende.",
      },
      {
        id: "K26 / K27",
        what: "Fem språk og skalerbar oversettelse",
        status: "partial",
        note: "Grensesnitt, veivisere, oppgaver, meny, regler og svindelvarsel på fem språk, med egne adresser per språk (/en/invoice, /de/rechnung). Alle referansesidene finnes på alle fem språk. Alt på en, es, de og pl er KI-oversatt, ikke kvalitetssikret. «Utenlandske kjøretøy» har bare en engelsk kilde, så den mangler på bokmål. Kvalitetssikring og oversettelsessenteret gjenstår.",
      },
      {
        id: "K31 / K32",
        what: "Postnummer eller kart gir riktig selskap, i få steg",
        status: "done",
        note: "Postnummerflyten og kartet, testet på alle skjermbredder.",
      },
      {
        id: "K35",
        what: "Klar for selvbetjening senere",
        status: "done",
        note: "Aktør- og overleveringsmodellen i rutingmotoren.",
      },
      {
        id: "K39",
        what: "Endringshåndtering med tilbakerulling",
        status: "done",
        note: "CI i GitHub Actions med sjekker, bygg og e2e. Krever tre Sanity-hemmeligheter i GitHub.",
      },
      {
        id: "K17 / K38",
        what: "IaC, dataresidens og underleverandører",
        status: "out",
        note: "Formelle krav vi hopper over i prototypen.",
      },
    ],
  },
  {
    id: "opsjoner",
    title: "Opsjonene",
    intro: "Kalkulator og assistent (PLAN §6.8 og §6.9).",
    items: [
      {
        id: "K40 / K41",
        what: "Bompengekalkulator",
        status: "done",
        note: "Egen motor med bomstasjoner fra NVDB og ferdig utregnede eksempelruter. Valhalla og ekte prisdata gjenstår.",
      },
      {
        id: "K42",
        what: "Assistent i «Søk eller spør»",
        status: "partial",
        note: "Bygget, med handlingskort og maskering. Trenger API-nøkkel lokalt og en kjøring av testsettet.",
      },
      {
        id: "K43",
        what: "Handlingsorienterte svar",
        status: "done",
        note: "Svarene viser kort for selskap, veiviser og bompengeestimat, ingen chatboble.",
      },
    ],
  },
  {
    id: "neste",
    title: "Neste steg",
    intro:
      "Det vi tar etter denne runden. Punktene som begynner med «Trenger deg» venter på en avgjørelse eller noe bare du kan gi; resten er større byggeoppgaver.",
    items: [
      {
        id: "1",
        what: "Veiviserne på alle fem språk",
        status: "done",
        note: "Oppgavene har egne adresser per språk (/en/invoice, /de/rechnung, /pl/faktura), og språkvelgeren holder deg på samme oppgave. KI-oversatt, ikke kvalitetssikret.",
      },
      {
        id: "2",
        what: "Referansesidene på spansk, tysk og polsk",
        status: "done",
        note: "Betaling, eierskifte, kontakt et utstederselskap, obligatorisk brikke, rabatt med brikke og takster og rabatter har egne adresser på alle fem språk (/es/pago, /de/mautbox-pflicht, /pl/stawki-i-znizki). KI-oversatt, ikke kvalitetssikret.",
      },
      {
        id: "3",
        what: "Statuskode 404 for ukjente sider",
        status: "done",
        note: "Proxy sjekker adressen mot de publiserte sidene og viser en forhåndsrendret 404-side på riktig språk, med status 404 og noindex.",
      },
      {
        id: "4",
        what: "Kvalitetssikre oversettelsene",
        status: "todo",
        note: "Trenger deg: en morsmålsbruker per språk. Grensesnitt og innhold på engelsk, spansk, tysk og polsk er KI-oversatt, ikke kvalitetssikret. Ordlisten først, så tekstene.",
      },
      {
        id: "5",
        what: "Assistenten med ekte svar",
        status: "todo",
        note: "Trenger deg: legg ANTHROPIC_API_KEY i .env.local, så kjører vi testsettet og ser på svarene.",
      },
      {
        id: "6",
        what: "Svindelvarselet på mobil",
        status: "todo",
        note: "Trenger deg: varselet tar rundt 220 px øverst på hver side. Skal det bli én linje, eller bare stå på forsiden og fakturasidene?",
      },
      {
        id: "7",
        what: "Dypere lenker til selskapene",
        status: "todo",
        note: "Faktura og klage hos selskapene lenker til forsiden deres fordi kildene ikke har dypere lenker.",
      },
      {
        id: "8",
        what: "Veiviser-bygger i Studio (T-16)",
        status: "todo",
        note: "Stegene i veiviserne ligger i koden. En bygger der redaktører setter dem sammen i Studio, er nedprioritert.",
      },
      {
        id: "9",
        what: "Oversettelsessenteret (T-17, K27)",
        status: "todo",
        note: "Oversikt i Studio over hva som mangler eller er utdatert per språk, og overstyringer på ordnivå.",
      },
      {
        id: "10",
        what: "WCAG-revisjon av Studio (K21)",
        status: "todo",
        note: "Nettstedet er testet med axe; Studio er ikke revidert. Axe-test av Studio i CI krever innlogging.",
      },
      {
        id: "11",
        what: "Valhalla og ekte prisdata i kalkulatoren (K40)",
        status: "todo",
        note: "Kalkulatoren regner bare på ferdig utregnede eksempelruter. Fri rute krever egen Valhalla-tjeneste i EU, og prisene er eksempeldata.",
      },
      {
        id: "12",
        what: "Infrastruktur som kode og dataresidens (K17, K38)",
        status: "todo",
        note: "OpenTofu for GitHub, Vercel og Sanity, og en assistentmodell som kjører i EU. Hoppet over i prototypen.",
      },
    ],
  },
];
