import {
  Heading,
  Paragraph,
  PRIKKEN_ICON_NAMES,
  PrikkenIcon,
  type PrikkenIconName,
} from "@autopass/ui";
import type { CSSProperties, ReactNode } from "react";

// Helper blocks for the profile handbook MDX pages. Handbook only: never imported by apps.
// Static and server-renderable; text always carries the meaning, colour only supports it.

const BRAND = "brand";

export type PaletteName =
  | "accent"
  | "neutral"
  | "signal"
  | "sol"
  | "fjellinjen"
  | "vegfinans"
  | "ferde"
  | "vegamot"
  | "bpsnord"
  | "success";

/** One palette shown through its roles, each chip labelled with role and token. */
export function RoleRow({ color, name }: { color: PaletteName; name: string }) {
  const roles = [
    { kind: "base", label: "Base", token: "base-default + base-contrast-default" },
    { kind: "surface", label: "Flate", token: "surface-tinted + text-default" },
    { kind: "background", label: "Bakgrunn", token: "background-tinted + text-subtle" },
    { kind: "border", label: "Kant", token: "border-strong (≥ 3:1)" },
  ] as const;

  return (
    <section className="hb-block" data-color={color} aria-label={`Fargeroller for ${name}`}>
      <div className="hb-roles">
        {roles.map((role) => (
          <div key={role.kind} className={`hb-role hb-role--${role.kind}`}>
            <strong>
              {name} · {role.label}
            </strong>
            <span>Aa 5003</span>
          </div>
        ))}
      </div>
      <p className="hb-token">
        --ds-color-{color}-{roles.map((r) => r.token).join(" · ")}
      </p>
    </section>
  );
}

/** Egenart move 6: the four surfaces. Navy always carries the text on light surfaces. */
export function Surfaces() {
  const items = [
    { kind: "navy", name: "Navy", use: "Hero, svar, Ditt kort", token: "accent-base-default" },
    {
      kind: "ice",
      name: "Signal-is",
      use: "Hjelp, veiledning",
      token: "color-mix(signal-surface-tinted, signal-background-tinted)",
    },
    {
      kind: "sand",
      name: "Sand",
      use: "Forklaring, «slik fungerer det»",
      token: "color-mix(sol-background-tinted, neutral-background-tinted)",
    },
    {
      kind: "sun",
      name: "Kveldssol",
      use: "Bare pynt og «spar med avtale». Aldri tekstfarge.",
      token: "sol-base-default",
    },
  ] as const;

  return (
    <div className="hb-block hb-grid" style={{ "--hb-min": "11rem" } as CSSProperties}>
      {items.map((item) => (
        <div key={item.kind} className={`hb-surface hb-surface--${item.kind}`}>
          <strong>{item.name}</strong>
          <span>{item.use}</span>
          <span className="hb-token" style={{ color: "inherit" }}>
            {item.token}
          </span>
        </div>
      ))}
    </div>
  );
}

export type DoDontProps = {
  doTitle?: string;
  dontTitle?: string;
  dos: ReactNode[];
  donts: ReactNode[];
};

