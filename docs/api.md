# Åpent API for autopass.no (K19)

Et offentlig, skrivebeskyttet API for oppgavene, selskapene, rutingmotoren og bompengekalkulatoren. Det oppfyller K19 («åpne, dokumenterte API-er, headless») og gjør K35 (fremtidig selvbetjening) mulig. Se PLAN §3.9.

- **Beskrivelse:** OpenAPI 3.1 på [`/api/v1/openapi.json`](http://localhost:3000/api/v1/openapi.json). Den bygges av de samme konstantene som handlerne validerer med, så lister over gyldige verdier (oppgaver, steder, kjøretøy) ikke kan skli fra koden.
- **Kode:** `apps/web/src/app/api/v1/**` (handlere) og `apps/web/src/lib/public-api/**` (validering, formatering av svar og OpenAPI).
- **Tester:** `apps/web/test/public-api*.test.ts` (enhet) og `apps/web/e2e/public-api.spec.ts` (mot kjørende nettsted).

## Prinsipper

- **Bare GET.** Andre metoder gir 405. `OPTIONS` svarer på CORS-forhåndssjekk.
- **Bare publisert innhold.** Handlerne leser Sanity med `PUBLISHED` (perspektiv `published`, uten stega) gjennom `cachedSanity`, samme hurtigbuffer og samme `sanity-content`-tagg som resten av nettstedet. Publisering fornyer svarene (via `/api/revalidate`).
- **Ingen nøkler eller tokens** i svar eller i kall. Lese-tokenet blir på serveren.
- **Ingen informasjonskapsler, ingen sporing og ingen personopplysninger.** API-et leser ikke og setter ikke informasjonskapsler, sender aldri `Access-Control-Allow-Credentials`, og lagrer ikke hva som spørres etter. Det finnes ingen opplysninger om bilister å vise; selskapene er virksomheter.
- **CORS:** `Access-Control-Allow-Origin: *` for alle svar, også feil.
- **Samme motor som nettstedet.** `/route` kjører `walk()` fra veiviserne, som igjen bruker `resolveActor` i `@autopass/core/routing` (eneste vei til riktig selskap, AGENTS.md). `/toll-estimate` kjører `quoteTrip` i `@autopass/toll-engine` på kalkulatorens egne data. Ingen eksisterende bompenge-API brukes.
- **Parameternavn som på nettstedet.** `/route` bruker veiviserens navn (`postnummer`, `kommune`, `avsender` …), og `/toll-estimate` kalkulatorens (`fra`, `til`, `dato` …). En adresse fra nettstedet kan dermed oversettes direkte til et API-kall.
- **Streng validering.** Ukjente, gjentatte og tomme parametere er feil, så en skrivefeil (`postnr`) blir meldt i stedet for å bli oversett. Verdier er høyst 64 tegn.
- **Tekster:** feltnavn er på engelsk; tekster fra innholdet kommer på språket i `lang` med bokmål som reserve (`titleLang` sier hvilket). Feilmeldinger, regeltekster fra kalkulatoren og merknader er på bokmål.

## Endepunkter

| Endepunkt | Hva | Parametere |
|---|---|---|
| `GET /api/v1/tasks` | Oppgavene, i redaksjonens rekkefølge, med sti til oppgavens side. `routeTask` sier hvilke som kan besvares med `/route`. | `lang` (nb, en, es, de, pl; standard nb) |
| `GET /api/v1/actors` | Bompengeselskap, utstedere, Epass24 og myndigheter med offentlig kontaktinformasjon og lenke per formål (overleveringer, med «Dette trenger du»). | `lang` |
| `GET /api/v1/route` | Hvem kan hjelpe? Svarer med et selskap (`actor`), et valg mellom utstedere (`choose`), neste spørsmål (`ask`) eller ingen (`none`). | `task` (påkrevd), `lang`, `postnummer`, `kommune`, `avsender`, `avtale`, `utsteder`, `bomstasjon`, `fritak`, `kjoretoy`, `tung` |
| `GET /api/v1/toll-estimate` | Bompengeestimat med og uten avtale for en eksempelrute. | `fra`, `til` (påkrevd), `dato` (standard i dag), `tid` (standard 07:30), `kjoretoy`, `drivstoff` |
| `GET /api/v1/openapi.json` | OpenAPI 3.1-beskrivelsen. | – |

### Eksempler

```sh
curl "http://localhost:3000/api/v1/tasks?lang=en"
curl "http://localhost:3000/api/v1/route?task=finn-bps&postnummer=5003"
curl "http://localhost:3000/api/v1/route?task=fritak&fritak=forflytningshemmet&postnummer=0150"
curl "http://localhost:3000/api/v1/toll-estimate?fra=bergen-lufthavn&til=bergen-sentrum&dato=2026-12-07&tid=07:45"
```

`/route` er en samtale uten tilstand: mangler et svar, kommer `result.kind = "ask"` med `parameter` og `options`. Legg svaret til i neste kall. `answers` viser svarene motoren faktisk brukte; parametere den ikke spurte om, ignoreres. Et svar motoren ikke godtar (for eksempel en utsteder som ikke er en utsteder) gir 400 med gyldige verdier.

`action` i et `actor`-svar er lenken kortet «Ditt kort» på nettstedet viser for oppgaven: selskapets lenke for akkurat dette formålet (fritakstypen først), ellers kontaktlenken, ellers nettsiden.

## Feil

Feil er `application/problem+json` etter RFC 9457:

```json
{
  "type": "urn:autopass:problem:invalid-parameter",
  "title": "Ugyldig forespørsel",
  "status": 400,
  "detail": "Én eller flere parametere mangler eller er ugyldige. Se errors.",
  "instance": "/api/v1/route",
  "errors": [{ "parameter": "postnr", "detail": "Ukjent parameter." }]
}
```

| `type` | Status | Når |
|---|---|---|
| `urn:autopass:problem:invalid-parameter` | 400 | Ukjent, gjentatt, tom eller ugyldig parameter, en påkrevd mangler, eller motoren godtok ikke svaret. `errors` har én linje per parameter. |
| `urn:autopass:problem:unsupported-route` | 400 | `/toll-estimate` for et par uten eksempelrute. `supportedRoutes` lister parene som finnes. |
| `urn:autopass:problem:content-unavailable` | 503 | Innholdet kunne ikke hentes fra Sanity. |

## Eksempeldata og lisens

- **Ruting:** postnummer, kommuner og bomstasjoner kommer fra demodataene i `packages/core/fixtures/demo-routing.json` (Bring-postnummer og en forenklet tildeling til selskap), med fritakstyper og prosjekter fra Sanity lagt over, som på nettstedet. Hvert svar har `notice` som sier dette.
- **Kalkulator:** rutene er eksempelruter beregnet én gang offline (OSRM-demo, OpenStreetMap, ODbL 1.0), og takstene er hentet fra NVDB. Svaret har `source.label = "Eksempeldata"`, en merknad om at prisen er et estimat, og kilde og lisens for begge datasett.
- **NVDB-navngivelse (NLOD 2.0):** den som viser takstene videre, skal vise teksten i `source.stations.attribution`: «Inneholder data under norsk lisens for offentlige data (NLOD) gjort tilgjengelig av Statens vegvesen».

## Hurtigbuffer

- Innhold (`/tasks`, `/actors`, `/route`): `Cache-Control: public, max-age=60, stale-while-revalidate=300`. Serverens egen buffer fornyes straks ved publisering.
- `/toll-estimate` med `dato`: `public, max-age=3600` (avhenger bare av dataene). Uten `dato` avhenger svaret av dagens dato: `public, max-age=300`.
- `/openapi.json`: `public, max-age=3600`. Feil: `no-store`.

## Tilgang mens prototypen er privat

Passordporten i `apps/web/src/proxy.ts` dekker også `/api/*`. Mens prototypen er privat, ligger API-et derfor bak samme Basic-autentisering som nettstedet, og et kall uten passord får 401. Det er ønsket for prototypen. Når nettstedet åpnes, er API-et åpent uten nøkkel.

## Utenfor omfang

- **Grense for antall kall:** gjøres ikke i appen. I produksjon settes den i brannmuren foran (WAF-rate limit, PLAN §5.8), på samme måte som for `/api/chat` og `/api/toll`.
- **Skriving:** API-et er bare for lesing. Innhold endres i Studio. Skrivende integrasjoner (saksbehandling) går gjennom `CaseSystemAdapter` (PLAN §3.9, K25).
- **Versjonering:** brytende endringer gir `/api/v2`. `/api/v1` beholdes til brukerne er flyttet.
