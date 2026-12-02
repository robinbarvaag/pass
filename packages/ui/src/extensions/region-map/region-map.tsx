// DSA-003 (packages/ui/docs/avvik/DSA-003-region-map.md): Designsystemet has no map. The map is
// an inline SVG drawn from Kartverket's kommune borders (no base map, no tiles, no scripts), and
// it is only ever a second way in: the kommune list beside it is the primary path (PLAN §6.6).
// Everything here renders on the server and works without JavaScript; hover and focus effects
// are CSS (region-map.css).
import {
  Button,
  Details,
  DetailsContent,
  DetailsSummary,
  Field,
  FieldDescription,
  Input,
  Label,
  Link,
} from "@digdir/designsystemet-react";
import type { Color } from "@digdir/designsystemet-react/colors";
import type { CSSProperties, ReactNode } from "react";

/** One kommune as drawn. Coordinates are SVG units (1 unit = 1 km, EPSG:25833, y down). */
export type RegionMapKommune = {
  nr: string;
  /** Norwegian name, disambiguated with the county where two kommuner share it. */
  name: string;
  /** Official Sámi name, when the kommune has one. */
  official?: string;
  /** BCP 47 code of `official`: se, sma or smj. */
  officialLang?: string;
  /** Company id: a BPS colour key, or «ukjent» when routing has no company for it. */
  bps: string;
  /** A point well inside the kommune, for the «selected» dot. */
  c: readonly [number, number];
  /** Bounding box [x0, y0, x1, y1]. */
  b: readonly [number, number, number, number];
  /** SVG path data. */
  d: string;
};

export type RegionMapCompany = {
  id: string;
  name: string;
  color?: Color;
  /** Where the region link goes, e.g. the list filtered to this company. */
  href: string;
};

export type ViewBox = readonly [number, number, number, number];

export type RegionMapLabels = {
  /** Accessible name of the map. */
  map: string;
  /** Heading above the legend. */
  legend: string;
  /** Name of a region link. */
  region: (company: string, count: number) => string;
  /** Count after a company in the legend. */
  count: (count: number) => string;
  /** Legend entry for kommuner without a company. */
  unknown: string;
};

const nb: RegionMapLabels = {
  map: "Kart over Norge med de fem bompengeselskapene",
  legend: "Bompengeselskaper",
  region: (company, count) =>
    count === 1 ? `${company}: vis kommunen` : `${company}: vis de ${count} kommunene`,
  count: (count) => (count === 1 ? "1 kommune" : `${count} kommuner`),
  unknown: "Ikke plassert",
};

export const UNKNOWN_COMPANY = "ukjent";

export type RegionMapProps = {
  viewBox: ViewBox;
  kommuner: readonly RegionMapKommune[];
  /** The five companies, in legend order. Kommuner whose `bps` is not listed are drawn neutral. */
  companies: readonly RegionMapCompany[];
  /** The company whose region is shown: the map zooms to it and dims the others. */
  activeCompany?: string | undefined;
  /** Kommune number marked with the AutoPASS dot. */
  selected?: string | undefined;
  /** Attribution and notes under the legend, e.g. «© Kartverket». */
  caption?: ReactNode;
  labels?: Partial<RegionMapLabels>;
  /** Prefix for the region links' title ids; unique per page. */
  idPrefix?: string;
  className?: string;
};

/**
 * The part of the map to show: the whole country, or the active company's kommuner with some
 * air around them. Always the full map's aspect ratio, so the figure does not jump in height
 * and the pin over the dot can be placed in percent.
 */
export function zoomBox(
  viewBox: ViewBox,
  kommuner: readonly RegionMapKommune[],
  company?: string,
): ViewBox {
  const own = company ? kommuner.filter((k) => k.bps === company) : [];
  if (!own.length) return viewBox;
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { b } of own) {
    x0 = Math.min(x0, b[0]);
    y0 = Math.min(y0, b[1]);
    x1 = Math.max(x1, b[2]);
    y1 = Math.max(y1, b[3]);
  }
  const ratio = viewBox[2] / viewBox[3];
  const pad = Math.max(x1 - x0, y1 - y0) * 0.12;
  // Never closer than a quarter of the country: a one-kommune region still shows where it is.
  let w = Math.max(x1 - x0 + 2 * pad, viewBox[2] / 4);
  let h = Math.max(y1 - y0 + 2 * pad, viewBox[3] / 4);
  if (w / h > ratio) h = w / ratio;
  else w = h * ratio;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  return [Math.round(cx - w / 2), Math.round(cy - h / 2), Math.round(w), Math.round(h)];
}

