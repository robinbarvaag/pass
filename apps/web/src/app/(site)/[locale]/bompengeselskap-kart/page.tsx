import { cachedSanity, PUBLISHED } from "@autopass/cms/live";
import { FLOW_QUERY } from "@autopass/cms/queries";
import regionMap from "@autopass/core/fixtures/region-map.json";
import { type RoutingData, resolveActor } from "@autopass/core/routing";
import {
  Alert,
  Button,
  bpsCompanies,
  groupKommuner,
  Heading,
  KommuneFilter,
  KommuneList,
  Link,
  Paragraph,
  RegionMap,
  type RegionMapCompany,
  type RegionMapKommune,
  RegionMapLayout,
  UNKNOWN_COMPANY,
  type ViewBox,
} from "@autopass/ui";
import type { Metadata } from "next";
import NextLink from "next/link";
import { stegaClean } from "next-sanity";
import { routingDataFor } from "@/flows/routing-data";
import { PARAM, readParams } from "@/flows/state";
import { localePath } from "@/lib/i18n";
import { regionMapStrings } from "./strings";

// «Finn bompengeselskap på kart» (PLAN T-14, K31, §6.6, §6.10): a kommune list grouped by
// company, with a map of Norway beside it. The map is drawn on our server from Kartverket's
// kommune borders (packages/core/fixtures/region-map.json): no base map, no tiles, no scripts,
// nothing sent anywhere. Which company a kommune belongs to is decided by resolveActor, the only
// place routing happens (AGENTS.md). The filter is a GET form, so the page works without
// JavaScript (P5), and like [slug] it blocks instead of streaming.
export const instant = false;

const SLUG = "bompengeselskap-kart";
const QUERY_PARAM = "q";
const COMPANY_PARAM = "selskap";
const LIST_ID = "kommuner";

const ROUTING: RoutingData = routingDataFor(null);

type FixtureKommune = Omit<RegionMapKommune, "bps"> & { bps: string };
const FIXTURE = regionMap as unknown as { viewBox: ViewBox; kommuner: FixtureKommune[] };

/** The company the engine routes a kommune to; «ukjent» when it has none. */
function companyOf(kommunenr: string): string {
  const result = resolveActor({ task: "finn-bps", kommunenr }, ROUTING);
  return result.kind === "actor" && ROUTING.actors[result.actor]?.kind === "bps"
    ? result.actor
    : UNKNOWN_COMPANY;
}

const KOMMUNER: RegionMapKommune[] = FIXTURE.kommuner.map((k) => ({ ...k, bps: companyOf(k.nr) }));

/**
 * One postcode per kommune that the postcode flow resolves to exactly that kommune, so a link
 * from the list lands on «Ditt kort» with «Du er folkeregistrert i <kommune>». Street addresses
 * (G) first, then B and F; never PO boxes.
 */
const POSTCODE_OF: ReadonlyMap<string, string> = (() => {
  const rank = { G: 0, B: 1, F: 2 } as Record<string, number | undefined>;
  const candidates = Object.entries(ROUTING.postcodes)
    .filter(([, p]) => rank[p.category] !== undefined && p.kommuner.length === 1)
    .sort(
      ([a, p], [b, q]) => (rank[p.category] ?? 9) - (rank[q.category] ?? 9) || a.localeCompare(b),
    );
  const out = new Map<string, string>();
  for (const [postcode, entry] of candidates) {
    const [nr] = entry.kommuner;
    if (!nr || out.has(nr)) continue;
    const result = resolveActor({ task: "finn-bps", postcode }, ROUTING);
    if (result.kind === "actor" && result.via?.kommunenr === nr) out.set(nr, postcode);
  }
  return out;
})();

/** «Finn ditt bompengeselskap»: the task's own URL from Sanity, or the nb page. */
async function flowHref(locale: string): Promise<string> {
  try {
    const { data } = await cachedSanity({
      query: FLOW_QUERY,
      params: { lang: locale },
      ...PUBLISHED,
    });
    const task = data?.tasks?.find((t) => stegaClean(t.engineTask) === "finn-bps");
    const slug = stegaClean(task?.slug);
    const lang = stegaClean(task?.language);
    if (slug) return localePath(typeof lang === "string" ? lang : locale, slug);
  } catch {
    // Sanity unreachable: the nb page below still exists.
  }
  return localePath("nb", "finn-bompengeselskap");
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/bompengeselskap-kart">): Promise<Metadata> {
  const { locale } = await params;
  const { s } = regionMapStrings(locale);
  return { title: s.title, description: s.metaDescription };
}

