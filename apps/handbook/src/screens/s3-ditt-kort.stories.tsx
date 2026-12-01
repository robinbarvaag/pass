import {
  ActorCard,
  FactCard,
  Illustration,
  LastReviewed,
  OutcomeHeader,
  PrivacyNote,
} from "@autopass/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScreenFrame } from "./screen-chrome";
import { brand } from "./screen-data";

type CardScreenProps = {
  /** Show the «Har du ikke avtale ennå?» box (fritak needs an agreement). */
  agreementHint?: boolean;
};

// S3 «Ditt kort»: the answer from resolveActor, shown as the company's card with AutoPASS in
// the corner. Content mirrors the fritak flow in apps/web for postcode 5003.
function CardScreen({ agreementHint = true }: CardScreenProps) {
  return (
    <ScreenFrame currentHref="/fritak">
      <div className="hb-screen__container hb-screen__flow">
        <div className="hb-screen__stack hb-screen__column">
          <OutcomeHeader
            eyebrow="Ditt bompengeselskap"
            title="Ferde kan hjelpe deg"
            backHref="/fritak?fritak=forflytningshemmet"
            backLabel="Endre postnummer (5003)"
            signal={{
              current: 3,
              total: 3,
              done: true,
              title: "Vi har funnet riktig selskap",
              doneLabel: "Steg 3 av 3 · Full signal",
            }}
          />
          <ActorCard
            name="Ferde"
            color="ferde"
            logo={<img src={brand.ferde} alt="" />}
            endorsement={<img src={brand.autopass} alt="Del av AutoPASS-ordningen" />}
            reason="Du er folkeregistrert i Bergen kommune. Fritak for forflytningshemmede behandles av bompengeselskapet der du bor."
            prepare={[
              "Parkeringstillatelse for forflytningshemmede",
              "Brikkenummer og registreringsnummer",
              "Avtale med en utsteder, i samme navn som tillatelsen",
            ]}
            action={{
              href: "https://www.ferde.no/",
              label: "Søk fritak hos Ferde",
              destination: "ferde.no",
            }}
            wrongCompanyHref="/fritak?fritak=forflytningshemmet"
          />
          <LastReviewed date="2026-12-01" by="Ferde" />
          {agreementHint ? (
            <FactCard
              tone="ice"
              eyebrow="Før du søker"
              fact="Har du ikke avtale ennå?"
              illustration={<Illustration name="brikke" />}
              action={{ href: "/brikke-og-avtale", label: "Skaff brikke og avtale" }}
            >
              Fritaket krever avtale med en godkjent AutoPASS-utsteder. Med avtale får du også
              rabatt på passeringene.
            </FactCard>
          ) : null}
          <PrivacyNote>
            Vi lagrer ikke svarene dine. Kortet finnes bare i lenken du har.
          </PrivacyNote>
        </div>
      </div>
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
          "S3 «Ditt kort» (canvas Kort): svaret først (P3). Signalsteget står på «Full signal», og kortet har selskapets farge som stripe, logo og navn – fargen bærer aldri identiteten alene – og AutoPASS i hjørnet som tegn på at selskapet er del av ordningen. Kortet sier hvorfor dette selskapet, hva du trenger, og hvor du går videre (med varsel om at du forlater autopass.no). «Feil selskap?» tar deg tilbake, så du aldri står fast (P6). Valget av selskap gjøres bare av resolveActor.",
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
