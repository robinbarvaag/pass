import "@/styles/calculator-web.css";
import { cachedSanity, PUBLISHED } from "@autopass/cms/live";
import { FLOW_QUERY } from "@autopass/cms/queries";
import { findPlace, findRoute, quoteTrip } from "@autopass/toll-engine";
import {
  Alert,
  Heading,
  Illustration,
  Link,
  Paragraph,
  PrivacyNote,
  TollCalculatorErrors,
  TollCalculatorForm,
  TollCalculatorLayout,
  type TollPlaceOption,
} from "@autopass/ui";
import type { Metadata } from "next";
import NextLink from "next/link";
import { connection } from "next/server";
import { stegaClean } from "next-sanity";
import type { ReactNode } from "react";
import {
  CALC_PARAM,
  calcHref,
  defaultDeparture,
  readCalcParams,
  validateCalc,
} from "@/calculator/params";
import { CalculatorResult, placeName, ROUTES, STATIONS } from "@/calculator/result";
import { calculatorStrings } from "@/calculator/strings";
import { errorTitle } from "@/flows/strings";
import { localePath } from "@/lib/i18n";

// The answer must arrive as plain HTML so the GET form works without JavaScript (P5), like the
// wizards in [slug]. The calculation runs here, on our server, from fixtures: the user's from/to
// never leaves it and no external service is called (AGENTS.md, PLAN §6.8 and §6.10).
export const instant = false;

const SLUG = "bompengekalkulator";
const FORM_ID = "kalkulator";

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/[locale]/bompengekalkulator">): Promise<Metadata> {
  const [{ locale }, raw] = await Promise.all([params, searchParams]);
  const { s } = calculatorStrings(locale);
  // «Feil: » first when the form came back with an error, as in the wizards (WCAG 3.3.1). The
  // date fallback only has to be valid here; the page itself uses today's date.
  const input = readCalcParams(raw, { date: "2000-01-01", time: "07:30" });
  const known = (id: string) => Boolean(findPlace(ROUTES, id));
  const failed = input.submitted && Object.keys(validateCalc(input.values, known)).length > 0;
  return {
    title: failed ? errorTitle(s.title, locale) : s.title,
    description: s.metaDescription,
  };
}

/** J5 «Skaff brikke og avtale»: the task's own URL from Sanity, or the nb page. */
async function agreementHref(locale: string): Promise<string> {
  try {
    const { data } = await cachedSanity({
      query: FLOW_QUERY,
      params: { lang: locale },
      ...PUBLISHED,
    });
    const task = data?.tasks?.find((t) => stegaClean(t.engineTask) === "brikke");
    const slug = stegaClean(task?.slug);
    const lang = stegaClean(task?.language);
    if (slug) return localePath(typeof lang === "string" ? lang : locale, slug);
  } catch {
    // Sanity unreachable: the nb page below still exists.
  }
  return localePath("nb", "brikke-og-avtale");
}

const EXAMPLES: [string, string][] = [
  ["bergen-lufthavn", "bergen-sentrum"],
  ["oslo-sentrum", "oslo-lufthavn"],
  ["hamar", "lillehammer"],
  ["sandnes", "stavanger"],
];

