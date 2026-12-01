import type { ReactNode } from "react";

// «Offset-strek» (Egenart, move 3): frontal, simple, warm. A navy line on a 200×190 grid, and
// colour fills printed 5 units down and to the right, like a print slightly out of register.
// Colours are never written here: fills name a role (data-fill) and illustrations.css maps
// the role to a --ds-* token, so the set follows the theme and colour scheme.

/** The colour layer, offset like a misregistered print. Drawn first, under the line. */
function Offset({ children }: { children: ReactNode }) {
  return (
    <g className="pass-illu__offset" transform="translate(5 5)" stroke="none">
      {children}
    </g>
  );
}

/** The line layer: navy (currentColor) stroke. */
function Ink({ children }: { children: ReactNode }) {
  return (
    <g className="pass-illu__ink" stroke="currentColor">
      {children}
    </g>
  );
}

/**
 * The logo's signal: a dot with three arcs opening down to the left. Every motif has one.
 * The arcs light up (signal colour) when a surrounding link is hovered or focused.
 */
function Signal({
  x = 180,
  y = 20,
  r = 10,
  step = 8,
}: {
  x?: number;
  y?: number;
  r?: number;
  step?: number;
}) {
  const radii = [r, r + step, r + 2 * step];
  return (
    <g className="pass-illu__signal">
      {radii.map((rad, i) => (
        <path
          key={rad}
          className="pass-illu__arc"
          data-arc={i + 1}
          d={`M${x - rad} ${y}A${rad} ${rad} 0 0 0 ${x} ${y + rad}`}
        />
      ))}
      <circle className="pass-illu__dot" cx={x} cy={y} r={4} fill="currentColor" stroke="none" />
    </g>
  );
}

const BUBBLE =
  "M40 36h100a12 12 0 0 1 12 12v68a12 12 0 0 1-12 12H82l-30 26v-26H40a12 12 0 0 1-12-12V48a12 12 0 0 1 12-12z";
const PIN = "M100 18c-21 0-37 16-37 36 0 27 37 64 37 64s37-37 37-64c0-20-16-36-37-36z";

