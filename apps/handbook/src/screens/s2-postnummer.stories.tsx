import { FlowShell, PostcodeField, PostcodeResult, PrivacyNote } from "@autopass/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScreenFrame } from "./screen-chrome";

type PostcodeScreenProps = {
  /** What the user typed. Empty on the first visit. */
  value?: string;
  /** Server-side validation message, shown on the field. */
  error?: string;
};

const ACTION = "/fritak";

// S2 as the fritak wizard renders it in apps/web: one question, a GET form, and the privacy
// note. Without JavaScript the form posts to the same URL and the server answers.
function PostcodeScreen({ value, error }: PostcodeScreenProps) {
  return (
    <ScreenFrame currentHref="/fritak">
      <div className="hb-screen__container hb-screen__flow">
        <FlowShell
          title="Hvor er du folkeregistrert?"
          intro="Fritak for forflytningshemmede søkes hos bompengeselskapet der du bor. Skriv postnummeret ditt, så finner vi det."
          step={{ current: 2, total: 3, title: "Søk fritak" }}
          backHref="/fritak"
          aside={
            <PrivacyNote>
              Vi lagrer ikke svarene dine. De brukes bare til å finne riktig selskap.
            </PrivacyNote>
          }
        >
          <PostcodeField
            action={ACTION}
            name="postnummer"
            label="Postnummer"
            carry={{ fritak: "forflytningshemmet" }}
            {...(value ? { defaultValue: value } : {})}
            {...(error ? { error } : {})}
          />
        </FlowShell>
      </div>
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
          "S2 Postnummer (canvas Postnr): ett spørsmål per skjerm (P2). Signalsteget viser hvor langt du har kommet – prikken er deg, buene lyser opp etter hvert. Skjemaet er en vanlig GET-form, så det virker uten JavaScript (P5), og feil vises på feltet med en tekst som sier hva du skal gjøre. Postnummeret lagres ikke. Rutingen til riktig selskap skjer bare i resolveActor.",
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
      <div className="hb-screen__container hb-screen__flow">
        <FlowShell
          title="Hvor er du folkeregistrert?"
          step={{ current: 2, total: 3, title: "Søk fritak" }}
          backHref="/fritak"
          aside={<PrivacyNote>Vi lagrer ikke svarene dine.</PrivacyNote>}
        >
          <div className="hb-screen__stack">
            <PostcodeResult
              status="found"
              postcode="5003"
              place="Bergen"
              municipality="Bergen kommune"
              changeHref="/fritak?fritak=forflytningshemmet"
            />
            <PostcodeField
              action={ACTION}
              name="postnummer"
              label="Postnummer"
              defaultValue="5003"
              carry={{ fritak: "forflytningshemmet" }}
              submitLabel="Vis hvem som hjelper deg"
            />
          </div>
        </FlowShell>
      </div>
    </ScreenFrame>
  ),
};
