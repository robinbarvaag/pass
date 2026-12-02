import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { AssistantActorCard, AssistantFlowCard, AssistantTollCard } from "./action-cards";
import { AssistantPanel } from "./assistant-panel";
import { ASSISTANT_LABELS_NB, type AssistantTurnView } from "./types";

const ferde: AssistantTurnView = {
  id: "t1",
  question: "Jeg har fått faktura fra Ferde, hvem kontakter jeg?",
  answer:
    "Fakturaen kommer fra **Ferde**, så det er Ferde du kontakter om den [1]. Uten brikke og avtale sender bompengeselskapet som eier bomstasjonen fakturaen i posten [2].\n\n- Se fakturaen og betal hos Ferde\n- Mener du den er feil, kan du [klage](/klage) [3]",
  cards: [
    {
      kind: "actor",
      name: "Ferde",
      color: "ferde",
      logo: "/brand/bps/ferde.png",
      reason: "Fordi fakturaen kom fra Ferde.",
      action: {
        href: "https://www.ferde.no/faktura",
        label: "Se fakturaen hos Ferde",
        destination: "ferde.no",
      },
      phone: "51 00 00 00",
      wrongCompanyHref: "/faktura",
    },
  ],
  sources: [
    { n: 1, title: "Jeg har fått en faktura", url: "/faktura", lang: "nb" },
    { n: 2, title: "Betaling", url: "/betaling", lang: "nb" },
    { n: 3, title: "Klage", url: "/klage", lang: "nn" },
  ],
  status: "done",
  masked: 0,
};

const followUp: AssistantTurnView = {
  id: "t2",
  question: "Hva om jeg har brikke?",
  answer:
    "Har du brikke og avtale, kommer fakturaen fra utstederen din, ikke fra Ferde [1]. Da er det utstederen du kontakter.",
  cards: [
    {
      kind: "flow",
      title: "Jeg har fått en faktura",
      href: "/faktura?avtale=ja",
      prefilled: ["Brikke og avtale: ja"],
    },
  ],
  sources: [{ n: 1, title: "Betaling", url: "/betaling", lang: "nb" }],
  status: "done",
  masked: 0,
};

const meta = {
  title: "Mønstre/Assistent/AssistantPanel",
  component: AssistantPanel,
  args: {
    turns: [],
    interactive: true,
    busy: false,
    value: "",
    onValueChange: () => {},
    onAsk: () => {},
    onStop: () => {},
    onReset: () => {},
    announcement: "",
    lang: "nb",
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Opsjon 2 (PLAN §6.9, K42/K43). Assistenten står i samme flate som «Søk eller spør», under søkeresultatene, og er ingen chatboble. Panelet er KI-merket, sier «Ikke skriv personopplysninger» før første spørsmål, og viser samtalen som en nummerert liste langs Rett vei-linjen: spørsmålet er en overskrift, svaret strømmes, og det verktøyene fant, vises som handlingskort under svaret. Fokus blir i feltet mens svaret kommer; «Stopp» eller Escape stopper det. Skjermlesere får «Svar klart» når svaret er ferdig, ikke hvert ord.",
      },
    },
  },
} satisfies Meta<typeof AssistantPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FørFørsteSpørsmål: Story = { name: "Før første spørsmål" };

export const MedOppfølging: Story = {
  name: "Dialog med oppfølgingsspørsmål",
  args: { turns: [ferde, followUp], announcement: "Svar klart." },
};

export const Strømmer: Story = {
  name: "Svaret strømmer",
  args: {
    busy: true,
    turns: [
      {
        ...ferde,
        answer: "Fakturaen kommer fra **Ferde**, så det er Ferde du",
        cards: [],
        sources: [],
        status: "streaming",
      },
    ],
  },
};

export const Maskert: Story = {
  name: "Personopplysninger fjernet",
  args: {
    turns: [
      {
        ...ferde,
        question: "Bilen min [registreringsnummer] fikk faktura, ring meg på [telefonnummer]",
        masked: 2,
        answer:
          "Jeg kan ikke se fakturaer eller saker, og du trenger ikke dele registreringsnummer eller telefonnummer her. Ferde kan hjelpe deg med fakturaen [1].",
      },
    ],
  },
};

