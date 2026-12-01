import type { Meta, StoryObj } from "@storybook/react-vite";
import { FraudCheck } from "./fraud-check";

const meta = {
  title: "Mønstre/Tillit/FraudCheck",
  component: FraudCheck,
  parameters: {
    docs: {
      description: {
        component:
          "«Er dette svindel?» står ved faktura og betaling (S4). Boksen er rolig navy, ikke rød: de fleste fakturaer er ekte, og vi vil ikke skremme. Den sier det viktigste rett ut og lenker til hele veiledningen.",
      },
    },
  },
} satisfies Meta<typeof FraudCheck>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const PaFakturasiden: Story = {
  name: "På fakturasiden",
  args: {
    heading: "Ser fakturaen rar ut?",
    children:
      "Står det noe helt annet enn en utsteder eller et bompengeselskap øverst, kan det være svindel. Betal aldri via en lenke i SMS.",
  },
};

export const Engelsk: Story = {
  args: {
    heading: "Is this a scam?",
    children:
      "AutoPASS and the toll road companies never ask you to pay by text message or e-mail with a payment link.",
    link: { href: "/en/fraud", label: "How to spot fraud" },
  },
};
