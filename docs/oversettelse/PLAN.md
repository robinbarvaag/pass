# Oversettelse med Claude (nb → en, es, de, pl)

Status: plan, 2026-12-01. Gjelder K26/K27 og E27 (PLAN §5.4–5.5). Erstatter DeepL som førstevalg i PLAN §5.5 for denne prototypen.

## Kort fortalt

- **Ingen agent, en pipeline.** Oversettelse er en avgrenset jobb: ett Messages-kall per dokument og språk, med strukturert output. Ingen modellstyrt løkke. Det gjør at samme kode kan kjøre både mot Anthropic-API-et og mot Microsoft Foundry.
- **Leverandør bak et grensesnitt.** `@autopass/translate` har `TranslationProvider` med to implementasjoner:
  - `anthropic` (nå): `new Anthropic()` fra `@anthropic-ai/sdk`, nøkkel i `ANTHROPIC_API_KEY`.
  - `foundry` (senere): `new AnthropicFoundry({...})` fra `@anthropic-ai/foundry-sdk`. Samme `messages.create`-flate, bare en annen klient.
  - Velges med `TRANSLATE_PROVIDER=anthropic|foundry`.
- **Alt skrives til utkast.** Redaktøren kvalitetssikrer og publiserer. Aldri direkte til publisert.

> Abonnementet ditt på claude.ai (Pro/Max) kan ikke brukes fra kode. Pipelinen trenger en API-nøkkel fra platform.claude.com (betaling per bruk), lagt i `.env.local` som `ANTHROPIC_API_KEY`.

## Hvorfor ikke Managed Agents eller Batch som grunnmur

| Funksjon | Anthropic-API | Foundry | Bruk her |
|---|---|---|---|
| Messages, strukturert output, prompt caching | Ja | Ja | **Grunnmuren** |
| Message Batches (50 % pris) | Ja | Nei | Valgfritt for «oversett alt» på Anthropic-API. Foundry kjører samme jobber som parallelle kall |
| Managed Agents | Ja (beta) | Nei | Ikke brukt |
| Server-side `fallbacks` ved avslag | Ja (beta) | Nei, bruk klient-mellomvare | Slått på der det finnes |

Leverandøren oppgir hva den kan (`capabilities: { batch: boolean; serverFallbacks: boolean }`), og kjøreren velger vei. Logikken er lik.

## Flyten

```
Sanity-dokument (nb, publisert)
  → 1. Trekk ut oversettbare enheter          (ren TS, testbar uten nett)
  → 2. Beskytt: lenker/marks → <m1>…</m1>,     ordliste «ikke oversett» → <keep>…</keep>
  → 3. Ett kall per dokument × språk           (strukturert output: [{ id, text }])
  → 4. Valider: samme id-er, samme tagger,     ingen tomme felt, lengde innenfor grense
  → 5. Etterbehandle: overstyringer (finn → erstatt på ordgrense), vises som diff
  → 6. Skriv til utkast + translationSource { sourceHash, model, method: "ai", translatedAt }
```

### 1. Hva er en «enhet»

- **Felt-i18n** (`task`, `actor`, `fritakType`, `rule`, `home`, `navigation`, `settings`): hver `internationalizedArray*`-verdi der `language == "nb"`. Id = sti, f.eks. `title`, `handoffs[_key=="h0"].label`.
- **Dokument-i18n** (`page`, `notice`): tittel, ingress, og hver tekstblokk i Portable Text. Id = `body[_key=="s1b2"]`. Spans slås sammen til én streng med tagger for marks, så setningen oversettes som helhet:
  `Kontakt det <m0>utstederselskapet</m0> som du har avtale med.`
- **Aldri oversatt:** `_key`, `_type`, referanser, `actorId`, `fritakId`, `engineTask`, `colorKey`, URL-er, telefonnumre, e-post. Uttrekket bruker en hviteliste over felt, så det er ikke en svarteliste som kan glemme noe.
- **Slug:** oversettes som tekst og normaliseres etterpå (små bokstaver, bindestrek). Kollisjonssjekken i Studio fanger dubletter.

### 3. Kallet

```ts
const response = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 16000,
  output_config: {
    effort: "low",                                   // oversettelse trenger lite resonnering; måles i eval
    format: { type: "json_schema", schema: UNITS_SCHEMA },
  },
  system: [
    { type: "text", text: STYLE_GUIDE },             // stabil: tone, «du»-form, klarspråk, målgruppe
    { type: "text", text: glossaryFor(lang),          // stabil per språk: godkjente termer + «ikke oversett»
      cache_control: { type: "ephemeral", ttl: "1h" } },
  ],
  messages: [{ role: "user", content: JSON.stringify({ target: lang, units }) }],
});
```

