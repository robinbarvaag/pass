import type { Meta, StoryObj } from "@storybook/react-vite";
import { DutyRightPair, RuleItem } from "./duty-right-pair";
import { autopassFritak, lovdataParkering } from "./story-data";

const meta = {
  title: "Mønstre/Utfall/DutyRightPair",
  component: DutyRightPair,
  subcomponents: { RuleItem },
  parameters: {
    docs: {
      description: {
        component:
          "Midten av utfallsmalen (P3): «Dette må du gjøre» ved siden av «Dette har du rett til». Plikt står på sand, rettighet på signal-is, men etiketten og overskriften sier alltid hvilken som er hvilken. Hver regel (RuleItem) har kilde og «Sist kontrollert», fordi tillit krever at du kan sjekke hvor regelen kommer fra. På smale skjermer legger kortene seg under hverandre.",
      },
    },
  },
  args: {
    duties: [
      {
        title: "Søk hos bompengeselskapet der du bor",
        children:
          "Du er folkeregistrert i Bergen, så Ferde behandler søknaden for Bypakke Bergen og de andre bomringene Ferde har ansvar for.",
        source: autopassFritak,
        lastReviewed: "2026-12-01",
      },
      {
        title: "Ha tillatelse og avtale i samme navn",
        children:
          "Parkeringstillatelsen og avtalen med utstederen må stå i samme navn. Foresatte kan stå på avtalen når tillatelsen er gitt til et barn under 18 år.",
        source: autopassFritak,
        lastReviewed: "2026-12-01",
      },
    ],
    rights: [
      {
        title: "Fri passering i bomringen",
        children:
          "Med gyldig parkeringstillatelse fra kommunen har forflytningshemmede rett til fri passering i bomringer rundt byområder.",
        source: lovdataParkering,
        lastReviewed: "2026-12-01",
      },
      {
        title: "Klage til Vegdirektoratet",
        children:
          "Får du avslag hos bompengeselskapet, kan du klage på avgjørelsen til Vegdirektoratet.",
        source: { href: "https://www.autopass.no/no/kunde/klage/", label: "autopass.no: Klage" },
        lastReviewed: "2026-12-01",
      },
    ],
  },
} satisfies Meta<typeof DutyRightPair>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FritakForflytningshemmet: Story = { name: "Fritak for forflytningshemmede" };

export const UtenAvtale: Story = {
  name: "Faktura uten avtale",
  args: {
    duties: [
      {
        title: "Betal fakturaen fra bompengeselskapet",
        children:
          "Kjører du uten brikkeavtale, får du faktura i posten fra bompengeselskapet som eier bomstasjonen du passerte.",
        lastReviewed: "2026-12-01",
      },
    ],
    rights: [
      {
        title: "Vanlig takst uten gebyr",
        children: "Fakturaen er på ordinær passeringsavgift, uten gebyr.",
        source: {
          href: "https://www.autopass.no/no/kunde/betaling/",
          label: "autopass.no: Betaling",
        },
        lastReviewed: "2026-12-01",
      },
    ],
  },
};

export const BarePlikter: Story = {
  name: "Bare plikter",
  args: { rights: [] },
};

export const Regel: Story = {
  name: "RuleItem alene",
  render: () => (
    <div style={{ maxInlineSize: "32rem" }}>
      <RuleItem
        title="Parkeringstillatelsen må gjelde i minst to år"
        source={lovdataParkering}
        lastReviewed="2026-12-01"
      >
        Bompengeselskapet registrerer fritaket i AutoPASS sitt prissystem, så du får riktig pris når
        du passerer.
      </RuleItem>
    </div>
  ),
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil" } },
};
