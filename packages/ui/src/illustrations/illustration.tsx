import { MOTIFS } from "./motifs";

export type IllustrationName = keyof typeof MOTIFS;

export const ILLUSTRATION_NAMES = Object.keys(MOTIFS) as IllustrationName[];

export function isIllustrationName(value: unknown): value is IllustrationName {
  return typeof value === "string" && Object.hasOwn(MOTIFS, value);
}

/** Bokmål descriptions, ready to pass as `title` when a motif carries meaning on its own. */
export const ILLUSTRATION_TITLES: Record<IllustrationName, string> = {
  bomstasjon: "Bil kjører under en bomstasjon som sender signal",
  brikke: "Frontrute med AutoPASS-brikke",
  "ditt-kort": "Mobil som viser kortet med selskapet som kan hjelpe deg",
  postnummer: "Kartnål over en vei",
  faktura: "Faktura som stikker opp av en konvolutt",
  utland: "Jordklode og et utenlandsk bilskilt",
  fritak: "Person i rullestol ved siden av en bil",
  tunge: "Lastebil med brikke i frontruten",
  klage: "Snakkeboble med hake og et svar",
  kontakt: "To personer som snakker sammen, en med hodesett og en med telefon",
  tur: "Vei fra start til mål som går under en bomstasjon, med mynter ved veien",
  eierskifte: "Bil sett forfra og bilnøkkelen som går fra én hånd til en annen",
};

/** The flat behind the motif (Egenart, move 6). Navy turns the line white. */
export type IllustrationSurface = "sand" | "ice" | "navy";

export type IllustrationProps = {
  name: IllustrationName;
  /**
   * Accessible name. Omit it when the illustration sits next to text that says the same
   * (the usual case): it is then decorative and hidden from assistive technology.
   */
  title?: string;
  surface?: IllustrationSurface;
  className?: string;
};

// «Offset-strek»: navy line, colour fills offset down-right, and the signal somewhere in every
// motif. Colours come from tokens via illustrations.css; no hooks, so it renders on the server.
export function Illustration({ name, title, surface, className }: IllustrationProps) {
  return (
    <svg
      className={className ? `pass-illu ${className}` : "pass-illu"}
      viewBox="0 0 200 190"
      fill="none"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-name={name}
      data-surface={surface}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {MOTIFS[name]}
    </svg>
  );
}
