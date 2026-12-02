import { Link, Paragraph } from "@digdir/designsystemet-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Illustration } from "../illustrations/illustration";
import { ContactBlock } from "./contact-block";
import { LastReviewed } from "./last-reviewed";
import { Callout, PageAsideSection, PageHeader, PageLayout, PageToc, Prose } from "./page-layout";

const meta = {
  title: "Mønstre/Side/PageLayout",
  component: PageLayout,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Malen for referansesider og oppgavesider uten veiviser. Samme container som toppfeltet (maks 80rem, sidemarg size-6 på desktop og size-4 på mobil), så sidetittelen starter på logoens venstrekant. Inni er et rutenett på 12 kolonner: lesekolonne (8) og en sidekolonne (4) for «På denne siden», kontakt og «Sist kontrollert». På mobil kommer innholdsfortegnelsen først og resten av sidekolonnen etter innholdet. PageHeader har tynn, sperret overtittel, fet h1, ingress, Offset-strek-illustrasjon til høyre og Rett vei-linjen under. Teksten under er eksempeltekst.",
      },
    },
  },
} satisfies Meta<typeof PageLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

const toc = [
  { id: "hvem", label: "Hvem erklæringen gjelder for" },
  { id: "krav", label: "Krav i lov og forskrift" },
  { id: "status", label: "Status: delvis i samsvar" },
];

export const Referanseside: Story = {
  render: () => (
    <PageLayout
      header={
        <PageHeader
          eyebrow="Om ordningen"
          title="Om bompengeordningen"
          lead="Hvem som eier bomstasjonene, hvem som sender fakturaen, og hvorfor."
          illustration={<Illustration name="bomstasjon" surface="ice" />}
          meta={<LastReviewed date="2026-12-01" />}
        />
      }
      toc={<PageToc items={toc} />}
      aside={
        <PageAsideSection title="Hvem kan hjelpe?">
          <ul>
            <li>
              <ContactBlock
                name="Bompengeselskapene"
                description="Faktura uten avtale, fritak og spørsmål om takster."
              />
            </li>
          </ul>
        </PageAsideSection>
      }
    >
      <Prose>
        <Paragraph>
          AutoPASS er en samlebetegnelse for de tekniske løsningene for innkreving av bompenger på
          det offentlige veinettet i Norge.
        </Paragraph>
        <h2 className="ds-heading" data-size="md" id="hvem">
          Hvem erklæringen gjelder for
        </h2>
        <Paragraph>
          Bompengeselskapene har ansvar for å etablere og drifte bomstasjonene og for innkreving fra
          kunder uten avtale. <Link href="#krav">Les om kravene</Link>.
        </Paragraph>
        <Callout title="Godt å vite">
          <Paragraph>Alle bomstasjoner i Norge er automatiske.</Paragraph>
        </Callout>
        <h2 className="ds-heading" data-size="md" id="krav">
          Krav i lov og forskrift
        </h2>
        <ul>
          <li>Først må det gjøres et lokalpolitisk vedtak i de aktuelle kommunene.</li>
          <li>Stortinget vedtar proposisjonen.</li>
        </ul>
        <h2 className="ds-heading" data-size="md" id="status">
          Status: delvis i samsvar
        </h2>
        <Paragraph>Noen tekster mangler fortsatt oversettelse.</Paragraph>
      </Prose>
    </PageLayout>
  ),
};

export const UtenSidekolonne: Story = {
  render: () => (
    <PageLayout
      header={
        <PageHeader
          eyebrow="404"
          title="Vi fant ikke siden"
          lead="Siden kan være flyttet etter at autopass.no ble fornyet."
          illustration={<Illustration name="postnummer" surface="ice" />}
        />
      }
    />
  ),
};