/** «Gjør» and «Unngå» side by side. The label text, not the colour, says which is which. */
export function DoDont({ doTitle = "Gjør", dontTitle = "Unngå", dos, donts }: DoDontProps) {
  return (
    <div className="hb-block hb-dodont">
      <section className="hb-rule" data-color="success" aria-label={doTitle}>
        <p className="hb-rule__label">
          <span aria-hidden="true">✓</span> {doTitle}
        </p>
        <ul>
          {dos.map((item, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static handbook list
            <li key={i}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="hb-rule" data-color="danger" aria-label={dontTitle}>
        <p className="hb-rule__label">
          <span aria-hidden="true">✕</span> {dontTitle}
        </p>
        <ul>
          {donts.map((item, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static handbook list
            <li key={i}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** The AutoPASS logo in its three approved settings. */
export function LogoUsage() {
  const src = `${BRAND}/autopass-logo.svg`;
  return (
    <div className="hb-block hb-logos">
      <figure className="hb-logo">
        <div className="hb-logo__clear">
          <img src={src} alt="AutoPASS-logo med frisone" width={80} height={128} />
        </div>
        <figcaption className="hb-caption">Frisone: bredden av «a» rundt hele logoen</figcaption>
      </figure>
      <figure className="hb-logo">
        <div className="hb-logo__navy">
          <img src={src} alt="AutoPASS-logo på navy flate" width={56} height={90} />
        </div>
        <figcaption className="hb-caption">På navy: tynn lys kant rundt brikka</figcaption>
      </figure>
      <figure className="hb-logo">
        <img src={src} alt="AutoPASS-logo i minste størrelse" width={24} height={38} />
        <figcaption className="hb-caption">Minst 24 px bred (hjørnemerket)</figcaption>
      </figure>
    </div>
  );
}

/** «AutoPASS i hjørnet»: three card kinds, one rule. */
export function BrandArchitecture() {
  const mark = `${BRAND}/autopass-logo.svg`;
  return (
    <div className="hb-block hb-grid" style={{ "--hb-min": "14rem" } as CSSProperties}>
      <section className="hb-arch hb-arch--navy" aria-label="Felles innhold">
        <p className="hb-eyebrow" style={{ color: "inherit" }}>
          autopass.no
        </p>
        <Heading level={3} data-size="xs" style={{ color: "inherit" }}>
          Felles svar
        </Heading>
        <Paragraph data-size="sm" style={{ color: "inherit" }}>
          Regler, rettigheter og plikter som gjelder alle. Navy kort med hvit tekst.
        </Paragraph>
      </section>
      <section className="hb-arch" data-color="ferde" aria-label="Bompengeselskap">
        <div className="hb-arch__head">
          <img src={`${BRAND}/bps/ferde.png`} alt="Ferde" />
          <span className="hb-arch__corner">
            <img src={mark} alt="AutoPASS" width={24} height={38} />
          </span>
        </div>
        <Heading level={3} data-size="xs">
          Ferde har saken
        </Heading>
        <Paragraph data-size="sm">
          Selskapets logo og farge bærer ansvaret. AutoPASS-merket i hjørnet viser at det er samme
          ordning.
        </Paragraph>
      </section>
      <section className="hb-arch" data-color="neutral" aria-label="Utsteder">
        <p className="hb-eyebrow">Godkjent AutoPASS-utsteder</p>
        <Heading level={3} data-size="xs">
          Har du avtale?
        </Heading>
        <Paragraph data-size="sm">
          Utstedere vises på nøytrale kort. Ingen egen farge, ingen rangering.
        </Paragraph>
      </section>
    </div>
  );
}

/** The ordbilde rule: bold «auto» over light, tracked «PASS». */
export function Wordmark() {
  return (
    <div className="hb-block hb-stage">
      <div className="hb-wordmark" aria-hidden="true">
        <span className="hb-wordmark__bold">auto</span>
        <span className="hb-wordmark__light">PASS</span>
      </div>
      <p className="hb-eyebrow">Etikett · Figtree 300–400 · versaler · sperret</p>
      <Heading level={3} data-size="lg" style={{ color: "var(--ds-color-accent-text-default)" }}>
        Hva skal du gjøre?
      </Heading>
      <Paragraph>
        Brødtekst i Figtree 400 med god linjeavstand. Korte setninger, du-form og brukerens egne
        ord.
      </Paragraph>
      <p className="hb-figures">5003 · 51 00 00 00</p>
    </div>
  );
}

const HEADINGS = ["2xl", "xl", "lg", "md", "sm", "xs", "2xs"] as const;
const BODIES = ["xl", "lg", "md", "sm", "xs"] as const;

/** DS heading and body scale, rendered with DS components so it always matches the tokens. */
export function TypeScale() {
  return (
    <div className="hb-block hb-scale">
      {HEADINGS.map((size) => (
        <div key={size} className="hb-scale__row">
          <span className="hb-token">--ds-heading-{size}-font-size</span>
          <Heading level={4} data-size={size}>
            Finn ditt bompengeselskap
          </Heading>
        </div>
      ))}
      {BODIES.map((size) => (
        <div key={size} className="hb-scale__row">
          <span className="hb-token">--ds-body-{size}-font-size</span>
          <Paragraph data-size={size}>
            Du betaler til selskapet der du er folkeregistrert.
          </Paragraph>
        </div>
      ))}
    </div>
  );
}

const SIZES = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 22, 26, 30] as const;

/** The DS size scale: one step is 4 px at the default size mode. */
export function SizeScale() {
  return (
    <div className="hb-block hb-sizes">
      {SIZES.map((n) => (
        <div key={n} className="hb-size">
          <span className="hb-token">
            size-{n} · {n * 4} px
          </span>
          <span
            className="hb-size__bar"
            aria-hidden="true"
            style={{ inlineSize: `var(--ds-size-${n})` }}
          />
        </div>
      ))}
    </div>
  );
}

const RADII = [
  { token: "sm", px: "4 px" },
  { token: "md", px: "8 px" },
  { token: "default", px: "12 px" },
  { token: "lg", px: "20 px" },
  { token: "xl", px: "28 px" },
  { token: "full", px: "pille" },
] as const;

export function RadiusScale() {
  return (
    <div className="hb-block hb-grid" style={{ "--hb-min": "8rem" } as CSSProperties}>
      {RADII.map((r) => (
        <div
          key={r.token}
          className="hb-shape"
          style={{ borderRadius: `var(--ds-border-radius-${r.token})` }}
        >
          <strong>{r.px}</strong>
          <span className="hb-token">border-radius-{r.token}</span>
        </div>
      ))}
    </div>
  );
}

const SHADOWS = ["xs", "sm", "md", "lg", "xl"] as const;

export function ShadowScale() {
  return (
    <div className="hb-block hb-grid" style={{ "--hb-min": "8rem" } as CSSProperties}>
      {SHADOWS.map((s) => (
        <div
          key={s}
          className="hb-shape hb-shape--shadow"
          style={{ boxShadow: `var(--ds-shadow-${s})` }}
        >
          <span className="hb-token">shadow-{s}</span>
        </div>
      ))}
    </div>
  );
}

const BREAKPOINTS = [
  { px: 390, name: "Mobil", note: "Én kolonne. Rett vei-linjen blir vertikal." },
  { px: 820, name: "Nettbrett", note: "To kolonner for oppgavefliser." },
  { px: 1440, name: "Desktop", note: "Innhold maks 1240 px, megameny fra 1024 px (64rem)." },
] as const;

export function Breakpoints() {
  return (
    <div className="hb-block hb-breakpoints">
      {BREAKPOINTS.map((b) => (
        <div key={b.px} className="hb-breakpoint">
          <span
            className="hb-breakpoint__bar"
            aria-hidden="true"
            style={{ inlineSize: `${(b.px / 1440) * 100}%` }}
          />
          <p>
            <strong>
              {b.name} {b.px}
            </strong>{" "}
            · <span className="hb-caption">{b.note}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

const PRIKKEN_LABELS: Record<PrikkenIconName, string> = {
  receipt: "Faktura",
  tag: "Brikke",
  wheelchair: "Fritak",
  toll: "Bomstasjon",
  "map-pin": "Postnummer",
  globe: "Utenlandsk",
  scale: "Klage",
  chat: "Kontakt",
  car: "Eierskifte",
  truck: "Tunge kjøretøy",
  coins: "Priser",
};

/** Prikken icon set. The first icon is shown active: its dot lights up in signal cyan. */
export function PrikkenGallery() {
  return (
    <ul className="hb-block hb-icons">
      {PRIKKEN_ICON_NAMES.map((name, i) => (
        <li key={name} className="hb-icon" data-active={i === 0 ? "" : undefined}>
          <PrikkenIcon name={name} />
          <span>
            {PRIKKEN_LABELS[name]}
            {i === 0 ? " (aktiv)" : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Signalvifta: a placeholder landscape inside the existing .pass-signal-mask (ui.css). */
export function SignalFanSketch() {
  return (
    <div className="hb-block hb-fan">
      <div className="pass-signal-mask hb-fan__mask">
        <svg viewBox="0 0 480 480" role="img" aria-label="Fotoplass: vei gjennom fjellandskap">
          <rect className="hb-fan__sky" width="480" height="480" />
          <path
            className="hb-fan__far"
            d="M0 300 L90 190 L170 260 L260 140 L360 250 L480 160 V480 H0 Z"
          />
          <path className="hb-fan__near" d="M0 360 L120 280 L220 330 L330 250 L480 320 V480 H0 Z" />
          <path
            className="hb-fan__road"
            d="M300 480 C300 420, 250 400, 270 340 C285 300, 330 290, 340 250"
            strokeWidth="26"
            fill="none"
          />
          <path
            className="hb-fan__lane"
            d="M300 480 C300 420, 250 400, 270 340 C285 300, 330 290, 340 250"
            strokeWidth="2"
            strokeDasharray="10 10"
            fill="none"
          />
        </svg>
      </div>
      <span className="hb-fan__dot" aria-hidden="true" />
    </div>
  );
}

/** Rett vei-linjen sketch: a dashed road that ends in the dot (decorative). */
export function RoadSketch() {
  const d = "M40 0 C40 90, 300 60, 300 150 S 560 210, 540 300";
  return (
    <div className="hb-block hb-stage hb-stage--tinted">
      <svg className="hb-road" viewBox="0 0 600 320" fill="none" aria-hidden="true">
        <path className="hb-road__bed" d={d} strokeWidth="34" strokeLinecap="round" />
        <path className="hb-road__line" d={d} strokeWidth="3" strokeDasharray="14 12" />
        <circle className="hb-road__stop" cx="300" cy="150" r="14" />
        <circle className="hb-road__stop-core" cx="300" cy="150" r="5" />
        <circle className="hb-road__stop" cx="540" cy="300" r="14" />
        <circle className="hb-road__stop-core" cx="540" cy="300" r="5" />
      </svg>
      <p className="hb-caption">
        Stopp 1: «Hva gjelder det?» · Stopp 2: Ditt kort. Linjen er dekor (aria-hidden); stegene
        står alltid som tekst.
      </p>
    </div>
  );
}
