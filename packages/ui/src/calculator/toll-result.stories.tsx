import type { Meta, StoryObj } from "@storybook/react-vite";
import { FactCard } from "../frame/fact-card";
import { Illustration } from "../illustrations/illustration";
import { HowWeCalculated } from "./how-we-calculated";
import { RouteSketch } from "./route-sketch";
import {
  NLOD_LINE,
  storyGeneral,
  storyPassages,
  storyRoute,
  storyRules,
  storyStops,
} from "./story-data";
import { TollEstimateNote } from "./toll-estimate-note";
import { TollPassages } from "./toll-passages";
import { TollTotal } from "./toll-total";

// The answer, piece by piece: «Full signal» total, savings, sketch, passages along Rett
// vei-linjen, «Slik regnet vi» and the source line. Data: Flesland → Bergen sentrum, Tuesday 07:30.

const meta = {
  title: "Mønstre/Kalkulator/Resultat",
  component: TollTotal,
  parameters: { layout: "padded" },
  args: {
    eyebrow: "Estimat",
    route: "Bergen lufthavn Flesland – Bergen sentrum",
    amount: "30",
    unit: "kr",
    amountLabel: "med brikke og avtale",
    other: "Uten avtale: 216 kr",
    meta: ["4 bomstasjoner", "17 km", "ca. 21 min", "Personbil · Bensin eller diesel"],
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "48rem", display: "grid", gap: "1.5rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TollTotal>;

export default meta;
type Story = StoryObj<typeof meta>;

/** «Full signal»: the total on navy, with the other price right under it. */
export const Total: Story = {};

export const IngenBomstasjoner: Story = {
  args: {
    route: "Bergen sentrum – Bergen lufthavn Flesland",
    amount: "0",
    amountLabel: "Ingen bomstasjoner på denne strekningen",
    other: undefined,
    meta: ["0 bomstasjoner", "17 km", "ca. 22 min"],
  },
};

export const Passeringer: Story = {
  render: () => (
    <TollPassages passages={storyPassages} destination="Fremme i Bergen sentrum ca. kl. 07:51" />
  ),
};

/** No base map (PLAN §6.10): the route line and numbered stations only. */
export const Ruteskisse: Story = {
  render: () => (
    <div style={{ maxWidth: "24rem" }}>
      <RouteSketch line={storyRoute} stops={storyStops} />
    </div>
  ),
};

export const SlikRegnetVi: Story = {
  render: () => (
    <HowWeCalculated
      open
      groups={storyRules}
      general={storyGeneral}
      footer={<p>Rutene er eksempeldata fra OpenStreetMap (ODbL).</p>}
    />
  ),
};

/** The whole answer as the page composes it. */
export const HeleSvaret: Story = {
  render: (args) => (
    <>
      <TollTotal {...args} />
      <div className="pass-toll-overview">
        <RouteSketch line={storyRoute} stops={storyStops} />
        <FactCard
          tone="ice"
          eyebrow="Spar med avtale"
          fact="Spar 186 kr med avtale"
          action={{ href: "/brikke-og-avtale", label: "Skaff brikke og avtale" }}
          illustration={<Illustration name="brikke" surface="ice" />}
        >
          På denne turen betaler du 30 kr med brikke og avtale, og 216 kr uten.
        </FactCard>
      </div>
      <TollPassages passages={storyPassages} destination="Fremme i Bergen sentrum ca. kl. 07:51" />
      <HowWeCalculated groups={storyRules} general={storyGeneral} />
      <TollEstimateNote
        badge="Estimat"
        priceDate="Takster fra NVDB, hentet 2. desember 2026."
        attribution={NLOD_LINE}
      />
    </>
  ),
};
