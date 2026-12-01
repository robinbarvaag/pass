import { FlowShell, FraudCheck, InvoiceSenderPicker } from "@autopass/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScreenFrame } from "./screen-chrome";
import { invoiceSenders } from "./screen-data";

type InvoiceScreenProps = {
  /** The sender the user picked before an error, if any. */
  value?: string;
  error?: string;
};

// S4 Faktura: «Hvem står som avsender?» with the senders grouped the way they appear on the
// invoice. The question is the h1 in the legend, so FlowShell has no title of its own.
function InvoiceScreen({ value, error }: InvoiceScreenProps) {
  return (
    <ScreenFrame currentHref="/faktura">
      <div className="hb-screen__container hb-screen__flow">
        <FlowShell
          step={{ current: 1, total: 2, title: "Jeg har fått en faktura" }}
          backHref="/"
          aside={
            <FraudCheck headingLevel={2}>
              Står det AutoPASS som avsender på en SMS eller e-post med betalingskrav, er det
              svindel.
            </FraudCheck>
          }
        >
          <InvoiceSenderPicker
            senders={invoiceSenders}
            action="/faktura"
            name="avsender"
            unknownValue="vet-ikke"
            headingLevel={1}
            {...(value ? { defaultValue: value } : {})}
            {...(error ? { error } : {})}
          />
        </FlowShell>
      </div>
    </ScreenFrame>
  );
}

const meta = {
  title: "Skjermer/S4 Faktura",
  component: InvoiceScreen,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "S4 Faktura (canvas Faktura): den vanligste grunnen til å komme til autopass.no. Brukeren kjenner igjen avsenderen på fakturaen, så valgene er gruppert slik de står der – bompengeselskap med logo og navn, utstedere, og Epass24 for utenlandske kjøretøy – pluss «Jeg vet ikke», som gir ett spørsmål til i stedet for en blindvei (P6). Skjemaet er GET og virker uten JavaScript. Svindelsjekken står ved siden av, fordi falske betalingskrav er et reelt problem.",
      },
    },
  },
} satisfies Meta<typeof InvoiceScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop" } },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil" } },
};

export const IngenValgt: Story = {
  name: "Feil: ingen valgt",
  args: { error: "Velg hvem som står som avsender, eller «Jeg vet ikke»." },
  globals: { viewport: { value: "mobil" } },
};
