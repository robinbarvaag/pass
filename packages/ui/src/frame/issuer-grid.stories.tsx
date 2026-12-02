import { Heading } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { RoadSteps } from "../signal/road-steps";
import { IssuerGrid } from "./issuer-grid";
import { PageHeader, PageLayout } from "./page-layout";

// Facts from content/autopass-no (kontakt-et-utstederselskap, obligatorisk-brikke). No issuer has
// a logo in the content, so every card shows the monogram tile.
const issuers = [
  {
    id: "flyt",
    name: "Flyt",
    href: "https://flytpass.no/",
    audiences: ["privatperson", "bedrift"],
  },
  {
    id: "autosync",
    name: "AutoSync",
    href: "https://autosync.no/",
    audiences: ["privatperson", "bedrift"],
  },
  {
    id: "skyttelpass",
    name: "SkyttelPASS",
    href: "https://skyttelpass.no/",
    audiences: ["privatperson", "bedrift", "utenlandsk", "tunge"],
  },
  {
    id: "tolltickets",
    name: "Tolltickets",
    href: "https://www.tolltickets.com/en/",
    audiences: ["privatperson", "bedrift"],
  },
  {
    id: "oresundpay",
    name: "ØresundPay",
    href: "https://oresundpay.com/no",
    audiences: ["privatperson", "bedrift"],
  },
  {
    id: "brobizz",
    name: "BroBizz",
    href: "https://brobizz.com/",
    description: "Utsteder brikker kun til forretningskunder.",
    audiences: ["bedrift"],
  },
  {
    id: "ayvens",
    name: "Ayvens Norge AS",
    href: "https://www.ayvens.com/nb-no/min-bil/ayvens-bombrikke/",
    description:
      "Utsteder også på vegne av NF Fleet Norge AS. Gjelder kun biler som har leasingavtale og/eller administrasjonsavtale.",
    audiences: ["privatperson", "bedrift"],
  },
] satisfies Parameters<typeof IssuerGrid>[0]["issuers"];

const meta = {
  title: "Mønstre/Side/IssuerGrid",
  component: IssuerGrid,
  args: { issuers },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "«Velg en utsteder»: nøytrale kort i et rutenett (3 / 2 / 1 kolonner), hvert med logo eller en rolig monogram-flis (aldri en etterligning av selskapets logo), navn, én linje fra innholdet, målgrupper og én pilleknapp videre. Beskjeden om at du forlater autopass.no står mindre under knappen og er koblet til lenken med aria-describedby. Ingen selskapsfarge, fordi ansvaret ikke er gått over ennå (P8). Målgrupper og beskrivelser vises bare når innholdet sier det.",
      },
    },
  },
} satisfies Meta<typeof IssuerGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The /brikke-og-avtale page: calm header, «Slik velger du», then the grid on the full width. */
export const VelgEnUtsteder: Story = {
  render: (args) => (
    <PageLayout
      width="wide"
      header={
        <PageHeader
          eyebrow="Brikke og avtale"
          title="Velg en utsteder"
          lead="Du får brikke og avtale hos en utsteder. Velg den som passer deg."
          road={false}
        >
          <section aria-labelledby="slik" className="pass-aside-section">
            <Heading level={2} data-size="2xs" id="slik" className="pass-aside-section__title">
              Slik velger du
            </Heading>
            <RoadSteps
              orientation="auto"
              headingLevel={3}
              steps={[
                {
                  title: "Velg en utsteder",
                  body: "Alle er godkjente AutoPASS-utstedere, og brikka kan også brukes ellers i Europa.",
                },
                {
                  title: "Inngå avtale og få brikke",
                  body: "Brukeravtalen og brikka får du hos utstederen du velger.",
                },
                {
                  title: "Få rabatt og faktura samlet",
                  body: "Med avtale og brikke får personbiler 20 % rabatt. Fakturaen kommer fra utstederen.",
                },
              ]}
            />
          </section>
        </PageHeader>
      }
    >
      <section aria-labelledby="utstedere" className="pass-aside-section">
        <Heading level={2} data-size="md" id="utstedere">
          Godkjente AutoPASS-utstedere
        </Heading>
        <IssuerGrid {...args} headingLevel={3} />
      </section>
    </PageLayout>
  ),
};

export const Kompakt: Story = {
  args: { variant: "compact", issuers: issuers.slice(4) },
  render: (args) => (
    <div style={{ maxInlineSize: "44rem", padding: "1rem" }}>
      <IssuerGrid {...args} />
    </div>
  ),
};