export default async function RegionMapPage({
  params,
  searchParams,
}: PageProps<"/[locale]/bompengeselskap-kart">) {
  const [{ locale }, raw] = await Promise.all([params, searchParams]);
  const { s, lang } = regionMapStrings(locale);
  const base = localePath(locale, SLUG);
  const flow = await flowHref(locale);
  const input = readParams(raw);
  const query = input[QUERY_PARAM] ?? "";

  const companies: RegionMapCompany[] = bpsCompanies().map((c) => ({
    id: c.id,
    name: c.name,
    ...(c.color ? { color: c.color } : {}),
    href: `${base}?${new URLSearchParams({ [COMPANY_PARAM]: c.id })}#${LIST_ID}`,
  }));
  const requested = input[COMPANY_PARAM];
  const active = query ? undefined : companies.find((c) => c.id === requested);

  const hrefOf = (k: RegionMapKommune) => {
    const postcode = POSTCODE_OF.get(k.nr);
    return postcode ? `${flow}?${new URLSearchParams({ [PARAM.postcode]: postcode })}` : flow;
  };
  const grouped = groupKommuner({
    kommuner: KOMMUNER,
    companies,
    hrefOf,
    query,
    activeCompany: active?.id,
    locale,
  });
  const activeTotal = active ? KOMMUNER.filter((k) => k.bps === active.id).length : 0;

  // No hits says so in the alert below; a status line as well would be said twice.
  const status = query
    ? grouped.shown > 0
      ? s.status(grouped.shown, grouped.query)
      : null
    : active
      ? s.companyStatus(active.name, activeTotal)
      : null;

  return (
    <div className="pass-container pass-region-map-page" lang={lang}>
      <RegionMapLayout
        head={
          <>
            <p className="pass-flow-eyebrow">{s.eyebrow}</p>
            <Heading level={1} data-size="xl" className="pass-page-title">
              {s.title}
            </Heading>
            <Paragraph data-size="lg">{s.intro}</Paragraph>
            <div>
              <Button asChild variant="secondary">
                <NextLink href={flow} prefetch={false}>
                  {s.postcode}
                </NextLink>
              </Button>
            </div>
          </>
        }
        list={
          <section className="pass-region-map-page__list" aria-labelledby={LIST_ID}>
            <Heading level={2} data-size="sm" id={LIST_ID} tabIndex={-1}>
              {s.listHeading}
            </Heading>
            <KommuneFilter
              action={`${base}#${LIST_ID}`}
              name={QUERY_PARAM}
              value={query}
              label={s.filterLabel}
              hint={s.filterHint}
              submit={s.filterSubmit}
              clear={query || active ? { href: base, label: s.showAll } : undefined}
            />
            {status ? <Paragraph data-size="sm">{status}</Paragraph> : null}
            {grouped.shown === 0 && query ? (
              <Alert data-color="info">
                <Heading level={3} data-size="xs">
                  {s.noHits(grouped.query)}
                </Heading>
                <Paragraph>{s.noHitsText}</Paragraph>
                <Paragraph>
                  <Link asChild>
                    <NextLink href={flow} prefetch={false}>
                      {s.postcode}
                    </NextLink>
                  </Link>
                </Paragraph>
              </Alert>
            ) : (
              <KommuneList groups={grouped.groups} labels={s.list} />
            )}
          </section>
        }
        map={
          <RegionMap
            viewBox={FIXTURE.viewBox}
            kommuner={KOMMUNER}
            companies={companies}
            activeCompany={active?.id}
            selected={grouped.selected?.nr}
            labels={s.map}
            caption={
              <>
                <p>{s.attribution}</p>
                <p>{s.demo}</p>
              </>
            }
          />
        }
      />
    </div>
  );
}