- **Prompt caching:** stilguide og ordliste ligger først og er like for alle dokumenter på samme språk. Bare enhetene varierer. Verifiseres med `usage.cache_read_input_tokens > 0` fra kall nummer to.
- **Modell:** `claude-opus-5-5` som standard. Om en billigere modell holder kvaliteten, avgjøres med eval (under), ikke på forhånd.
- **Avslag og avbrudd:** sjekk `stop_reason` før `content` leses. `refusal` eller `max_tokens` gir feil på enheten, aldri et halvt utkast.

### 4. Validering (feil blokkerer, advarsler veileder)

- Alle id-er tilbake, ingen ekstra. Samme sett av `<mN>` og `<keep>`-tagger i samme rekkefølge.
- Ordliste: hver nb-term som finnes i kilden, skal ha godkjent oversettelse i målteksten. Ellers advarsel.
- Lengde: målteksten skal være mellom 0,5× og 2× kilden. Ellers advarsel.

## Utdatert-sporing (E27)

- `translationSource` per målverdi: `{ sourceHash, method: "ai" | "human", model, translatedAt, reviewedBy? }`.
- `sourceHash` = hash av nb-teksten for akkurat den enheten. Når nb endres, er hashen ulik → «Utdatert», felt for felt.
- Manuelt endret oversettelse (`method: "human"`) overskrives aldri av KI uten at redaktøren låser opp.

## I Studio

1. **Dokumenthandling «Oversett med KI»** på dokumenter med nb-innhold. Velg språk → kjører pipelinen → åpner utkastet med endringene markert.
2. **Merke «Utdatert»** på dokumenter der minst én målverdi har gammel `sourceHash`.
3. **Oversettelsessenter** (eget verktøy): matrise dokument × språk × status (mangler / utdatert / KI-utkast / kontrollert), «Oversett manglende», og dekningsrapport for lanseringsinnhold (M6-bevis).
4. **Ordliste og overstyringer** som egne dokumenttyper (`glossaryTerm`, `translationOverride`, PLAN §5.3), redigert av fagfolk.

Kallet går via en server-rute (`/api/translate`), aldri fra nettleseren, så API-nøkkelen ligger bare på serveren. Ruten sjekker at kalleren er en innlogget Studio-bruker med skriverett før den gjør noe.

## Kostnad (overslag, verifiseres med `usage`)

Evalueringscaset i PLAN §5.5 er 30 sider × 4 språk ≈ 0,5 M tegn ≈ 150 k tokens kilde. Per språk ≈ 150 k inn + 170 k ut. Med `claude-opus-5-5` ($4 / $20 per M) blir det ≈ $4 per språk, ≈ $16 for alle fire. Ordlisten caches, og Batch på Anthropic-API halverer prisen. Tallet er et overslag og skal erstattes med målt `usage`.

## Eval før vi stoler på den

Et lite, fast sett: 20 enheter fra ekte innhold (tittel, brødtekst med lenker, liste, juridisk regel, ordliste-tunge setninger) × 4 språk.

- **Deterministisk:** id-er, tagger, ordliste, lengde. Må være 100 %.
- **Vurdert:** en fagperson per språk scorer et utvalg (forståelig, korrekt, riktig tone). Senere kan en modell som dommer gjøre første sortering.
- Kjøres på nytt ved bytte av modell, effort eller leverandør (Foundry).

## Rekkefølge

| # | Oppgave | Ferdig når |
|---|---|---|
| O-1 | `packages/translate`: uttrekk, beskyttelse, validering og innsetting som ren TS, med tester på seed-dataene | Rundtur nb → «falsk oversettelse» → nb gir identisk dokument |
| O-2 | `anthropic`-leverandør + CLI `bun run translate --doc <id> --lang en [--apply]` (tørrkjøring som standard, skriver bare utkast) | Én oppgave og én referanseside oversatt til en i et utkast |
| O-3 | Eval-settet og første måling (kvalitet, `usage`, cache-treff) | Tall i denne filen |
| O-4 | `translationSource` + «Utdatert»-merke | Endret nb gir merke |
| O-5 | Studio-handling «Oversett med KI» via `/api/translate` | Redaktør oversetter uten terminal |
| O-6 | `glossaryTerm` og `translationOverride` + Oversettelsessenter v0 | Dekningsrapport for alle 5 språk |
| O-7 | `foundry`-leverandør bak samme grensesnitt, kjør eval på nytt | Samme eval-resultat via Foundry |

## Åpne spørsmål

- Skal `es`, `de` og `pl` ha en fagperson som kontrollerer, eller holder stikkprøver for prototypen?
- Dokumentnivå-oversettelser (`page`) trenger `translation.metadata` fra document-internationalization. Seeden lager dem ikke ennå.
