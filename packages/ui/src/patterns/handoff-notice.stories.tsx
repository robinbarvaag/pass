import { Button } from "@digdir/designsystemet-react";
import { ArrowRightIcon } from "@navikt/aksel-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { HandoffNotice } from "./handoff-notice";

const meta = {
  title: "Mønstre/Aktør/HandoffNotice",
  component: HandoffNotice,
  parameters: {
    docs: {
      description: {
        component:
          "Overleveringen: én linje rett under knappen som sender deg videre, så du vet at du forlater autopass.no og hvor du havner. Det er her ansvaret går over til selskapet (P8), og det skal aldri komme som en overraskelse. Ikonet er pynt; teksten sier alt.",
      },
    },
  },
  args: { destination: "ferde.no" },
} satisfies Meta<typeof HandoffNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const UnderKnapp: Story = {
  name: "Under knappen",
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--ds-size-2)", justifyItems: "start" }}>
      <Button asChild>
        <a href="https://ferde.no/">
          Søk fritak hos Ferde
          <ArrowRightIcon aria-hidden />
        </a>
      </Button>
      <HandoffNotice {...args} />
    </div>
  ),
};

export const EgenTekst: Story = {
  name: "Egen tekst",
  args: {
    destination: "epass24.com",
    children: "Du forlater autopass.no og går til kundeservice hos Epass24.",
  },
};

export const UtenIkon: Story = {
  name: "Uten ikon (under en knapp med ikon)",
  args: { destination: "ferde.no", icon: false },
};