export default async function CalculatorPage({
  params,
  searchParams,
}: PageProps<"/[locale]/bompengekalkulator">) {
  const [{ locale }, raw] = await Promise.all([params, searchParams]);
  // Today's date is the default departure, so the page renders per request.
  await connection();
  const { s, lang } = calculatorStrings(locale);
  const base = localePath(locale, SLUG);
  const input = readCalcParams(raw, defaultDeparture());
  const { values } = input;

  const places: TollPlaceOption[] = ROUTES.places.map((p) => ({
    value: p.id,
    label: p.name,
    group: p.area,
  }));
  const known = (id: string) => Boolean(findPlace(ROUTES, id));
  const errorKeys = input.submitted ? validateCalc(values, known) : {};
  const errors = Object.fromEntries(
    Object.entries(errorKeys).map(([field, key]) => [field, s.errors[key]]),
  );
  const valid = input.submitted && Object.keys(errors).length === 0;

  const from = findPlace(ROUTES, values.from);
  const to = findPlace(ROUTES, values.to);
  const route = valid ? findRoute(ROUTES, values.from, values.to) : undefined;
  const quote =
    route && from && to
      ? quoteTrip({
          route,
          stations: STATIONS.stations,
          trip: {
            departure: { date: values.date, time: values.time },
            vehicle: input.vehicle,
            fuel: input.fuel,
          },
        })
      : undefined;
  const vehicleLabel = s.vehicles.find((v) => v.value === input.vehicle)?.label ?? input.vehicle;
  const tryHref = (a: string, b: string) =>
    calcHref(base, { ...values, from: a, to: b, agreement: values.agreement });

  let result: ReactNode = null;
  if (input.submitted && !valid) {
    result = (
      <TollCalculatorErrors
        id="resultat"
        idPrefix={FORM_ID}
        errors={errors}
        heading={s.form.errorSummary}
      />
    );
  } else if (quote && from && to) {
    result = (
      <CalculatorResult
        s={s}
        quote={quote}
        from={from}
        to={to}
        agreement={values.agreement}
        vehicleLabel={vehicleLabel}
        agreementHref={await agreementHref(locale)}
      />
    );
  } else if (valid && from && to) {
    // A real pair the prototype has no route for: say so, and offer the ones it has.
    const fromHere = ROUTES.routes.filter((r) => r.from === from.id);
    const list = fromHere.length ? fromHere : ROUTES.routes;
    result = (
      <Alert data-color="info" id="resultat" tabIndex={-1}>
        <Heading level={2} data-size="xs">
          {s.unsupported.title}
        </Heading>
        <Paragraph>{s.unsupported.text(from.name, to.name)}</Paragraph>
        <Paragraph>
          {fromHere.length ? s.unsupported.listHeading(from.name) : s.unsupported.allHeading}
        </Paragraph>
        <ul className="site-calc__routes">
          {list.map((r) => (
            <li key={`${r.from}-${r.to}`}>
              <Link asChild>
                <NextLink href={tryHref(r.from, r.to)} prefetch={false}>
                  {s.routeName(placeName(r.from), placeName(r.to))}
                </NextLink>
              </Link>
            </li>
          ))}
        </ul>
      </Alert>
    );
  }

  return (
    <div className="pass-container site-calc" lang={lang}>
      <TollCalculatorLayout
        head={
          <>
            <p className="pass-flow-eyebrow">{s.prototype}</p>
            <Heading level={1} data-size="xl" className="pass-page-title">
              {s.title}
            </Heading>
            <Paragraph data-size="lg">{s.intro}</Paragraph>
          </>
        }
        form={
          <TollCalculatorForm
            idPrefix={FORM_ID}
            action={`${base}#resultat`}
            places={places}
            values={values}
            errors={errors}
            vehicles={s.vehicles}
            fuels={s.fuels}
            labels={s.form}
            names={CALC_PARAM}
            footer={<PrivacyNote>{s.privacy}</PrivacyNote>}
          />
        }
        result={result}
        placeholder={
          <section className="pass-calc-empty" aria-labelledby="calc-empty">
            <Illustration name="bomstasjon" surface="ice" />
            <Heading level={2} data-size="xs" id="calc-empty">
              {s.placeholder.heading}
            </Heading>
            <p>{s.placeholder.text}</p>
            <ul className="site-calc__routes">
              {EXAMPLES.map(([a, b]) => (
                <li key={`${a}-${b}`}>
                  <Link asChild>
                    <NextLink href={tryHref(a, b)} prefetch={false}>
                      {s.routeName(placeName(a), placeName(b))}
                    </NextLink>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        }
      />
    </div>
  );
}
