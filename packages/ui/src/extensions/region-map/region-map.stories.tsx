import { Heading, Link, Paragraph } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  groupKommuner,
  KommuneFilter,
  KommuneList,
  RegionMap,
  RegionMapLayout,
} from "./region-map";
import {
  STORY_ATTRIBUTION,
  STORY_DEMO_NOTE,
  storyCompanies,
  storyHref,
  storyKommuner,
  storyViewBox,
} from "./story-data";

// «Kart uten grunnkart» (PLAN §6.6, §6.10, DSA-003): the five companies' regions drawn from
// Kartverket's kommune borders as one inline SVG. No tiles, no scripts, no base map. The list is
// the primary path; the map is a second way in. Hover or Tab over a region to see it highlighted.

const caption = (
  <>
    <p>{STORY_ATTRIBUTION}</p>
    <p>{STORY_DEMO_NOTE}</p>
  </>
);

const meta = {
  title: "Mønstre/Kart/RegionMap",
  component: RegionMap,
  parameters: { layout: "padded" },
  args: {
    viewBox: storyViewBox,
    kommuner: storyKommuner,
    companies: storyCompanies,
    caption,
  },
} satisfies Meta<typeof RegionMap>;

export default meta;
type Story = StoryObj<typeof meta>;

const narrow: Story["decorators"] = [
  (Story) => (
    <div style={{ maxWidth: "26rem" }}>
      <Story />
    </div>
  ),
];

/** The whole country. Each company region is one link; the legend names every colour. */
export const HeleLandet: Story = { decorators: narrow };

/** A company chosen: the map zooms to its kommuner, the others step back. */
export const ValgtSelskap: Story = {
  decorators: narrow,
  args: { activeCompany: "ferde" },
};

/** One kommune found: the AutoPASS dot with full signal marks it, with its name beside. */
export const ValgtKommune: Story = {
  decorators: narrow,
  args: { selected: "4601" },
};

/** The dot near the right edge: the name moves to the left of it. */
export const ValgtKommuneIFinnmark: Story = {
  decorators: narrow,
  args: { selected: "5601", activeCompany: "bpsnord" },
};

/** Kommuner the engine cannot place are drawn neutral and listed as «Ikke plassert». */
export const UtenSelskap: Story = {
  decorators: narrow,
  args: {
    kommuner: storyKommuner.map((k) => (k.nr.startsWith("50") ? { ...k, bps: "ukjent" } : k)),
  },
};

/** The list on its own: one native <details> per company. */
export const Kommuneliste: Story = {
  render: () => {
    const { groups } = groupKommuner({
      kommuner: storyKommuner,
      companies: storyCompanies,
      hrefOf: storyHref,
      activeCompany: "vegamot",
    });
    return (
      <div style={{ maxWidth: "40rem" }}>
        <KommuneList groups={groups} />
      </div>
    );
  },
};

/** Filtered with «berg»: only matching kommuner, groups with hits open. */
export const KommunelisteFiltrert: Story = {
  render: () => {
    const { groups } = groupKommuner({
      kommuner: storyKommuner,
      companies: storyCompanies,
      hrefOf: storyHref,
      query: "berg",
    });
    return (
      <div style={{ maxWidth: "40rem" }}>
        <KommuneList groups={groups} />
      </div>
    );
  },
};

function Page({ query, company }: { query?: string; company?: string }) {
  const grouped = groupKommuner({
    kommuner: storyKommuner,
    companies: storyCompanies,
    hrefOf: storyHref,
    query,
    activeCompany: company,
  });
  return (
    <div style={{ display: "grid", gap: "1.5rem", maxWidth: "77.5rem" }}>
      <div style={{ display: "grid", gap: "0.75rem", maxWidth: "44rem" }}>
        <Heading level={1} data-size="lg">
          Finn bompengeselskap på kart
        </Heading>
        <Paragraph data-size="lg">
          Velg kommunen du er folkeregistrert i, så ser du hvilket bompengeselskap som hjelper deg.
        </Paragraph>
        <Paragraph>
          <Link href="/finn-bompengeselskap">Bruk postnummer i stedet</Link>
        </Paragraph>
      </div>
      <RegionMapLayout
        list={
          <div style={{ display: "grid", gap: "1.25rem" }}>
            <KommuneFilter
              action="?"
              value={query}
              label="Søk etter kommune"
              hint="Skriv navnet eller kommunenummeret, for eksempel Bergen eller 4601."
              submit="Vis"
              clear={query || company ? { href: "?", label: "Vis alle kommuner" } : undefined}
            />
            {query ? (
              <Paragraph data-size="sm">
                {grouped.shown} kommuner passer med «{grouped.query}»
              </Paragraph>
            ) : null}
            <KommuneList groups={grouped.groups} />
          </div>
        }
        map={
          <RegionMap
            viewBox={storyViewBox}
            kommuner={storyKommuner}
            companies={storyCompanies}
            activeCompany={company}
            selected={grouped.selected?.nr}
            caption={caption}
          />
        }
      />
    </div>
  );
}

/** The page composition: list first, map beside (wide) or below and smaller (narrow). */
export const Side: Story = {
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div style={{ padding: "1rem" }}>
        <Story />
      </div>
    ),
  ],
  render: () => <Page />,
};

export const SideMedSok: Story = {
  ...Side,
  render: () => <Page query="Bergen" />,
};

export const SideMedSelskap: Story = {
  ...Side,
  render: () => <Page company="vegamot" />,
};
