import type { Meta, StoryObj } from "@storybook/react-vite";
import { brand } from "../flow/story-data";
import { ActorCard, type ActorCardProps } from "./actor-card";

const autopassMark = <img src={brand.autopass} alt="Del av AutoPASS-ordningen" />;
// The heading names the company, so the logo next to it is decorative.
const logo = (src: string) => <img src={src} alt="" />;

const bps = {
  ferde: {
    name: "Ferde",
    color: "ferde",
    logo: logo(brand.ferde),
    reason:
      "Du er folkeregistrert i Bergen kommune. Fritak for forflytningshemmede behandles av bompengeselskapet der du bor.",
    prepare: [
      "Parkeringstillatelse for forflytningshemmede",
      "Brikkenummer og registreringsnummer",
      "Avtale med en utsteder, i samme navn som tillatelsen",
    ],
    action: { href: "https://ferde.no/", label: "Søk fritak hos Ferde", destination: "ferde.no" },
    reviewed: "Sist kontrollert 1. desember 2026 av Ferde",
  },
  fjellinjen: {
    name: "Fjellinjen",
    color: "fjellinjen",
    logo: logo(brand.fjellinjen),
    reason:
      "Fakturaen kom fra Fjellinjen, og du har ikke brikkeavtale. Spørsmål om fakturaen og betalingen går til bompengeselskapet som eier bomstasjonen.",
    prepare: ["Fakturanummer", "Registreringsnummer"],
    action: {
      href: "https://www.fjellinjen.no/",
      label: "Betal eller spør Fjellinjen",
      destination: "fjellinjen.no",
    },
    reviewed: "Sist kontrollert 1. desember 2026 av Fjellinjen",
  },
  vegfinans: {
    name: "Vegfinans",
    color: "vegfinans",
    logo: logo(brand.vegfinans),
    reason:
      "Du er folkeregistrert i Porsgrunn kommune. Vegfinans behandler fritak for forflytningshemmede i Bypakke Grenland.",
    prepare: ["Parkeringstillatelse for forflytningshemmede", "Brikkenummer"],
    action: {
      href: "https://www.vegfinans.no/",
      label: "Søk fritak hos Vegfinans",
      destination: "vegfinans.no",
    },
  },
  vegamot: {
    name: "Vegamot",
    color: "vegamot",
    logo: logo(brand.vegamot),
    reason:
      "Du er folkeregistrert i Trondheim kommune. Vegamot behandler fritak for forflytningshemmede i Miljøpakka Trondheim.",
    prepare: ["Parkeringstillatelse for forflytningshemmede", "Brikkenummer"],
    action: {
      href: "https://www.vegamot.no/",
      label: "Søk fritak hos Vegamot",
      destination: "vegamot.no",
    },
  },
  bpsnord: {
    name: "Bompengeselskap Nord",
    color: "bpsnord",
    logo: logo(brand.bpsnord),
    reason:
      "Du er folkeregistrert i Bodø kommune. Bompengeselskap Nord behandler fritak for forflytningshemmede i Bypakke Bodø.",
    prepare: ["Parkeringstillatelse for forflytningshemmede", "Brikkenummer"],
    action: {
      href: "https://bpsnord.no/",
      label: "Søk fritak hos Bompengeselskap Nord",
      destination: "bpsnord.no",
    },
  },
} satisfies Record<string, ActorCardProps>;

const meta = {
  title: "Mønstre/Aktør/ActorCard",
  component: ActorCard,
  parameters: {
    docs: {
      description: {
        component:
          "Aktørkortet («Ditt kort», S3) er der alle veier ender: hvem som kan hjelpe deg, hvorfor akkurat dem, hva du må ha klart og én tydelig knapp videre, med beskjed om at du forlater autopass.no. Bompengeselskapene får sin egen farge i toppfeltet og logoen sin, med AutoPASS-merket i høyre hjørne («AutoPASS i hjørnet», etter AutoPASS sine logoregler). Fargen er bare en markør: logo og navn bærer alltid identiteten (WCAG 1.4.1). Utstedere og Epass24 får nøytrale kort. Bruk kortet på utfallssider og etter postnummer, aldri som pynt.",
      },
    },
  },
  args: { ...bps.ferde, endorsement: autopassMark, wrongCompanyHref: "/kontakt" },
} satisfies Meta<typeof ActorCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ferde: Story = {};

