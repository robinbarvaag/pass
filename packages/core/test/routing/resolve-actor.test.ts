import { describe, expect, it } from "vitest";
import {
  type RouteContext,
  type RouteResult,
  resolveActor,
  routingDataSchema,
} from "../../src/routing";
import { sample } from "./sample-data";

const actor = (id: string, reason: string, handoff: string) =>
  expect.objectContaining({ kind: "actor", actor: id, reason, handoff });
const ask = (question: string) => expect.objectContaining({ kind: "ask", question });
const none = (reason: string): RouteResult => ({ kind: "none", reason }) as RouteResult;

const golden: [string, RouteContext, unknown][] = [
  // Finn ditt bompengeselskap (bosted)
  ["asks for postcode first", { task: "finn-bps" }, ask("postcode")],
  [
    "Oslo street postcode → Fjellinjen",
    { task: "finn-bps", postcode: "0150" },
    actor("fjellinjen", "bosted", "fritak"),
  ],
  ["Bergen → Ferde", { task: "finn-bps", postcode: "5003" }, actor("ferde", "bosted", "fritak")],
  [
    "Trondheim → Vegamot",
    { task: "finn-bps", postcode: "7010" },
    actor("vegamot", "bosted", "fritak"),
  ],
  ["Bodø → BPS Nord", { task: "finn-bps", postcode: "8006" }, actor("bpsnord", "bosted", "fritak")],
  [
    "category B counts as residence",
    { task: "finn-bps", postcode: "1383" },
    actor("vegfinans", "bosted", "fritak"),
  ],
  [
    "category F counts as residence",
    { task: "finn-bps", postcode: "5020" },
    actor("ferde", "bosted", "fritak"),
  ],
  [
    "surrounding whitespace is tolerated",
    { task: "finn-bps", postcode: " 0150 " },
    actor("fjellinjen", "bosted", "fritak"),
  ],
  ["postbox → poBox", { task: "finn-bps", postcode: "0101" }, none("poBox")],
  ["service number → poBox", { task: "finn-bps", postcode: "0024" }, none("poBox")],
  ["Svalbard lower bound", { task: "finn-bps", postcode: "9170" }, none("svalbard")],
  ["Svalbard upper bound", { task: "finn-bps", postcode: "9179" }, none("svalbard")],
  ["unknown postcode", { task: "finn-bps", postcode: "0000" }, none("unknownPostcode")],
  ["three digits is invalid", { task: "finn-bps", postcode: "150" }, none("invalidPostcode")],
  ["letters are invalid", { task: "finn-bps", postcode: "01a0" }, none("invalidPostcode")],
  [
    "override beats kommune mapping",
    { task: "finn-bps", postcode: "1337" },
    actor("fjellinjen", "postcodeOverride", "fritak"),
  ],
  [
    "shared postcode, same BPS → no question",
    { task: "finn-bps", postcode: "1390" },
    actor("vegfinans", "bosted", "fritak"),
  ],
  [
    "shared postcode across BPS → ask kommune",
    { task: "finn-bps", postcode: "1480" },
    { kind: "ask", question: "kommune", options: ["3232", "0301"] },
  ],
  [
    "kommune answer resolves ambiguity",
    { task: "finn-bps", postcode: "1480", kommunenr: "0301" },
    actor("fjellinjen", "bosted", "fritak"),
  ],
  [
    "kommune outside postcode is ignored",
    { task: "finn-bps", postcode: "1480", kommunenr: "4601" },
    ask("kommune"),
  ],
  [
    "kommune alone (map or geolocation)",
    { task: "finn-bps", kommunenr: "5001" },
    actor("vegamot", "bosted", "fritak"),
  ],
  ["unknown kommune alone", { task: "finn-bps", kommunenr: "9999" }, none("unmappedKommune")],

  // Søk fritak
  ["fritak asks type first", { task: "fritak" }, ask("fritakType")],
  [
    "HC exemption routes on residence",
    { task: "fritak", fritakType: "forflytningshemmet", postcode: "5003" },
    actor("ferde", "bosted", "fritak"),
  ],
  [
    "HC exemption without postcode asks for it",
    { task: "fritak", fritakType: "forflytningshemmet" },
    ask("postcode"),
  ],
  ["project exemption asks for station", { task: "fritak", fritakType: "buss" }, ask("station")],
  [
    "project exemption → station owner",
    { task: "fritak", fritakType: "landbruk", stationId: "e6-ranheim" },
    actor("vegamot", "stationOwner", "fritak"),
  ],
  [
    "unknown type falls back to residence",
    { task: "fritak", fritakType: "unknown", postcode: "8006" },
    actor("bpsnord", "bosted", "fritak"),
  ],
  ["unrecognised type re-asks", { task: "fritak", fritakType: "elbil" }, ask("fritakType")],

  // Faktura
  ["faktura asks for sender", { task: "faktura" }, ask("invoiceSender")],
  [
    "BPS letterhead → that BPS",
    { task: "faktura", invoiceSender: "vegfinans" },
    actor("vegfinans", "invoiceSender", "faktura"),
  ],
  [
    "issuer letterhead → that issuer",
    { task: "faktura", invoiceSender: "flyt" },
    actor("flyt", "invoiceSender", "faktura"),
  ],
  [
    "unknown sender asks about agreement",
    { task: "faktura", invoiceSender: "unknown" },
    ask("hasAgreement"),
  ],
  [
    "unknown sender, no agreement → station",
    { task: "faktura", invoiceSender: "unknown", hasAgreement: false, stationId: "bergen-nord-12" },
    actor("ferde", "stationOwner", "faktura"),
  ],
  [
    "unknown sender, agreement → asks issuer",
    { task: "faktura", invoiceSender: "unknown", hasAgreement: true },
    ask("issuer"),
  ],
  ["sender not in data", { task: "faktura", invoiceSender: "acme" }, none("unknownActor")],

  // Klage
  ["klage asks about agreement", { task: "klage" }, ask("hasAgreement")],
  [
    "klage with agreement → issuer",
    { task: "klage", hasAgreement: true, issuer: "skyttelpass" },
    actor("skyttelpass", "agreementIssuer", "klage"),
  ],
  [
    "klage with agreement, issuer from invoice",
    { task: "klage", hasAgreement: true, invoiceSender: "flyt" },
    actor("flyt", "agreementIssuer", "klage"),
  ],
  [
    "klage with agreement, BPS is not an issuer",
    { task: "klage", hasAgreement: true, issuer: "ferde" },
    ask("issuer"),
  ],
  [
    "klage without agreement → station owner",
    { task: "klage", hasAgreement: false, stationId: "oslo-ring1-01" },
    actor("fjellinjen", "stationOwner", "klage"),
  ],
  [
    "klage, unknown agreement → letterhead decides",
    { task: "klage", hasAgreement: "unknown", invoiceSender: "vegamot" },
    actor("vegamot", "invoiceSender", "klage"),
  ],
  [
    "klage, unknown agreement and sender → ask sender",
    { task: "klage", hasAgreement: "unknown" },
    ask("invoiceSender"),
  ],

  // Hvem skal jeg kontakte?
  ["kontakt asks about agreement", { task: "kontakt" }, ask("hasAgreement")],
  [
    "kontakt without agreement asks origin",
    { task: "kontakt", hasAgreement: false },
    ask("vehicleOrigin"),
  ],
  [
    "foreign light vehicle → Epass24",
    { task: "kontakt", hasAgreement: false, vehicleOrigin: "foreign" },
    actor("epass24", "foreignNoAgreement", "registrering"),
  ],
  [
    "foreign heavy vehicle must get a tag",
    { task: "kontakt", hasAgreement: false, vehicleOrigin: "foreign", heavyVehicle: true },
    {
      kind: "choose",
      actors: ["skyttelpass", "brobizz"],
      reason: "heavyVehicleTagRequired",
      handoff: "avtale",
    },
  ],
  [
    "Norwegian, no agreement → invoice sender",
    { task: "kontakt", hasAgreement: false, vehicleOrigin: "no", invoiceSender: "bpsnord" },
    actor("bpsnord", "invoiceSender", "kontakt"),
  ],
  [
    "Norwegian, no agreement, no invoice → station",
    { task: "kontakt", hasAgreement: false, vehicleOrigin: "no", invoiceSender: "unknown" },
    ask("station"),
  ],

  // Brikke
  [
    "brikke lists all issuers",
    { task: "brikke" },
    {
      kind: "choose",
      actors: ["flyt", "skyttelpass", "brobizz"],
      reason: "chooseIssuer",
      handoff: "avtale",
    },
  ],
  [
    "heavy vehicle filters issuers",
    { task: "brikke", heavyVehicle: true },
    expect.objectContaining({ actors: ["skyttelpass", "brobizz"] }),
  ],
];