export const MOTIFS = {
  // A car passes under a toll gantry; the reader talks to the tag (canvas: Egenart move 3).
  bomstasjon: (
    <>
      <Offset>
        <path data-fill="road" d="M20 182 80 78h40l60 104z" />
        <rect data-fill="signal" x="26" y="50" width="148" height="12" />
        <rect data-fill="sun" x="66" y="122" width="68" height="40" rx="10" />
      </Offset>
      <Ink>
        <path d="M20 182 80 78h40l60 104" />
        <path d="M100 84v8M100 172v8" />
        <path d="M32 182V62M168 182V62" />
        <rect x="26" y="50" width="148" height="12" />
        <rect x="88" y="62" width="24" height="10" />
        <path d="M74 122l8-18h36l8 18" />
        <rect x="66" y="122" width="68" height="40" rx="10" />
        <path d="M76 138h10M114 138h10" strokeWidth={2} />
        <circle cx="80" cy="164" r="7" fill="currentColor" />
        <circle cx="120" cy="164" r="7" fill="currentColor" />
        <Signal />
      </Ink>
    </>
  ),

  // The tag behind the rear-view mirror, seen from the driver's seat.
  brikke: (
    <>
      <Offset>
        <path data-fill="ice" d="M24 160 52 60h96l28 100z" />
        <rect data-fill="ink" x="122" y="66" width="20" height="30" rx="4" />
        <path data-fill="sun" d="M48 186a22 22 0 0 1 44 0z" />
      </Offset>
      <Ink>
        <path d="M24 160 52 60h96l28 100z" />
        <path d="M97 60v12" />
        <rect x="80" y="72" width="34" height="12" rx="6" data-fill="paper" />
        <rect x="122" y="66" width="20" height="30" rx="4" data-fill="signal" />
        <circle cx="135" cy="73" r="2.5" data-fill="paper" stroke="none" />
        <path d="M16 172h168" />
        <path d="M48 186a22 22 0 0 1 44 0" />
        <Signal />
      </Ink>
    </>
  ),

  // The answer: a phone showing «Ditt kort», the company that can help you.
  "ditt-kort": (
    <>
      <Offset>
        <circle data-fill="sun" cx="38" cy="58" r="20" />
        <rect data-fill="signal" x="62" y="14" width="76" height="164" rx="14" />
      </Offset>
      <Ink>
        <rect x="62" y="14" width="76" height="164" rx="14" data-fill="paper" />
        <rect x="72" y="32" width="56" height="96" rx="8" data-fill="sand" />
        <path d="M72 56V40a8 8 0 0 1 8-8h40a8 8 0 0 1 8 8v16z" data-fill="ice" />
        <path d="M80 44h20M80 68h40M80 78h28M80 88h34" strokeWidth={2} />
        <circle cx="120" cy="42" r="3" fill="currentColor" stroke="none" />
        <rect x="80" y="104" width="40" height="12" rx="6" fill="currentColor" />
        <path d="M90 164h20" />
        <Signal />
      </Ink>
    </>
  ),

  // A map pin over the road: «where are you registered?»
  postnummer: (
    <>
      <Offset>
        <path
          data-fill="sand"
          d="M8 182c4-30 30-56 76-60-16 22-34 42-48 60zM192 182c-4-30-30-56-76-60 16 22 34 42 48 60z"
        />
        <path data-fill="road" d="M36 182c30-22 50-34 56-60h16c6 26 26 38 56 60z" />
        <path data-fill="sun" d={PIN} />
      </Offset>
      <Ink>
        <path d="M14 122h70M116 122h70" strokeWidth={2} />
        <path d="M36 182c30-22 50-34 56-60M164 182c-30-22-50-34-56-60" />
        <path d="M100 130v50" strokeDasharray="6 9" />
        <path d={PIN} />
        <circle cx="100" cy="54" r="13" data-fill="paper" />
        <Signal />
      </Ink>
    </>
  ),

  // An invoice sticking out of its envelope.
  faktura: (
    <>
      <Offset>
        <rect data-fill="ice" x="52" y="28" width="96" height="80" />
        <rect data-fill="sun" x="30" y="72" width="140" height="94" rx="6" />
      </Offset>
      <Ink>
        <path d="M52 72V28h96v44" />
        <path d="M64 42h36M64 52h28M64 62h48" strokeWidth={2} />
        <rect x="112" y="38" width="24" height="12" rx="3" data-fill="signal" strokeWidth={2} />
        <rect x="30" y="72" width="140" height="94" rx="6" />
        <path d="M30 78l70 46 70-46" />
        <path d="M30 166l52-40M170 166l-52-40" strokeWidth={2} />
        <Signal />
      </Ink>
    </>
  ),

  // The globe and a foreign number plate: driving in Norway with a foreign vehicle.
  utland: (
    <>
      <Offset>
        <circle data-fill="ice" cx="80" cy="80" r="50" />
        <rect data-fill="sun" x="100" y="128" width="80" height="32" rx="5" />
      </Offset>
      <Ink>
        <circle cx="80" cy="80" r="50" />
        <path d="M30 80h100M36 56h88M36 104h88" strokeWidth={2} />
        <path d="M80 30c18 16 18 84 0 100M80 30c-18 16-18 84 0 100" strokeWidth={2} />
        <path d="M14 178h172" />
        <rect x="100" y="128" width="80" height="32" rx="5" data-fill="paper" />
        <path d="M112 128h-7a5 5 0 0 0-5 5v22a5 5 0 0 0 5 5h7z" data-fill="signal" />
        <path d="M124 138v12M134 138v12M146 138v12M156 138v12M166 138v12" strokeWidth={2} />
        <Signal />
      </Ink>
    </>
  ),

  // A wheelchair user next to the car: exemption for people with reduced mobility.
  fritak: (
    <>
      <Offset>
        <circle data-fill="signal" cx="60" cy="148" r="28" />
        <path data-fill="sun" d="M112 166v-24l14-24h40l12 24h6v24z" />
      </Offset>
      <Ink>
        <circle cx="60" cy="148" r="28" />
        <circle cx="60" cy="148" r="4" fill="currentColor" stroke="none" />
        <circle cx="58" cy="62" r="9" />
        <path d="M58 74v34h30l10 30h8" />
        <path d="M58 88l18 10" />
        <path d="M46 82v38" />
        <path d="M88 112l14 52" strokeWidth={2} />
        <circle cx="104" cy="170" r="6" />
        <path d="M112 166v-24l14-24h40l12 24h6v24z" />
        <path d="M130 138l8-12h22l8 12z" strokeWidth={2} />
        <circle cx="132" cy="168" r="8" fill="currentColor" />
        <circle cx="170" cy="168" r="8" fill="currentColor" />
        <path d="M16 178h170" />
        <Signal />
      </Ink>
    </>
  ),

  // A heavy vehicle, with its tag in the windscreen.
  tunge: (
    <>
      <Offset>
        <rect data-fill="sun" x="18" y="70" width="106" height="82" rx="4" />
        <path data-fill="ice" d="M124 152V96h30l24 28v28z" />
      </Offset>
      <Ink>
        <rect x="18" y="70" width="106" height="82" rx="4" />
        <path d="M30 88h82" strokeWidth={2} />
        <path d="M124 152V96h30l24 28v28z" />
        <path d="M134 104h18l16 18h-34z" strokeWidth={2} />
        <rect x="150" y="108" width="7" height="9" rx="1.5" data-fill="signal" strokeWidth={1.5} />
        <circle cx="44" cy="164" r="12" fill="currentColor" />
        <circle cx="74" cy="164" r="12" fill="currentColor" />
        <circle cx="156" cy="164" r="12" fill="currentColor" />
        <circle cx="44" cy="164" r="4" data-fill="paper" stroke="none" />
        <circle cx="74" cy="164" r="4" data-fill="paper" stroke="none" />
        <circle cx="156" cy="164" r="4" data-fill="paper" stroke="none" />
        <path d="M8 178h184" />
        <Signal />
      </Ink>
    </>
  ),

  // A speech bubble with a check, and a reply: your complaint is received and answered.
  klage: (
    <>
      <Offset>
        <path data-fill="ice" d={BUBBLE} />
        <rect data-fill="sun" x="118" y="130" width="62" height="38" rx="12" />
      </Offset>
      <Ink>
        <path d={BUBBLE} />
        <path d="M66 84l18 18 34-34" strokeWidth={6} />
        <rect x="118" y="130" width="62" height="38" rx="12" data-fill="paper" />
        <path d="M136 149h.01M149 149h.01M162 149h.01" strokeWidth={6} />
        <Signal />
      </Ink>
    </>
  ),

  // Two people talking: one with a headset, one on the phone. The signal connects them.
  kontakt: (
    <>
      <Offset>
        <path data-fill="ice" d="M24 168v-20a34 34 0 0 1 68 0v20z" />
        <path data-fill="sun" d="M108 168v-16a30 30 0 0 1 60 0v16z" />
      </Offset>
      <Ink>
        <circle cx="58" cy="88" r="18" />
        <path d="M24 168v-20a34 34 0 0 1 68 0v20" />
        <path d="M36 88a22 22 0 0 1 44 0" />
        <rect x="32" y="82" width="7" height="14" rx="3.5" fill="currentColor" />
        <path d="M36 96q2 12 16 12" strokeWidth={2} />
        <circle cx="138" cy="96" r="16" />
        <path d="M108 168v-16a30 30 0 0 1 60 0v16" />
        <rect x="154" y="82" width="12" height="22" rx="3" data-fill="signal" />
        <path d="M14 168h172" />
        <Signal x={110} y={36} />
      </Ink>
    </>
  ),
} satisfies Record<string, ReactNode>;
