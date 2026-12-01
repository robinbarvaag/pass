import {
  AudienceDoors,
  FactCard,
  Hero,
  Illustration,
  NoticeBanner,
  PostcodeField,
  PrikkenIcon,
  TaskGrid,
  WhoDoesWhat,
} from "@autopass/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScreenFrame } from "./screen-chrome";
import { audienceDoors, homeTasks } from "./screen-data";

type HomeScreenProps = {
  /** The «AutoPASS sender aldri SMS…» notice that Sanity places on the home page. */
  notice?: boolean;
};

// S1 as apps/web/src/app/(site)/[locale]/page.tsx composes it, with mock content.
function HomeScreen({ notice = false }: HomeScreenProps) {
  return (
    <ScreenFrame>
      <div className="hb-screen__container">
        <Hero intro="Velg det som passer best. Vi finner riktig bompengeselskap eller utsteder for deg.">
          <PostcodeField
            action="/finn-bompengeselskap"
            name="postnummer"
            label="Finn ditt bompengeselskap"
            description="Skriv postnummeret der du bor, fire siffer. Vi lagrer det ikke."
            submitLabel="Finn selskap"
          />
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
          <TaskGrid tasks={homeTasks} headingLevel={3} />
        </section>

        <WhoDoesWhat
          heading="Avtalen din bestemmer hvem du kontakter"
          intro="Har du brikke og avtale, er det utstederen din. Uten avtale kommer fakturaen i posten fra bompengeselskapet som eier bomstasjonen."
          action={{ href: "/kontakt", label: "Finn ut hvem du skal kontakte" }}
          roles={[
            {
              id: "utsteder",
              title: "Utstederen din",
              who: "For eksempel Flyt eller SkyttelPASS",
              summary:
                "Sender fakturaen når du har brikke og avtale, og svarer på spørsmål om den.",
              when: "du har brikke og avtale.",
              mark: <PrikkenIcon name="tag" />,
            },
            {
              id: "bompengeselskap",
              title: "Bompengeselskapet",
              who: "Fjellinjen, Vegfinans, Ferde, Vegamot eller Bompengeselskap Nord",
              summary: "Eier bomstasjonen og sender fakturaen i posten når du ikke har avtale.",
              when: "du ikke har avtale, eller vil søke fritak.",
              mark: <PrikkenIcon name="toll" />,
              emphasis: true,
            },
            {
              id: "autopass",
              title: "AutoPASS",
              who: "Samarbeidet mellom bompengeselskapene",
              summary:
                "Samler informasjonen her. AutoPASS sender aldri SMS eller e-post med betalingskrav.",
              mark: <PrikkenIcon name="chat" />,
            },
          ]}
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
            action={{ href: "/brikke-og-avtale", label: "Skaff brikke og avtale" }}
          >
            Personbiler med brikke og avtale får 20 % rabatt. Nullutslippskjøretøy får 30–100 %,
            avhengig av prosjekt.
          </FactCard>
        </div>

        <AudienceDoors doors={audienceDoors} />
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
          "S1 Hjem (KONSEPT §6, canvas HjemDesktop2 og Hjem): spørsmålet «Hva skal du gjøre?» først, med postnummer som snarvei rett inn i Finn ditt bompengeselskap. Under kommer oppgavene med brukerens egne ord og Prikken-ikoner, «Hvem gjør hva?» på sand med Rett vei-linjen fra «Du» til prikken, to fakta på flatene signal-is og navy, og dørene for de fire målgruppene. Bunnen viser de fem bompengeselskapene med lik vekt. Siden er satt sammen av de samme komponentene som apps/web bruker; innholdet her er eksempeldata, i appen kommer overskrift, ingress, oppgaver og rabattregelen fra Sanity.",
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
