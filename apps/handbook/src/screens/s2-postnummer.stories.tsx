import { Link, Paragraph, PostcodeField, PostcodeResult } from "@autopass/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScreenFrame } from "./screen-chrome";
import { StepScreen } from "./step-screen";

type PostcodeScreenProps = {
  /** What the user typed. Empty on the first visit. */
  value?: string;
  /** Server-side validation message, shown on the field. */
  error?: string;
};

const ACTION = "/fritak";

const frame = {
  taskTitle: "Søk fritak",
  signal: { current: 2, total: 3 },
  back: { href: "/fritak", label: "Tilbake" },
  title: "Hvor er du folkeregistrert?",
  lead: "Dette fritaket søkes hos bompengeselskapet der du bor.",
  answers: [{ question: "Fritak", answer: "Forflytningshemmede", changeHref: "/fritak" }],
  why: "Bompengeselskapet der du bor, behandler fritak og spørsmål om bosted. Postnummeret viser hvilket selskap det er.",
};

// S2 as the fritak flow renders it in apps/web (/fritak?fritak=forflytningshemmet): one
// question, a GET form, «Dine svar», why we ask and the privacy note. Without JavaScript the form
// posts to the same URL and the server answers.
function PostcodeScreen({ value, error }: PostcodeScreenProps) {
  return (
    <ScreenFrame currentHref="/fritak">
      <StepScreen {...frame}>
        <div className="hb-flow__postcode">
          <PostcodeField
            variant="stacked"
            action={ACTION}
            name="postnummer"
            label="Postnummer"
            description="Fire siffer, for eksempel 5003."
            submitLabel="Vis hvem som hjelper deg"
            carry={{ fritak: "forflytningshemmet" }}
            {...(value ? { defaultValue: value } : {})}
            {...(error ? { error } : {})}
          />
          <Paragraph className="hb-flow__alt">
            <Link href="/bompengeselskap-kart">
              Vet du ikke postnummeret? Finn selskapet i kartet
            </Link>
          </Paragraph>
        </div>
      </StepScreen>
    </ScreenFrame>
  );
}

const meta = {
  title: "Skjermer/S2 Postnummer",
  component: PostcodeScreen,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "S2 Postnummer (canvas Postnr): ett spørsmål per skjerm (P2). Rett vei-linjen viser hvor langt du har kommet – prikken er målet, buene lyser opp etter hvert. Til høyre (under på mobil) står «Dine svar», hvorfor vi spør og at svarene ikke lagres. Skjemaet er en vanlig GET-form, så det virker uten JavaScript (P5), og feil vises på feltet med en tekst som sier hva du skal gjøre. Postnummeret lagres ikke. Rutingen til riktig selskap skjer bare i resolveActor.",
      },
    },
  },
} satisfies Meta<typeof PostcodeScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop" } },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil" } },
};

export const Postboks: Story = {
  name: "Feil: postboksnummer",
  args: {
    value: "0101",
    error: "0101 er et postboksnummer. Skriv postnummeret til adressen der du bor.",
  },
  globals: { viewport: { value: "mobil" } },
};

export const Treff: Story = {
  name: "Treff før kortet",
  globals: { viewport: { value: "desktop" } },
  render: () => (
    <ScreenFrame currentHref="/fritak">
      <StepScreen {...frame}>
        <div className="hb-flow__postcode">
          <PostcodeResult
            status="found"
            postcode="5003"
            place="Bergen"
            municipality="Bergen kommune"
            changeHref="/fritak?fritak=forflytningshemmet"
          />
          <PostcodeField
            variant="stacked"
            action={ACTION}
            name="postnummer"
            label="Postnummer"
            description="Fire siffer, for eksempel 5003."
            defaultValue="5003"
            carry={{ fritak: "forflytningshemmet" }}
            submitLabel="Vis hvem som hjelper deg"
          />
        </div>
      </StepScreen>
    </ScreenFrame>
  ),
};
