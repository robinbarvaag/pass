// Code-owned vocabularies. No Sanity imports: shared by schema, queries, seed and Next.
import type { ActorKind, HandoffPurpose, TaskId } from "@autopass/core/routing";

type Option<V extends string> = { readonly value: V; readonly title: string };

export const ENGINE_TASKS = [
  { value: "finn-bps", title: "Finn bompengeselskap" },
  { value: "fritak", title: "Fritak" },
  { value: "faktura", title: "Faktura" },
  { value: "klage", title: "Klage" },
  { value: "kontakt", title: "Kontakt" },
  { value: "brikke", title: "Brikke og avtale" },
] as const satisfies readonly Option<TaskId>[];

export const AUDIENCES = [
  { value: "privatperson", title: "Privatperson" },
  { value: "bedrift", title: "Bedrift" },
  { value: "utenlandsk", title: "Utenlandsk bilist" },
  { value: "fritak", title: "Har rett på fritak" },
] as const satisfies readonly Option<string>[];

export const AGREEMENT = [
  { value: "med-avtale", title: "Med avtale (avtalekunde)" },
  { value: "uten-avtale", title: "Uten avtale (fullpriskunde)" },
] as const satisfies readonly Option<string>[];

export type ActorKindWithAuthority = ActorKind | "authority";

export const ACTOR_KINDS = [
  { value: "bps", title: "Bompengeselskap" },
  { value: "issuer", title: "Utsteder" },
  { value: "epass24", title: "Epass24" },
  { value: "authority", title: "Myndighet" },
] as const satisfies readonly Option<ActorKindWithAuthority>[];

/** Token colour keys from @autopass/tokens (theme «signal»). */
export const COLOR_KEYS = [
  { value: "fjellinjen", title: "Fjellinjen" },
  { value: "vegfinans", title: "Vegfinans" },
  { value: "ferde", title: "Ferde" },
  { value: "vegamot", title: "Vegamot" },
  { value: "bpsnord", title: "Bompengeselskap Nord" },
  { value: "accent", title: "AutoPASS (standard)" },
] as const satisfies readonly Option<string>[];

export const HANDOFF_PURPOSES = [
  { value: "avtale", title: "Avtale og brikke" },
  { value: "faktura", title: "Faktura" },
  { value: "fritak", title: "Fritak" },
  { value: "klage", title: "Klage" },
  { value: "kontakt", title: "Kontakt" },
  { value: "registrering", title: "Registrering (utenlandsk kjøretøy)" },
] as const satisfies readonly Option<HandoffPurpose>[];

export const TONES = [
  { value: "info", title: "Informasjon" },
  { value: "warning", title: "Advarsel" },
  { value: "danger", title: "Viktig (fare)" },
  { value: "success", title: "Bekreftelse" },
] as const satisfies readonly Option<string>[];

/** Task icons. Names match the «Prikken» icon set in @autopass/ui. */
export const TASK_ICONS = [
  { value: "receipt", title: "Faktura" },
  { value: "tag", title: "Brikke" },
  { value: "wheelchair", title: "Fritak" },
  { value: "map-pin", title: "Sted" },
  { value: "toll", title: "Bomstasjon" },
  { value: "chat", title: "Kontakt" },
  { value: "scale", title: "Klage" },
  { value: "car", title: "Bil" },
  { value: "globe", title: "Utland" },
  { value: "truck", title: "Tungt kjøretøy" },
  { value: "coins", title: "Priser" },
] as const satisfies readonly Option<string>[];

export const RULE_KINDS = [
  { value: "plikt", title: "Plikt" },
  { value: "rettighet", title: "Rettighet" },
  { value: "rabatt", title: "Rabatt" },
  { value: "takst", title: "Takst" },
  { value: "gebyr", title: "Gebyr" },
  { value: "frist", title: "Frist" },
  { value: "fakta", title: "Fakta" },
] as const satisfies readonly Option<string>[];

export const CONTACT_RESOLVERS = [
  { value: "agreementIssuer", title: "Utstederen du har avtale med" },
  { value: "invoiceSender", title: "Den som sendte fakturaen" },
  { value: "stationOwner", title: "Selskapet som eier bomstasjonen" },
  { value: "residence", title: "Bompengeselskapet der du bor" },
] as const satisfies readonly Option<string>[];

export const ACTOR_GROUPS = [
  { value: "bps", title: "Bompengeselskapene" },
  { value: "issuer", title: "Utstederne" },
  { value: "authority", title: "Myndighet" },
] as const satisfies readonly Option<string>[];

export function titleOf(
  list: readonly { readonly value: string; readonly title: string }[],
  value: unknown,
): string | undefined {
  return list.find((o) => o.value === value)?.title;
}

/** For options.list: Sanity wants a mutable array. */
export function asList<V extends string>(
  list: readonly Option<V>[],
): { value: V; title: string }[] {
  return list.map((o) => ({ value: o.value, title: o.title }));
}
