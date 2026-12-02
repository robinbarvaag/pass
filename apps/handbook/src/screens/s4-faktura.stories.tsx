import { FactCard, FraudCheck, InvoiceSenderPicker } from "@autopass/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScreenFrame } from "./screen-chrome";
import { invoiceSenders } from "./screen-data";
import { StepScreen } from "./step-screen";

type InvoiceScreenProps = {
  /** The sender the user picked before an error, if any. */
  value?: string;
  error?: string;
};

// S4 Faktura as apps/web renders it (/faktura, Faktura.dc.html): «Hvem står øverst på
// fakturaen?» with the senders grouped the way they appear on the invoice. The question is the
// h1 in the legend, so the frame has no title of its own. Beside it: the savings fact, the fraud
// check, why we ask and the privacy note.
function InvoiceScreen({ value, error }: InvoiceScreenProps) {
  return (
    <ScreenFrame currentHref="/faktura">
      <StepScreen
        taskTitle="Jeg har fått en faktura"
        signal={{ current: 1, total: 2 }}
        back={{ href: "/", label: "Tilbake" }}
        why="Den som sender fakturaen, er den som kan svare på den. Med avtale er det utstederen din, uten avtale bompengeselskapet."
        aside={
          <>
            <FactCard
              tone="sand"
              eyebrow="Spar med avtale"
              fact="Spar opptil 20 %"
              action={{ href: "/brikke-og-avtale", label: "Skaff brikke og avtale" }}
            >
              Med brikke og avtale får personbiler 20 % rabatt. Nullutslippskjøretøy får 30–100 %,
              avhengig av bompengeprosjekt.
            </FactCard>
            <FraudCheck
              heading="Ser fakturaen rar ut?"
              link={{ href: "/svindel", label: "Svindel på SMS og e-post (Statens vegvesen)" }}
            >
              AutoPASS sender ikke ut SMS eller e-post med betalingskrav. Alle pengekrav med
              avsender AutoPASS er svindel.
            </FraudCheck>
          </>
        }
      >
        <InvoiceSenderPicker
          senders={invoiceSenders}
          action="/faktura"
          name="avsender"
          unknownValue="vet-ikke"
          headingLevel={1}
          labels={{
            question: "Hvem står øverst på fakturaen?",
            hint: "Se etter logoen eller navnet i brevhodet.",
            other: "Utenlandsk kjøretøy",
            unknownDescription: "Vi finner det ut med ett spørsmål til.",
          }}
          {...(value ? { defaultValue: value } : {})}
          {...(error ? { error } : {})}
        />
      </StepScreen>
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
          "S4 Faktura (canvas Faktura): den vanligste grunnen til å komme til autopass.no. Brukeren kjenner igjen avsenderen på fakturaen, så valgene er gruppert slik de står der – bompengeselskap med logo og navn, utstedere, og Epass24 for utenlandske kjøretøy – pluss «Jeg vet ikke», som gir ett spørsmål til i stedet for en blindvei (P6). Skjemaet er GET og virker uten JavaScript. Ved siden av står hva du sparer med avtale og en svindelsjekk, fordi falske betalingskrav er et reelt problem.",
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