export const Fjellinjen: Story = {
  args: { ...bps.fjellinjen, endorsement: autopassMark },
};

export const Vegfinans: Story = {
  args: { ...bps.vegfinans, endorsement: autopassMark },
};

export const Vegamot: Story = {
  args: { ...bps.vegamot, endorsement: autopassMark },
};

export const BompengeselskapNord: Story = {
  name: "Bompengeselskap Nord",
  args: { ...bps.bpsnord, endorsement: autopassMark },
};

export const AlleFemBompengeselskap: Story = {
  name: "Alle fem bompengeselskap",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        story:
          "Fem farger som ligner (navy, teal, grønn). Derfor står logo og navn alltid først, og fargen bare i toppfeltet.",
      },
    },
  },
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 22rem), 1fr))",
        gap: "var(--ds-size-6)",
        padding: "var(--ds-size-6)",
      }}
    >
      {Object.values(bps).map((card) => (
        <ActorCard key={card.name} {...card} endorsement={autopassMark} headingLevel={3} />
      ))}
    </div>
  ),
};

export const Utsteder: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Med avtale går du til utstederen. Nøytralt kort uten BPS-farge og uten AutoPASS-hjørnet, med «Godkjent AutoPASS-utsteder» som etikett.",
      },
    },
  },
  args: {
    name: "SkyttelPASS",
    color: "neutral",
    logo: undefined,
    endorsement: undefined,
    labels: { eyebrow: "Godkjent AutoPASS-utsteder" },
    reason:
      "Du har brikkeavtale med SkyttelPASS. Spørsmål om fakturaen, betaling, brikken og avtalen går til dem, ikke til bompengeselskapet.",
    prepare: ["Kundenummer eller brikkenummer"],
    action: {
      href: "https://skyttelpass.no/",
      label: "Kontakt SkyttelPASS",
      destination: "skyttelpass.no",
    },
    contact: { phone: "+47 55 30 00 30" },
    reviewed: "Sist kontrollert 1. desember 2026",
  },
};

export const Epass24: Story = {
  parameters: {
    docs: {
      description: {
        story: "Utenlandsk kjøretøy uten brikke går til Epass24.",
      },
    },
  },
  args: {
    name: "Epass24",
    color: "neutral",
    logo: undefined,
    endorsement: undefined,
    labels: { eyebrow: "For utenlandske kjøretøy" },
    reason:
      "Kjøretøyet ditt er registrert i utlandet og har ikke AutoPASS-brikke. Epass24 håndterer passeringene for kjøretøy som er registrert hos dem.",
    prepare: ["Registreringsnummer og land", "Datoen du passerte"],
    action: {
      href: "https://www.epass24.com/customer-support",
      label: "Gå til Epass24",
      destination: "epass24.com",
    },
    contact: { phone: "+46 8 44 68 00 00" },
    reviewed: "Sist kontrollert 1. desember 2026",
  },
};

export const UtenSjekkliste: Story = {
  name: "Uten sjekkliste og kontakt",
  render: () => {
    const { prepare: _prepare, ...card } = bps.fjellinjen;
    return <ActorCard {...card} endorsement={autopassMark} />;
  },
};

export const SomUnderseksjon: Story = {
  name: "Under en h2 (headingLevel 3)",
  args: { headingLevel: 3 },
};

export const Mobil: Story = {
  globals: { viewport: { value: "mobil" } },
};

export const DittKort: Story = {
  name: "Ditt kort (h1 i kortet)",
  parameters: {
    docs: {
      description: {
        story:
          "S3 «Ditt kort» (Kort.dc.html): kortet bærer sidens h1, «Ferde kan hjelpe deg», og «Hvorfor» og «Dette trenger du» blir h2. Knappen fyller bredden med ekstern-lenke-ikonet, og beskjeden om at du forlater autopass.no står sentrert under den uten et ikon til.",
      },
    },
  },
  args: {
    ...bps.ferde,
    title: "Ferde kan hjelpe deg",
    headingLevel: 1,
    endorsement: autopassMark,
    wrongCompanyHref: "/finn-bompengeselskap",
    reviewed: "Sist kontrollert 1. desember 2026",
  },
};