// The logo's signal: a dot with three quarter arcs on its lower left, «full signal» found.
function SignalDot({ at, box }: { at: readonly [number, number]; box: ViewBox }) {
  const u = box[2] / 100;
  const [x, y] = at;
  const arc = (r: number) => `M${x - r} ${y}A${r} ${r} 0 0 0 ${x} ${y + r}`;
  const arcs = [3.2, 5, 6.8].map((r) => arc(r * u));
  return (
    <g className="pass-region-map__dot" style={{ "--u": u } as CSSProperties}>
      {arcs.map((d) => (
        <path key={`halo-${d}`} className="pass-region-map__arc-halo" d={d} />
      ))}
      {arcs.map((d) => (
        <path key={d} className="pass-region-map__arc" d={d} />
      ))}
      <circle className="pass-region-map__dot-halo" cx={x} cy={y} r={1.9 * u} />
      <circle className="pass-region-map__dot-core" cx={x} cy={y} r={1.3 * u} />
    </g>
  );
}

// «Kart uten grunnkart»: five company regions, each one link, with a text legend so colour is
// never the only cue (WCAG 1.4.1). The kommune paths inside a link are not focusable.
export function RegionMap({
  viewBox,
  kommuner,
  companies,
  activeCompany,
  selected,
  caption,
  labels,
  idPrefix = "region-map",
  className,
}: RegionMapProps) {
  const t = { ...nb, ...labels };
  const known = new Set(companies.map((c) => c.id));
  const active = activeCompany && known.has(activeCompany) ? activeCompany : undefined;
  const box = zoomBox(viewBox, kommuner, active);
  const pick = selected ? kommuners(kommuner).get(selected) : undefined;
  const unknown = kommuner.filter((k) => !known.has(k.bps));
  const classes = ["pass-region-map", className].filter(Boolean).join(" ");

  const percent = (at: readonly [number, number]) => ({
    x: ((at[0] - box[0]) / box[2]) * 100,
    y: ((at[1] - box[1]) / box[3]) * 100,
  });
  const pin = pick ? percent(pick.c) : undefined;
  // Company names on the map, so a region is never told by colour alone. A found kommune's
  // name takes over; a chosen company keeps only its own name.
  const names = pick
    ? []
    : companies.flatMap((company) => {
        if (active && active !== company.id) return [];
        const own = kommuner.filter((k) => k.bps === company.id);
        const at = regionAnchor(own);
        if (!at) return [];
        const { x, y } = percent(at);
        if (x < 0 || x > 100 || y < 0 || y > 100) return [];
        return [{ company, x, y, small: own.length <= 3 }];
      });

  return (
    <figure className={classes} data-active={active ? "" : undefined}>
      <div className="pass-region-map__canvas">
        <div
          className="pass-region-map__stage"
          style={{ "--pass-map-ratio": `${viewBox[2]} / ${viewBox[3]}` } as CSSProperties}
        >
          <svg
            className="pass-region-map__svg"
            viewBox={box.join(" ")}
            preserveAspectRatio="xMidYMid meet"
            aria-label={t.map}
          >
            {unknown.length ? (
              <g className="pass-region-map__unknown">
                {unknown.map((k) => (
                  <path key={k.nr} className="pass-region-map__kommune" d={k.d} />
                ))}
              </g>
            ) : null}
            {companies.map((company) => {
              const own = kommuner.filter((k) => k.bps === company.id);
              if (!own.length) return null;
              const isActive = active === company.id;
              return (
                <a
                  key={company.id}
                  className="pass-region-map__region"
                  href={company.href}
                  aria-labelledby={`${idPrefix}-${company.id}`}
                  aria-current={isActive ? "true" : undefined}
                  data-color={company.color}
                  data-dimmed={active && !isActive ? "" : undefined}
                >
                  {/* Names the link and is the tooltip on hover. */}
                  <title id={`${idPrefix}-${company.id}`}>
                    {t.region(company.name, own.length)}
                  </title>
                  {own.map((k) => (
                    <path
                      key={k.nr}
                      className="pass-region-map__kommune"
                      d={k.d}
                      data-selected={k.nr === selected ? "" : undefined}
                    />
                  ))}
                </a>
              );
            })}
            {pick ? <SignalDot at={pick.c} box={box} /> : null}
          </svg>
          {pick && pin ? (
            <span
              className="pass-region-map__pin"
              aria-hidden="true"
              data-side={pin.x > 62 ? "start" : "end"}
              style={{ "--x": `${pin.x}%`, "--y": `${pin.y}%` } as CSSProperties}
            >
              {pick.name}
            </span>
          ) : null}
          {names.map(({ company, x, y, small }) => (
            <span
              key={company.id}
              className="pass-region-map__label"
              aria-hidden="true"
              data-small={small ? "" : undefined}
              style={{ "--x": `${x}%`, "--y": `${y}%` } as CSSProperties}
            >
              {company.name}
            </span>
          ))}
        </div>
      </div>
      <figcaption className="pass-region-map__caption">
        <p className="pass-region-map__legend-title">{t.legend}</p>
        <ul className="pass-region-map__legend">
          {companies.map((company) => {
            const count = kommuner.filter((k) => k.bps === company.id).length;
            return (
              <li key={company.id} data-active={active === company.id ? "" : undefined}>
                <span
                  className="pass-region-map__swatch"
                  data-color={company.color}
                  aria-hidden="true"
                />
                <span className="pass-region-map__legend-name">{company.name}</span>
                <span className="pass-region-map__legend-count">{t.count(count)}</span>
              </li>
            );
          })}
          {unknown.length ? (
            <li>
              <span className="pass-region-map__swatch" data-unknown="" aria-hidden="true" />
              <span className="pass-region-map__legend-name">{t.unknown}</span>
              <span className="pass-region-map__legend-count">{t.count(unknown.length)}</span>
            </li>
          ) : null}
        </ul>
        {caption ? <div className="pass-region-map__note">{caption}</div> : null}
      </figcaption>
    </figure>
  );
}

