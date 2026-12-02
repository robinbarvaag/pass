import {
  FactCard,
  Heading,
  HowWeCalculated,
  Illustration,
  Paragraph,
  PrivacyNote,
  RouteSketch,
  TollCalculatorForm,
  TollCalculatorLayout,
  TollEstimateNote,
  TollPassages,
  type TollPassageView,
  type TollPlaceOption,
  TollTotal,
} from "@autopass/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScreenFrame } from "./screen-chrome";

// S5 Bompengekalkulator as apps/web/src/app/(site)/[locale]/bompengekalkulator renders it, with
// the numbers the toll-engine gives for Flesland → Bergen sentrum on a Tuesday at 07:30.

const places: TollPlaceOption[] = [
  { value: "oslo-sentrum", label: "Oslo sentrum", group: "Oslo" },
  { value: "bergen-sentrum", label: "Bergen sentrum", group: "Vestland" },
  { value: "bergen-lufthavn", label: "Bergen lufthavn Flesland", group: "Vestland" },
  { value: "trondheim-sentrum", label: "Trondheim sentrum", group: "Trøndelag" },
];

const line: [number, number][] = [
  [5.2266, 60.2917],
  [5.264, 60.2887],
  [5.294, 60.2904],
  [5.3084, 60.2927],
  [5.3269, 60.3018],
  [5.3328, 60.3131],
  [5.3379, 60.3283],
  [5.3392, 60.3433],
  [5.3435, 60.3623],
  [5.3401, 60.3747],
  [5.3361, 60.3846],
  [5.3299, 60.3888],
  [5.3247, 60.3919],
];

const stops: [number, number][] = [
  [5.2954, 60.2906],
  [5.3312, 60.3108],
  [5.3381, 60.3524],
  [5.3357, 60.3792],
];

const ring = "Ferde · Bomringen Bergen";
const passages: TollPassageView[] = [
  {
    id: "1",
    name: "Flyplassvegen",
    time: "07:35",
    operator: ring,
    price: "30 kr",
    otherPrice: "38 kr uten avtale",
    chips: [{ label: "20 % brikkerabatt", tone: "saving" }],
  },
  {
    id: "2",
    name: "Rv580 Fritz-C-Riebers veg, mot nord",
    time: "07:39",
    operator: ring,
    price: "0 kr",
    otherPrice: "38 kr uten avtale",
    chips: [
      { label: "20 % brikkerabatt", tone: "saving" },
      { label: "Timesregel: gratis", tone: "free" },
    ],
  },
  {
    id: "3",
    name: "Fjøsangerveien",
    time: "07:45",
    operator: ring,
    price: "0 kr",
    otherPrice: "70 kr uten avtale",
    chips: [
      { label: "Rushtid", tone: "rush" },
      { label: "20 % brikkerabatt", tone: "saving" },
      { label: "Timesregel: gratis", tone: "free" },
    ],
  },
  {
    id: "4",
    name: "Nyebroen",
    time: "07:49",
    operator: ring,
    price: "0 kr",
    otherPrice: "70 kr uten avtale",
    chips: [
      { label: "Rushtid", tone: "rush" },
      { label: "20 % brikkerabatt", tone: "saving" },
      { label: "Timesregel: gratis", tone: "free" },
    ],
  },
];

type CalculatorScreenProps = {
  /** Before the first calculation the answer column shows examples. */
  empty?: boolean;
};

