import {
  AudienceDoors,
  FactCard,
  Hero,
  Illustration,
  NoticeBanner,
  SearchAskField,
  TaskGrid,
  TollCalculatorTeaser,
  WhoDoesWhat,
} from "@autopass/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScreenFrame } from "./screen-chrome";
import { audienceDoors, homeContact, homeTasks, whoForkRoles } from "./screen-data";

type HomeScreenProps = {
  /** The «AutoPASS sender aldri SMS…» notice that Sanity places on the home page. */
  notice?: boolean;
};

// S1 as apps/web/src/app/(site)/[locale]/page.tsx composes it, with mock content.
function HomeScreen({ notice = false }: HomeScreenProps) {
  return (
    <ScreenFrame>
      <div className="hb-screen__container">
        <Hero contact={homeContact}>
          <SearchAskField variant="pill" action="/sok" />
        </Hero>
      </div>

      {notice ? (
        <div className="hb-screen__container hb-screen__notice">
          <NoticeBanner
            tone="danger"
            link={{ href: "/svindel", label: "Slik kjenner du igjen svindel" }}
          >
            AutoPASS sender aldri SMS eller e-post med betalingskrav. Alle pengekrav med avsender
            AutoPASS er svindel.
          </NoticeBanner>
        </div>
      ) : null}

      <div className="hb-screen__container hb-screen__sections">
        <section aria-labelledby="s1-oppgaver">
          <h2 id="s1-oppgaver" className="ds-sr-only">
            Oppgaver
          </h2>
          <TaskGrid tasks={homeTasks} headingLevel={3} featured={2} />
        </section>

        <WhoDoesWhat
          heading="Avtalen din bestemmer hvem du kontakter"
          intro="Har du brikke og avtale, er det utstederen din. Uten avtale kommer fakturaen i posten fra bompengeselskapet som eier bomstasjonen."
          action={{ href: "/kontakt", label: "Finn ut hvem du skal kontakte" }}
          layout="diagonal"
          roles={whoForkRoles}
        />

        <div className="hb-screen__facts">
          <FactCard
            tone="ice"
            eyebrow="Slik virker det"
            fact="Dette skjer når du passerer en bomstasjon"
            illustration={<Illustration name="bomstasjon" />}
            action={{ href: "/om-bompengeordningen", label: "Slik fungerer bompenger" }}
          >
            Brikka sender et signal, og passeringen registreres. Uten brikke tas det bilde av
            skiltet.
          </FactCard>
          <FactCard
            tone="navy"
            eyebrow="Spar med avtale"
            fact="20 prosent brikkerabatt"
            illustration={<Illustration name="brikke" surface="navy" />}
            action={{ href: "/brikke-og-avtale", label: "Skaff brikke og avtale" }}
          >
            Personbiler med brikke og avtale får 20 % rabatt. Nullutslippskjøretøy får 30–100 %,
            avhengig av prosjekt.
          </FactCard>
        </div>

        <AudienceDoors doors={audienceDoors} />

        <TollCalculatorTeaser
          eyebrow="Bompengekalkulator"
          heading="Hva koster turen?"
          action={{ href: "/bompengekalkulator", label: "Regn ut turen" }}
          examplesLabel="Prøv for eksempel:"
          examples={[
            {
              href: "/bompengekalkulator?fra=bergen-lufthavn&til=bergen-sentrum#resultat",
              label: "Bergen lufthavn Flesland – Bergen sentrum",
            },
            {
              href: "/bompengekalkulator?fra=oslo-sentrum&til=oslo-lufthavn#resultat",
              label: "Oslo sentrum – Oslo lufthavn Gardermoen",
            },
          ]}
          illustration={<Illustration name="bomstasjon" surface="sand" />}
        >
          Velg hvor du kjører fra og til, og se prisen med og uten brikke, bomstasjon for
          bomstasjon.
        </TollCalculatorTeaser>
      </div>
    </ScreenFrame>
  );
}

const meta = {
  title: "Skjermer/S1 Hjem",
  component: HomeScreen,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "S1 Hjem (KONSEPT §6, canvas HjemDesktop2 og Hjem): spørsmålet «Hva skal du gjøre?» først, med «Søk eller spør» som pille. Søket er et vanlig GET-skjema til søkesiden, og postnummeret har sin egen vei gjennom oppgaven «Finn ditt bompengeselskap». På desktop er helten hvit med signalvifta til høyre; på mobil er den et navy bånd uten bilde, med en stor «Hvem skal jeg kontakte?»-knapp. Under kommer oppgavene med brukerens egne ord, vanligste først: de to første («Jeg har fått en faktura» og «Finn ditt bompengeselskap») er toppoppgaver med bred flis og spot-illustrasjon, resten har Prikken-ikoner. Så kommer «Hvem gjør hva?» på sand med en skrå Rett vei-linje fra «Du» til de to svarene «Med avtale» og «Uten avtale» (loddrett på mobil), to fakta på flatene signal-is og navy, og dørene for de fire målgruppene. Bunnen viser de fem bompengeselskapene med lik vekt. Siden er satt sammen av de samme komponentene som apps/web bruker; innholdet her er eksempeldata, i appen kommer overskrift, ingress, oppgaver og rabattregelen fra Sanity.",
      },
    },
  },
} satisfies Meta<typeof HomeScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop" } },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil" } },
};

export const MedSvindelvarsel: Story = {
  name: "Med svindelvarsel",
  args: { notice: true },
  globals: { viewport: { value: "desktop" } },
  parameters: {
    docs: {
      description: {
        story:
          "Varsler fra Sanity (plassering «home») vises under helten som NoticeBanner. Tonen leses også opp som tekst («Viktig:»), så den bæres ikke av farge alene.",
      },
    },
  },
};
