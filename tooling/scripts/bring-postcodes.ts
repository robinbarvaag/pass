import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { type RoutingData, routingDataSchema } from "@autopass/core/routing";

// Usage: bun bring-postcodes.ts <Postnummerregister-ansi.txt>
// Source: https://www.bring.no/postnummerregister-ansi.txt (Latin-1, tab-separated).
const [input] = process.argv.slice(2);
if (!input) throw new Error("Pass the path to Postnummerregister-ansi.txt");

// Eksempeldata: county-level mapping (fylkesnummer = first two digits of kommunenummer).
// The client's postcode list replaces this; Akershus is split between Fjellinjen and Vegfinans in reality.
const BPS_BY_FYLKE: Record<string, string> = {
  "03": "fjellinjen",
  "31": "vegfinans",
  "32": "vegfinans",
  "33": "vegfinans",
  "34": "vegfinans",
  "39": "vegfinans",
  "40": "vegfinans",
  "11": "ferde",
  "42": "ferde",
  "46": "ferde",
  "15": "vegamot",
  "50": "vegamot",
  "18": "bpsnord",
  "55": "bpsnord",
  "56": "bpsnord",
};

const titleCase = (s: string) =>
  s
    .toLowerCase()
    .replace(/(^|[\s\-/])(\p{L})/gu, (_m, sep: string, c: string) => sep + c.toUpperCase());

const text = new TextDecoder("latin1").decode(readFileSync(input));
const kommuner: RoutingData["kommuner"] = {};
const postcodes: RoutingData["postcodes"] = {};
const skipped = new Set<string>();

for (const line of text.split(/\r?\n/)) {
  const [postnr, place, kommunenr, kommune, category] = line.split("\t");
  if (!postnr || !place || !kommunenr || !kommune || !category) continue;
  const bps = BPS_BY_FYLKE[kommunenr.slice(0, 2)];
  if (!bps) {
    skipped.add(`${kommunenr} ${kommune}`);
    continue;
  }
  kommuner[kommunenr] ??= { name: titleCase(kommune), bps };
  postcodes[postnr] = {
    place: titleCase(place),
    category: category as RoutingData["postcodes"][string]["category"],
    kommuner: [kommunenr],
  };
}

const data = routingDataSchema.parse({
  actors: {
    fjellinjen: { kind: "bps", name: "Fjellinjen" },
    vegfinans: { kind: "bps", name: "Vegfinans" },
    ferde: { kind: "bps", name: "Ferde" },
    vegamot: { kind: "bps", name: "Vegamot" },
    bpsnord: { kind: "bps", name: "Bompengeselskap Nord" },
    flyt: { kind: "issuer", name: "Flyt" },
    autosync: { kind: "issuer", name: "AutoSync" },
    // Same flag as the seed's actor-skyttelpass (tooling/scripts/sanity/build-seed.ts).
    skyttelpass: { kind: "issuer", name: "SkyttelPASS", supportsHeavyVehicles: true },
    tolltickets: { kind: "issuer", name: "Tolltickets" },
    oresundpay: { kind: "issuer", name: "ØresundPay" },
    brobizz: { kind: "issuer", name: "BroBizz" },
    ayvens: { kind: "issuer", name: "Ayvens" },
    epass24: { kind: "epass24", name: "Epass24" },
  },
  kommuner,
  postcodes,
  postcodeOverrides: {},
  stations: {},
  fritakTypes: {
    forflytningshemmet: { basis: "bosted" },
    buss: { basis: "prosjekt" },
    landbruk: { basis: "prosjekt" },
  },
});

const out = resolve(import.meta.dir, "../../packages/core/fixtures/demo-routing.json");
writeFileSync(out, `${JSON.stringify(data)}\n`);
console.log(
  `${Object.keys(data.postcodes).length} postcodes, ${Object.keys(data.kommuner).length} kommuner → ${out}`,
);
if (skipped.size) console.log(`Skipped (no BPS): ${[...skipped].join(", ")}`);
