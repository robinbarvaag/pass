import type {
  AppliedRule,
  BpsId,
  PassageQuote,
  Place,
  RoutesFixture,
  RuleCode,
  Scenario,
  StationsFixture,
  TripQuote,
} from "@autopass/toll-engine";
import routesJson from "@autopass/toll-engine/fixtures/routes.json";
import stationsJson from "@autopass/toll-engine/fixtures/stations.json";
import {
  Alert,
  FactCard,
  Heading,
  HowWeCalculated,
  Illustration,
  Link,
  Paragraph,
  RouteSketch,
  type TollChip,
  type TollChipTone,
  TollEstimateNote,
  TollPassages,
  TollTotal,
} from "@autopass/ui";
import { type CalculatorStrings, chipText, fuelLabel, kroner } from "./strings";

// Server-only data: the fixtures never reach the browser, and nothing here calls a service.
export const STATIONS = stationsJson as unknown as StationsFixture;
export const ROUTES = routesJson as unknown as RoutesFixture;

const BPS_NAME: Record<BpsId, string> = {
  fjellinjen: "Fjellinjen",
  vegfinans: "Vegfinans",
  ferde: "Ferde",
  vegamot: "Vegamot",
  bpsnord: "Bompengeselskap Nord",
};

const CHIP_TONE: Partial<Record<RuleCode, TollChipTone>> = {
  RUSH_HOUR: "rush",
  ZERO_EMISSION: "saving",
  ZERO_EMISSION_TARIFF: "saving",
  AGREEMENT_DISCOUNT: "saving",
  HOUR_RULE_FREE: "free",
  HOUR_RULE_DIFFERENCE: "free",
  TARIFF_MISSING: "warning",
};

export { placeName } from "./places";

/** «Ferde · Bomringen Bergen»: the company, then the project without the company prefix. */
function operatorOf(p: PassageQuote): string | undefined {
  const { bps, project } = p.station;
  const company = bps ? BPS_NAME[bps] : undefined;
  const short = project
    .replace(/^(Ferde AS|Vegfinans|Vegamot AS|BPS Nord|Fjellinjen AS)\s*[-–:]?\s*/i, "")
    .replace(/^Avdeling:\s*/i, "")
    .replace(/\s*-\s*BPS Nord$/i, "")
    .replace(/\s+AS$/, "")
    .trim();
  const projectName = !short || /^Ukjent/.test(project) || short === company ? undefined : short;
  return [company, projectName].filter(Boolean).join(" · ") || undefined;
}

function chips(s: CalculatorStrings, rules: AppliedRule[]): TollChip[] {
  return rules.flatMap((r) => {
    const label = chipText(s, r);
    return label ? [{ label, tone: CHIP_TONE[r.code] ?? "info" }] : [];
  });
}

