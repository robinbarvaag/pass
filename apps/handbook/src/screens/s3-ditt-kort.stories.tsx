import { ActorCard, Heading, Link, Paragraph } from "@autopass/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScreenFrame } from "./screen-chrome";
import { brand } from "./screen-data";
import { CardButtons, StepScreen } from "./step-screen";

type CardScreenProps = {
  /** Show the «Har du ikke avtale ennå?» box (fritak needs an agreement). */
  agreementHint?: boolean;
};

// S3 «Ditt kort» as apps/web renders it (/fritak?fritak=forflytningshemmet&postnummer=5003,
// Kort.dc.html): full signal, the company's card carrying the page's h1, «Del kortet» and
// «Skriv ut», the agreement box, and «Dine svar» beside it. resolveActor chose Ferde.
function CardScreen({ agreementHint = true }: CardScreenProps) {
  return (
    <ScreenFrame currentHref="/fritak">
      <StepScreen
        taskTitle="Søk fritak"
        signal={{ current: 3, total: 3, done: true }}
        back={{ href: "/fritak?fritak=forflytningshemmet", label: "Endre postnummer (5003)" }}
        answers={[
          { question: "Fritak", answer: "Forflytningshemmede", changeHref: "/fritak" },
          {
            question: "Postnummer",
            answer: "5003 Bergen",
            changeHref: "/fritak?fritak=forflytningshemmet",
          },
        ]}
      >
        <ActorCard
          name="Ferde"
          title="Ferde kan hjelpe deg"
          headingLevel={1}
          color="ferde"
          logo={<img src={brand.ferde} alt="Ferde" />}
          endorsement={<img src={brand.autopass} alt="AutoPASS" />}
          reason="Du er folkeregistrert i Bergen kommune. Det er bompengeselskapet der du bor, som behandler saken."
          prepare={[
            "Gyldig parkeringstillatelse fra kommunen, gyldig i minst to år",
            "Brukeravtale med en utsteder om bruk av brikke",
            "Tillatelsen og avtalen må stå i samme navn",
          ]}
          action={{
            href: "https://www.ferde.no/",
            label: "Søk fritak hos Ferde",
            destination: "ferde.no",
          }}
          wrongCompanyHref="/fritak?fritak=forflytningshemmet"
          labels={{ eyebrow: "Ditt bompengeselskap", why: "Hvorfor Ferde" }}
          reviewed="Sist kontrollert 1. desember 2026"
        />
        <CardButtons />
        {agreementHint ? (
          <section aria-labelledby="s3-avtale" className="hb-flow__note">
            <Heading level={2} data-size="sm" id="s3-avtale">
              Har du ikke avtale ennå?
            </Heading>
            <Paragraph>
              Fritaket krever avtale med en godkjent AutoPASS-utsteder. Med avtale får du også
              rabatt på passeringene.
            </Paragraph>
            <Link href="/brikke-og-avtale">Skaff brikke og avtale</Link>
          </section>
        ) : null}
      </StepScreen>
    </ScreenFrame>
  );
}

const meta = {
  title: "Skjermer/S3 Ditt kort",
  component: CardScreen,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "S3 «Ditt kort» (canvas Kort): svaret først (P3). Rett vei-linjen har nådd prikken («Full signal»), og kortet bærer sidens h1, «Ferde kan hjelpe deg», så svaret og selskapet er ett. Kortet har selskapets farge som stripe, logo og navn – fargen bærer aldri identiteten alene – og AutoPASS i hjørnet som tegn på at selskapet er del av ordningen. Kortet sier hvorfor dette selskapet, hva du trenger, og hvor du går videre (med varsel om at du forlater autopass.no). «Feil selskap?» tar deg tilbake, så du aldri står fast (P6). Under kortet kan du dele eller skrive det ut, og for fritak minner en boks om at fritaket krever avtale. Valget av selskap gjøres bare av resolveActor.",
      },
    },
  },
} satisfies Meta<typeof CardScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop" } },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil" } },
};

export const UtenAvtaleboks: Story = {
  name: "Uten avtaleboks",
  args: { agreementHint: false },
  globals: { viewport: { value: "mobil" } },
};