/**
 * Where a company's name goes: the kommune centre nearest the region's area-weighted middle,
 * so the label always sits on the region, even when it is long and bent like the north.
 */
export function regionAnchor(
  own: readonly RegionMapKommune[],
): readonly [number, number] | undefined {
  if (!own.length) return undefined;
  let sx = 0;
  let sy = 0;
  let sw = 0;
  for (const k of own) {
    const w = Math.max(1, (k.b[2] - k.b[0]) * (k.b[3] - k.b[1]));
    sx += k.c[0] * w;
    sy += k.c[1] * w;
    sw += w;
  }
  const mx = sx / sw;
  const my = sy / sw;
  let best = own[0] as RegionMapKommune;
  let bestD = Infinity;
  for (const k of own) {
    const d = (k.c[0] - mx) ** 2 + (k.c[1] - my) ** 2;
    if (d < bestD) {
      bestD = d;
      best = k;
    }
  }
  return best.c;
}

function kommuners(list: readonly RegionMapKommune[]): Map<string, RegionMapKommune> {
  return new Map(list.map((k) => [k.nr, k]));
}

// ---------- The list: the primary path ----------

/** Lower case, «æøå» spelled out and accents dropped, so «Baerum», «bærum» and «BÆRUM» match. */
export function normalizeKommuneQuery(value: string): string {
  return value
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .replace(/å/g, "a")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export type KommuneListItem = {
  nr: string;
  name: string;
  official?: string | undefined;
  officialLang?: string | undefined;
  href: string;
};

export type KommuneListGroup = {
  id: string;
  name: string;
  color?: Color | undefined;
  /** Kommuner shown, after the filter. */
  items: KommuneListItem[];
  /** All the company's kommuner, before the filter. */
  total: number;
  open: boolean;
};

export type GroupKommunerInput = {
  kommuner: readonly RegionMapKommune[];
  companies: readonly RegionMapCompany[];
  /** Link to «Ditt kort» for a kommune. */
  hrefOf: (kommune: RegionMapKommune) => string;
  query?: string | undefined;
  activeCompany?: string | undefined;
  /** Collation locale for sorting names. */
  locale?: string;
};

export type GroupedKommuner = {
  groups: KommuneListGroup[];
  /** Number of kommuner shown. */
  shown: number;
  /** The one kommune the query points at: an exact name or number, or the only match. */
  selected?: RegionMapKommune;
  query: string;
};

/**
 * Kommuner grouped by company in legend order, filtered by name, Sámi name or number. A group
 * is open when the filter or the active company points at it. Kommuner without a company are
 * left out: the list only offers answers the engine can give.
 */
export function groupKommuner({
  kommuner,
  companies,
  hrefOf,
  query = "",
  activeCompany,
  locale = "nb",
}: GroupKommunerInput): GroupedKommuner {
  const q = normalizeKommuneQuery(query);
  const matches = (k: RegionMapKommune) =>
    !q ||
    k.nr === q ||
    normalizeKommuneQuery(k.name).includes(q) ||
    (k.official ? normalizeKommuneQuery(k.official).includes(q) : false);
  const collator = new Intl.Collator(locale);

  const groups: KommuneListGroup[] = companies.map((company) => {
    const own = kommuner.filter((k) => k.bps === company.id);
    const items = own
      .filter(matches)
      .sort((a, b) => collator.compare(a.name, b.name))
      .map((k) => ({
        nr: k.nr,
        name: k.name,
        official: k.official,
        officialLang: k.officialLang,
        href: hrefOf(k),
      }));
    const open = q ? items.length > 0 : activeCompany === company.id;
    return {
      id: company.id,
      name: company.name,
      color: company.color,
      items,
      total: own.length,
      open,
    };
  });

  const hits = groups.flatMap((g) => g.items);
  const byNr = kommuners(kommuner);
  const exact = q ? hits.find((k) => k.nr === q || normalizeKommuneQuery(k.name) === q) : undefined;
  const one = exact ?? (hits.length === 1 ? hits[0] : undefined);
  const selected = one ? byNr.get(one.nr) : undefined;

  return {
    groups: q ? groups.filter((g) => g.items.length > 0) : groups,
    shown: hits.length,
    ...(selected ? { selected } : {}),
    query: query.trim(),
  };
}

export type KommuneListLabels = {
  /** After the company name in each group, e.g. «91 kommuner» or «3 av 91». */
  count: (shown: number, total: number) => string;
};

const nbList: KommuneListLabels = {
  count: (shown, total) =>
    shown === total ? `${total} ${total === 1 ? "kommune" : "kommuner"}` : `${shown} av ${total}`,
};

export type KommuneListProps = {
  groups: readonly KommuneListGroup[];
  labels?: Partial<KommuneListLabels>;
  className?: string;
};

// One native <details> per company (opens without JavaScript), coloured only by a stripe next to
// the company's name. Each kommune is a link to the company's «Ditt kort».
export function KommuneList({ groups, labels, className }: KommuneListProps) {
  const t = { ...nbList, ...labels };
  const classes = ["pass-kommune-list", className].filter(Boolean).join(" ");
  return (
    <div className={classes}>
      {groups.map((group) => (
        <Details key={group.id} className="pass-kommune-list__group" defaultOpen={group.open}>
          <DetailsSummary className="pass-kommune-list__summary">
            <span
              className="pass-kommune-list__stripe"
              data-color={group.color}
              aria-hidden="true"
            />
            <span className="pass-kommune-list__name">{group.name}</span>
            <span className="pass-kommune-list__count">
              {t.count(group.items.length, group.total)}
            </span>
          </DetailsSummary>
          <DetailsContent>
            <ul className="pass-kommune-list__items">
              {group.items.map((item) => (
                <li key={item.nr}>
                  <Link href={item.href}>
                    {item.name}
                    {item.official ? (
                      <span className="pass-kommune-list__official" lang={item.officialLang}>
                        {item.official}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </DetailsContent>
        </Details>
      ))}
    </div>
  );
}

// ---------- Filter form ----------

export type KommuneFilterProps = {
  /** The page's own URL: the form is a plain GET, so it works without JavaScript. */
  action: string;
  /** Query parameter name. */
  name?: string;
  value?: string | undefined;
  label: string;
  hint?: string | undefined;
  submit: string;
  /** «Vis alle kommuner», shown while a filter or company is active. */
  clear?: { href: string; label: string } | undefined;
  /** Fragment the form jumps to after submit, e.g. «kommuner». */
  idPrefix?: string;
};

export function KommuneFilter({
  action,
  name = "q",
  value,
  label,
  hint,
  submit,
  clear,
  idPrefix = "kommune",
}: KommuneFilterProps) {
  const inputId = `${idPrefix}-filter`;
  const hintId = `${idPrefix}-filter-hint`;
  return (
    <search className="pass-kommune-filter">
      <form method="get" action={action}>
        <Field>
          <Label htmlFor={inputId}>{label}</Label>
          {hint ? <FieldDescription id={hintId}>{hint}</FieldDescription> : null}
          <div className="pass-kommune-filter__row">
            <Input
              id={inputId}
              type="search"
              name={name}
              defaultValue={value}
              autoComplete="off"
              spellCheck={false}
              aria-describedby={hint ? hintId : undefined}
            />
            <Button type="submit" variant="secondary">
              {submit}
            </Button>
          </div>
        </Field>
      </form>
      {clear ? (
        <p className="pass-kommune-filter__clear">
          <Link href={clear.href}>{clear.label}</Link>
        </p>
      ) : null}
    </search>
  );
}

// ---------- Layout ----------

export type RegionMapLayoutProps = {
  /** Eyebrow, h1, intro and the way back to the postcode: across the top. */
  head?: ReactNode;
  /** Filter and list: first in the source and, on small screens, first on screen. */
  list: ReactNode;
  map: ReactNode;
  className?: string;
};

// The list leads; the map sits beside it on wide screens (sticky) and below it, smaller, on
// narrow ones. Source order is reading and focus order on every width (WCAG 1.3.2, 2.4.3).
export function RegionMapLayout({ head, list, map, className }: RegionMapLayoutProps) {
  const classes = ["pass-region-map-layout", className].filter(Boolean).join(" ");
  return (
    <div className={classes}>
      {head ? <div className="pass-region-map-layout__head">{head}</div> : null}
      <div className="pass-region-map-layout__list">{list}</div>
      <div className="pass-region-map-layout__map">{map}</div>
    </div>
  );
}