function CalculatorScreen({ empty = false }: CalculatorScreenProps) {
  return (
    <ScreenFrame>
      <div className="hb-screen__container" style={{ paddingBlock: "2rem 4rem" }}>
        <TollCalculatorLayout
          head={
            <>
              <p className="pass-flow-eyebrow">Prototype med eksempeldata</p>
              <Heading level={1} data-size="xl" className="pass-page-title">
                Bompengekalkulator
              </Heading>
              <Paragraph data-size="lg">
                Velg hvor du kjører, når du drar og hva du kjører. Du får prisen med og uten brikke
                og avtale, og hver bomstasjon på veien.
              </Paragraph>
            </>
          }
          form={
            <TollCalculatorForm
              action="/bompengekalkulator#resultat"
              places={places}
              values={{
                from: empty ? "" : "bergen-lufthavn",
                to: empty ? "" : "bergen-sentrum",
                date: "2026-12-01",
                time: "07:30",
                vehicle: "personbil",
                fuel: "fossil",
                agreement: !empty,
              }}
              footer={
                <PrivacyNote>
                  Vi lagrer ikke hvor du skal. Det du velger, blir bare brukt til å regne ut prisen.
                </PrivacyNote>
              }
            />
          }
          placeholder={
            <section className="pass-calc-empty" aria-labelledby="s5-empty">
              <Illustration name="bomstasjon" surface="ice" />
              <Heading level={2} data-size="xs" id="s5-empty">
                Prisen kommer her
              </Heading>
              <p>Velg fra og til, og trykk «Regn ut bompenger».</p>
            </section>
          }
          result={
            empty ? undefined : (
              <>
                <TollTotal
                  eyebrow="Estimat"
                  route="Bergen lufthavn Flesland – Bergen sentrum"
                  amount="30"
                  unit="kr"
                  amountLabel="med brikke og avtale"
                  other="Uten avtale: 216 kr"
                  meta={[
                    "4 bomstasjoner",
                    "17 km",
                    "ca. 21 min",
                    "Personbil · Bensin eller diesel",
                    "Avreise tir. 1. des. 07:30",
                  ]}
                />
                <div className="pass-toll-overview">
                  <RouteSketch line={line} stops={stops} />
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
                <section aria-labelledby="s5-passeringer" style={{ display: "grid", gap: "1rem" }}>
                  <Heading level={2} data-size="sm" id="s5-passeringer">
                    Passeringer (4)
                  </Heading>
                  <TollPassages
                    passages={passages}
                    destination="Fremme i Bergen sentrum ca. kl. 07:51"
                  />
                </section>
                <HowWeCalculated
                  groups={[
                    {
                      heading: "Med brikke og avtale",
                      rules: [
                        { id: "rush", text: "Rushtid: høyere takst i rushtiden på hverdager." },
                        { id: "rabatt", text: "Personbiler med brikke og avtale får 20 % rabatt." },
                        {
                          id: "time",
                          text: "Timesregelen: innen en time betaler du bare for én passering i samme bomring.",
                        },
                      ],
                    },
                    {
                      heading: "Uten avtale",
                      rules: [
                        {
                          id: "time-avtale",
                          text: "Timesregelen gjelder bare med brikke og avtale.",
                          assumption: true,
                        },
                      ],
                    },
                  ]}
                />
                <TollEstimateNote
                  badge="Estimat"
                  priceDate="Takster fra NVDB, hentet 2. desember 2026."
                  attribution="Inneholder data under norsk lisens for offentlige data (NLOD) gjort tilgjengelig av Statens vegvesen"
                />
              </>
            )
          }
        />
      </div>
    </ScreenFrame>
  );
}

const meta = {
  title: "Skjermer/S5 Bompengekalkulator",
  component: CalculatorScreen,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "S5 Bompengekalkulator (opsjon 1, PLAN §6.8, K40/K41): én skjerm med fra/til, avreise, kjøretøy i vanlige ord, drivstoff og avtalebryter. Svaret viser alltid begge prisene: totalen som «Full signal», «Spar X kr med avtale», passeringene langs Rett vei-linjen med regel-chips, en ruteskisse uten grunnkart og «Slik regnet vi». Takstene er fra NVDB (NLOD); rutene er eksempeldata, i produksjon selvhostet Valhalla.",
      },
    },
  },
} satisfies Meta<typeof CalculatorScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop" } },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil" } },
};

export const ForBeregning: Story = {
  name: "Før beregning",
  args: { empty: true },
  globals: { viewport: { value: "desktop" } },
};