function formatDay(s: CalculatorStrings, date: string, time: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  const day = new Intl.DateTimeFormat(s.dateLocale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(d);
  return `${day} ${time}`;
}

export function formatFetchDate(s: CalculatorStrings, iso: string): string {
  return new Intl.DateTimeFormat(s.dateLocale, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

export type ResultProps = {
  s: CalculatorStrings;
  quote: TripQuote;
  from: Place;
  to: Place;
  /** The user's choice decides which price leads; both are always shown. */
  agreement: boolean;
  vehicleLabel: string;
  agreementHref: string;
};

/** The answer: total, savings, route sketch, passages, «Slik regnet vi» and the source. */
export function CalculatorResult({
  s,
  quote,
  from,
  to,
  agreement,
  vehicleLabel,
  agreementHref,
}: ResultProps) {
  const lead: Scenario = agreement ? quote.withAgreement : quote.withoutAgreement;
  const other: Scenario = agreement ? quote.withoutAgreement : quote.withAgreement;
  const n = quote.passages.length;
  const km = new Intl.NumberFormat(s.dateLocale, { maximumFractionDigits: 0 }).format(
    quote.distanceM / 1000,
  );
  const route = ROUTES.routes.find((r) => r.from === from.id && r.to === to.id);
  const heavy = quote.takstgruppe === 2;

  const meta = [
    // With none, the amount label already says so.
    ...(n ? [s.stations(n)] : []),
    s.km(km),
    s.minutes(quote.durationMin),
    `${vehicleLabel} · ${fuelLabel(s, quote.fuel)}`,
    s.departs(formatDay(s, quote.departure.date, quote.departure.time)),
  ];

  return (
    <>
      <TollTotal
        id="resultat"
        eyebrow={s.eyebrow}
        route={s.routeName(from.name, to.name)}
        amount={new Intl.NumberFormat("nb-NO").format(lead.kroner)}
        unit={s.kr}
        amountLabel={
          n === 0 ? s.noStations.label : agreement ? s.withAgreement : s.withoutAgreement
        }
        other={
          n === 0
            ? undefined
            : agreement
              ? s.otherWithout(kroner(s, other.kroner))
              : s.otherWith(kroner(s, other.kroner))
        }
        meta={meta}
      />

      {quote.incomplete ? (
        <Alert data-color="warning">
          <Paragraph>{s.incomplete}</Paragraph>
        </Alert>
      ) : null}

      <div className="pass-toll-overview">
        {route ? (
          <figure className="site-calc__sketch">
            <RouteSketch
              line={route.coordinates}
              stops={quote.passages.map((p) => p.station.position)}
            />
            <figcaption className="ds-sr-only">{s.sketch}</figcaption>
          </figure>
        ) : null}
        {n === 0 ? (
          // The total already says «no toll stations»; the card says what that does not cover.
          <FactCard
            tone="sand"
            eyebrow={s.noStations.eyebrow}
            fact={s.noStations.fact}
            illustration={<Illustration name="bomstasjon" surface="sand" />}
          >
            {s.noStations.text}
          </FactCard>
        ) : quote.savings === 0 ? (
          // Takstgruppe 2 gets no tag discount; without an hour rule to save on, say why.
          <FactCard
            tone="ice"
            eyebrow={s.savings.eyebrow}
            fact={s.savings.heavyFact}
            action={{ href: agreementHref, label: s.savings.action }}
            illustration={<Illustration name="tunge" surface="ice" />}
          >
            {s.savings.heavyText}
          </FactCard>
        ) : (
          <FactCard
            tone="ice"
            eyebrow={s.savings.eyebrow}
            fact={s.savings.fact(kroner(s, quote.savings))}
            action={{ href: agreementHref, label: s.savings.action }}
            illustration={<Illustration name={heavy ? "tunge" : "brikke"} surface="ice" />}
          >
            {s.savings.text(
              kroner(s, quote.withAgreement.kroner),
              kroner(s, quote.withoutAgreement.kroner),
            )}
            {heavy ? ` ${s.savings.heavyHourRule}` : null}
          </FactCard>
        )}
      </div>

      {n ? (
        <section aria-labelledby="passeringer" className="site-calc__passages">
          <Heading level={2} data-size="sm" id="passeringer">
            {s.passages.heading(n)}
          </Heading>
          <TollPassages
            labels={{ at: s.passages.at, rules: s.passages.rules }}
            destination={s.passages.arrive(to.name, quote.arrival.time)}
            passages={quote.passages.map((p) => {
              const mine = agreement ? p.withAgreement : p.withoutAgreement;
              const theirs = agreement ? p.withoutAgreement : p.withAgreement;
              const operator = operatorOf(p);
              return {
                id: p.station.id,
                name: p.station.name,
                time: p.dayOffset ? `${p.passing.time} (${s.passages.nextDay})` : p.passing.time,
                dateTime: `${p.passing.date}T${p.passing.time}`,
                ...(operator ? { operator } : {}),
                price: mine.kroner === null ? s.passages.missing : kroner(s, mine.kroner),
                ...(theirs.kroner !== null && theirs.kroner !== mine.kroner
                  ? { otherPrice: s.passages.other(kroner(s, theirs.kroner), agreement) }
                  : {}),
                chips: chips(s, mine.rules),
              };
            })}
          />
        </section>
      ) : null}

      <HowWeCalculated
        labels={{ summary: s.how.summary, assumption: s.how.assumption, general: s.how.general }}
        groups={[
          { heading: s.how.withAgreement, rules: ruleList(s, quote.withAgreement) },
          { heading: s.how.withoutAgreement, rules: ruleList(s, quote.withoutAgreement) },
        ]}
        general={s.general}
        footer={
          <>
            <p>{s.note.routes}</p>
            <p>
              NVDB: <Link href="https://nvdb.atlas.vegvesen.no">nvdb.atlas.vegvesen.no</Link>
            </p>
          </>
        }
      />

      <TollEstimateNote
        badge={s.note.badge}
        priceDate={s.note.priceDate(formatFetchDate(s, STATIONS.fetchedAt))}
        attribution={<span lang="nb">{STATIONS.attribution}</span>}
      />
    </>
  );
}

function ruleList(s: CalculatorStrings, scenario: Scenario) {
  return scenario.rules.map((r) => ({
    id: r.code,
    text: s.ruleSummary[r.code] ?? r.text,
    assumption: r.assumption,
  }));
}