describe("resolveActor golden cases (eksempeldata)", () => {
  it.each(golden)("%s", (_name, ctx, expected) => {
    expect(resolveActor(ctx, sample)).toEqual(expected);
  });

  it("is deterministic", () => {
    const ctx: RouteContext = { task: "finn-bps", postcode: "1480" };
    expect(resolveActor(ctx, sample)).toEqual(resolveActor(ctx, sample));
  });

  it("every resolved actor exists in the data", () => {
    for (const [, ctx] of golden) {
      const r = resolveActor(ctx, sample);
      if (r.kind === "actor") expect(sample.actors[r.actor]).toBeDefined();
      if (r.kind === "choose") for (const a of r.actors) expect(sample.actors[a]).toBeDefined();
    }
  });
});

describe("routingDataSchema", () => {
  const base = {
    actors: { a: { kind: "bps", name: "A" }, i: { kind: "issuer", name: "I" } },
    kommuner: { "0301": { name: "Oslo", bps: "a" } },
    postcodes: { "0150": { place: "Oslo", category: "G", kommuner: ["0301"] } },
    stations: {},
    fritakTypes: {},
  };

  it("accepts consistent data and defaults overrides", () => {
    expect(routingDataSchema.parse(base).postcodeOverrides).toEqual({});
  });

  it("rejects a kommune mapped to a non-BPS actor", () => {
    const bad = { ...base, kommuner: { "0301": { name: "Oslo", bps: "i" } } };
    expect(routingDataSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects a postcode pointing to an unknown kommune", () => {
    const bad = {
      ...base,
      postcodes: { "0150": { place: "Oslo", category: "G", kommuner: ["9999"] } },
    };
    expect(routingDataSchema.safeParse(bad).success).toBe(false);
  });
});