export const UtenJavaScript: Story = {
  name: "Uten JavaScript (serverens HTML)",
  args: { interactive: false },
};

const STREAM =
  "Med brikke og avtale får personbiler 20 % rabatt i alle bomstasjoner merket med AutoPASS [1]. Du skaffer brikke hos en utsteder du velger selv.";

/** Plays a scripted answer word by word, so the motion and the live region can be tried. */
function Interactive() {
  const [turns, setTurns] = useState<AssistantTurnView[]>([]);
  const [value, setValue] = useState("Hva koster det med brikke?");
  const [busy, setBusy] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  });

  function ask(question: string) {
    const id = `t${turns.length + 1}`;
    const words = STREAM.split(" ");
    let i = 0;
    setValue("");
    setBusy(true);
    setAnnouncement(ASSISTANT_LABELS_NB.answering);
    setTurns((all) => [
      ...all,
      { id, question, answer: "", cards: [], sources: [], status: "streaming", masked: 0 },
    ]);
    timer.current = setInterval(() => {
      i++;
      const done = i >= words.length;
      setTurns((all) =>
        all.map((t) =>
          t.id !== id
            ? t
            : {
                ...t,
                answer: words.slice(0, i).join(" "),
                ...(done
                  ? {
                      status: "done" as const,
                      sources: [
                        { n: 1, title: "Rabatt med brikke", url: "/rabatt-med-brikke", lang: "nn" },
                      ],
                    }
                  : {}),
              },
        ),
      );
      if (done && timer.current) {
        clearInterval(timer.current);
        setBusy(false);
        setAnnouncement(ASSISTANT_LABELS_NB.ready);
      }
    }, 80);
  }

  return (
    <AssistantPanel
      turns={turns}
      interactive
      busy={busy}
      value={value}
      onValueChange={setValue}
      onAsk={ask}
      onStop={() => {
        if (timer.current) clearInterval(timer.current);
        setBusy(false);
        setTurns((all) =>
          all.map((t) => (t.status === "streaming" ? { ...t, status: "stopped" } : t)),
        );
        setAnnouncement(ASSISTANT_LABELS_NB.stopped);
      }}
      onReset={() => {
        setTurns([]);
        setAnnouncement("");
      }}
      announcement={announcement}
      lang="nb"
    />
  );
}

export const Prøv: Story = { name: "Prøv (skriptet svar)", render: () => <Interactive /> };

export const Handlingskort: Story = {
  name: "Handlingskort",
  render: () => (
    <div
      style={{
        display: "grid",
        gap: "var(--ds-size-4)",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 17rem), 1fr))",
        maxInlineSize: "52rem",
      }}
    >
      <AssistantActorCard
        card={ferde.cards[0] as Extract<AssistantTurnView["cards"][number], { kind: "actor" }>}
        labels={ASSISTANT_LABELS_NB}
        headingLevel={3}
      />
      <AssistantFlowCard
        card={{
          kind: "flow",
          title: "Finn ditt bompengeselskap",
          href: "/finn-ditt-bompengeselskap?postnummer=5003",
          prefilled: ["Postnummer: 5003"],
        }}
        labels={ASSISTANT_LABELS_NB}
        headingLevel={3}
      />
      <AssistantTollCard
        card={{
          kind: "toll",
          from: "Bergen lufthavn Flesland",
          to: "Bergen sentrum",
          trip: "Personbil, bensin/diesel, 2. desember kl. 07.30",
          withAgreement: 56,
          withoutAgreement: 70,
          savings: 14,
          passages: 4,
          incomplete: false,
          href: "/bompengekalkulator?fra=bergen-lufthavn&til=bergen-sentrum#resultat",
        }}
        labels={ASSISTANT_LABELS_NB}
        headingLevel={3}
      />
    </div>
  ),
};
