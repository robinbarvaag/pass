import { z } from "zod";

export const actorKindSchema = z.enum(["bps", "issuer", "epass24"]);
export type ActorKind = z.infer<typeof actorKindSchema>;

export const postcodeCategorySchema = z.enum(["G", "B", "F", "P", "S"]);
export type PostcodeCategory = z.infer<typeof postcodeCategorySchema>;

export const fritakBasisSchema = z.enum(["bosted", "prosjekt"]);
export type FritakBasis = z.infer<typeof fritakBasisSchema>;

const id = z.string().min(1);
const kommunenr = z.string().regex(/^\d{4}$/);
const postcode = z.string().regex(/^\d{4}$/);

export const routingDataSchema = z
  .object({
    actors: z.record(
      id,
      z.object({
        kind: actorKindSchema,
        name: z.string(),
        supportsHeavyVehicles: z.boolean().optional(),
      }),
    ),
    kommuner: z.record(kommunenr, z.object({ name: z.string(), bps: id })),
    postcodes: z.record(
      postcode,
      z.object({
        place: z.string(),
        category: postcodeCategorySchema,
        kommuner: z.array(kommunenr).min(1),
      }),
    ),
    postcodeOverrides: z.record(postcode, id).default({}),
    stations: z.record(id, z.object({ name: z.string(), owner: id })),
    fritakTypes: z.record(id, z.object({ basis: fritakBasisSchema })),
  })
  .superRefine((data, ctx) => {
    const expectKind = (actorId: string, kind: ActorKind, path: (string | number)[]) => {
      const actor = data.actors[actorId];
      if (actor?.kind !== kind) {
        ctx.addIssue({ code: "custom", path, message: `"${actorId}" is not a ${kind} actor` });
      }
    };
    for (const [nr, k] of Object.entries(data.kommuner)) expectKind(k.bps, "bps", ["kommuner", nr]);
    for (const [pc, bps] of Object.entries(data.postcodeOverrides)) {
      expectKind(bps, "bps", ["postcodeOverrides", pc]);
    }
    for (const [sid, s] of Object.entries(data.stations))
      expectKind(s.owner, "bps", ["stations", sid]);
    for (const [pc, p] of Object.entries(data.postcodes)) {
      for (const nr of p.kommuner) {
        if (!data.kommuner[nr]) {
          ctx.addIssue({
            code: "custom",
            path: ["postcodes", pc],
            message: `Unknown kommune ${nr}`,
          });
        }
      }
    }
  });

export type RoutingData = z.infer<typeof routingDataSchema>;
export type ActorId = string;
export type FritakTypeId = string;

export type TaskId =
  /** «Finn ditt bompengeselskap»: bosted → BPS. */
  | "finn-bps"
  /** «Søk fritak»: fritakstype avgjør om vi ruter på bosted eller bomstasjon. */
  | "fritak"
  /** «Jeg har fått en faktura». */
  | "faktura"
  /** «Klag på passering eller faktura». */
  | "klage"
  /** «Hvem skal jeg kontakte?». */
  | "kontakt"
  /** «Skaff brikke / avtale». */
  | "brikke";

export type Answer<T> = T | "unknown";

export type RouteContext = {
  task: TaskId;
  hasAgreement?: Answer<boolean>;
  vehicleOrigin?: "no" | "foreign";
  heavyVehicle?: Answer<boolean>;
  invoiceSender?: Answer<ActorId>;
  issuer?: ActorId;
  fritakType?: Answer<FritakTypeId>;
  postcode?: string;
  kommunenr?: string;
  stationId?: string;
};

export type ReasonCode =
  | "bosted"
  | "postcodeOverride"
  | "invoiceSender"
  | "agreementIssuer"
  | "stationOwner"
  | "foreignNoAgreement";

export type HandoffPurpose = "fritak" | "faktura" | "klage" | "kontakt" | "avtale" | "registrering";

export type Question =
  | "kommune"
  | "invoiceSender"
  | "hasAgreement"
  | "issuer"
  | "station"
  | "fritakType"
  | "postcode"
  | "vehicleOrigin";

export type NoneReason =
  | "svalbard"
  | "invalidPostcode"
  | "unknownPostcode"
  | "poBox"
  | "unmappedKommune"
  | "unknownActor";

export type RouteVia = { kommunenr?: string; postcode?: string; stationId?: string };

export type RouteResult =
  | { kind: "actor"; actor: ActorId; reason: ReasonCode; handoff: HandoffPurpose; via?: RouteVia }
  | {
      kind: "choose";
      actors: ActorId[];
      reason: "chooseIssuer" | "heavyVehicleTagRequired";
      handoff: HandoffPurpose;
    }
  | { kind: "ask"; question: Question; options: string[] }
  | { kind: "none"; reason: NoneReason };
