# ADR 0015: Statisk CSP uten nonce, med `'unsafe-inline'` for skript

**Status:** Vedtatt 2026-12-02 (prototype). Revurderes når Next støtter hasher for inline RSC-skript.

## Kontekst
K22 krever høy sikkerhet og innebygd personvern. PLAN §3.8 vil ha en statisk header-CSP for de offentlige rutene, en spike på `experimental.sri` og `script-src 'self' 'unsafe-inline'` som fallback. Nettstedet bruker `cacheComponents` (PPR), så sidene er statiske skall som caches.

Vurderte alternativer:
- **Nonce-CSP** (via `proxy.ts`): krever dynamisk rendering av hver side. Next-dokumentasjonen sier at PPR er inkompatibel med nonce, fordi det statiske skallet ikke får nonce. Valgt bort, som i planen.
- **`experimental.sri`**: setter bare `integrity` på eksterne `<script src>`-filer fra `_next/static`. Det gjør ikke inline-skriptene lovlige. Next legger RSC-payloaden i inline `<script>self.__next_f.push(...)</script>`. Innholdet varierer per side og per innholdsendring, så det kan ikke stå som faste hasher i en statisk header. SRI alene gir derfor ingen strengere `script-src`. Det er heller ikke aktivert, fordi eksterne skript allerede er begrenset til `'self'`.
- **`'unsafe-inline'` i `script-src`** sammen med en ellers streng policy: valgt.

## Beslutning
Policyen settes i `apps/web/next.config.ts` (`headers()`):
- **Nettsted (alt utenfor `/studio`):** `default-src 'self'`, `script-src 'self' 'unsafe-inline'` (+ `'unsafe-eval'` bare i utvikling, som React krever), `style-src 'self' 'unsafe-inline'`, `img-src 'self' data: https://cdn.sanity.io`, `font-src 'self'`, `connect-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'self'` og `upgrade-insecure-requests` i produksjon. Ingen tredjepartsskript (§6.10).
- **Draft mode:** en egen header-regel med `has: cookie __prerender_bypass` erstatter policyen. `connect-src` får `https://<projectId>.api.sanity.io`, `https://<projectId>.apicdn.sanity.io` og `wss://<projectId>.api.sanity.io` for SanityLive og Visual Editing. `frame-ancestors` får også `https://*.sanity.io`, fordi Studio kan ligge i sanity.io, og `frame-ancestors` sjekker alle forfedre. Prosjekt-id-en leses fra miljøet når konfigurasjonen lastes. Offentlige besøkende kobler seg aldri til Sanity.
- **`/studio`:** beholder sin egen regel (`frame-ancestors 'self' https://*.sanity.io`) og får ikke nettstedets CSP eller COOP.
- **Andre headere:** `Cross-Origin-Opener-Policy: same-origin` (nettsted), `Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()` og HSTS (`max-age=63072000; includeSubDomains; preload`, bare i produksjon) på alle ruter. `X-Frame-Options` trengs ikke ved siden av `frame-ancestors`.

## Avvik fra planen
- **`geolocation=()` og ikke `(self)`:** «Bruk min posisjon» (§3.8) er ikke bygget. Når den kommer, endres verdien til `geolocation=(self)`.
- **`browsing-topics=()` og ikke `interest-cohort=()`:** Chrome kjenner ikke lenger igjen `interest-cohort` (FLoC) og logger en feil for hver side. `browsing-topics` er etterfølgeren.
- **Trusted Types** er ikke slått på. React og Next sine utviklingsverktøy bruker DOM-sinks som ikke er tilpasset. Det testes som `Content-Security-Policy-Report-Only` når vi har et rapportendepunkt.

## Konsekvenser
- Statisk rendering, PPR og CDN-cache beholdes.
- `'unsafe-inline'` gjør CSP svakere mot XSS. Det veies opp av at nettstedet ikke har brukerinnhold som rendres som HTML, at React escaper all tekst, og av `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` og `connect-src 'self'`. Den siste hindrer at data sendes ut selv om et skript skulle bli injisert.
- **Neste steg:** følg Next sin støtte for hasher eller nonce i statiske skall. Bytt til `'strict-dynamic'` med hasher eller nonce når det kan gjøres uten å forlate cachearkitekturen. Sjekkes i den halvårlige helsesjekken (S06).
