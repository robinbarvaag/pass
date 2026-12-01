import { CaseIcon } from "@sanity/icons/Case";
import { LaunchIcon } from "@sanity/icons/Launch";
import { PackageIcon } from "@sanity/icons/Package";
import { TagIcon } from "@sanity/icons/Tag";
import { UsersIcon } from "@sanity/icons/Users";
import { defineArrayMember, defineField, defineType } from "sanity";
import { ACTOR_KINDS, AUDIENCES, asList, COLOR_KEYS, titleOf } from "../../vocab";
import { GROUPS, i18nString, i18nText, reviewedAtField } from "../fields";
import { countOthers, SLUG_PATTERN } from "../slug";

const PHONE = /^\+?[0-9 ]{5,}$/;
const KIND_ICON = { bps: CaseIcon, issuer: TagIcon, epass24: PackageIcon, authority: UsersIcon };

type ActorDoc = { kind?: string } | undefined;

/** A toll company (BPS), issuer, Epass24 or authority. Field-level i18n. */
export const actor = defineType({
  name: "actor",
  title: "Selskap",
  type: "document",
  icon: CaseIcon,
  groups: [
    { ...GROUPS.content, title: "Identitet" },
    GROUPS.contact,
    GROUPS.routing,
    { name: "overlevering", title: "Overlevering", icon: LaunchIcon },
    GROUPS.source,
  ],
  fields: [
    defineField({
      name: "name",
      title: "Navn",
      type: "string",
      group: GROUPS.content.name,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "kind",
      title: "Type",
      type: "string",
      group: GROUPS.content.name,
      options: { list: asList(ACTOR_KINDS), layout: "radio", direction: "horizontal" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "colorKey",
      title: "Avsenderfarge",
      type: "string",
      group: GROUPS.content.name,
      description: "Fargen på selskapets kort. Bare bompengeselskap har egen farge.",
      options: { list: asList(COLOR_KEYS) },
      initialValue: "accent",
      validation: (rule) =>
        rule.custom((value: string | undefined, ctx) =>
          (ctx.document as ActorDoc)?.kind === "bps" && (!value || value === "accent")
            ? "Bompengeselskap må ha egen avsenderfarge"
            : true,
        ),
    }),
    defineField({
      name: "logo",
      title: "Logo",
      type: "image",
      group: GROUPS.content.name,
      description: "Brukes i toppen av selskapskortet. Krever tillatelse fra selskapet.",
      fields: [
        defineField({
          name: "alt",
          title: "Alternativ tekst",
          type: "string",
          description: "Vanligvis selskapets navn, f.eks. «Fjellinjen».",
          validation: (rule) =>
            rule.custom((value: string | undefined, ctx) => {
              const parent = ctx.parent as { asset?: unknown } | undefined;
              return parent?.asset && !value ? "Logoen mangler alternativ tekst" : true;
            }),
        }),
      ],
      validation: (rule) =>
        rule
          .custom((value: { asset?: unknown } | undefined, ctx) =>
            (ctx.document as ActorDoc)?.kind === "bps" && !value?.asset
              ? "Bompengeselskapet mangler logo"
              : true,
          )
          .warning(),
    }),
    i18nText("note", "Merknad", {
      group: GROUPS.content.name,
      description:
        "Kort forbehold som vises ved navnet, f.eks. «Utsteder brikker kun til forretningskunder».",
    }),
    defineField({
      name: "actorId",
      title: "Motor-ID",
      type: "string",
      group: GROUPS.routing.name,
      description:
        "Stabil nøkkel som rutingmotoren og fargene bruker, f.eks. «fjellinjen». Ikke endre etter publisering.",
      validation: (rule) => [
        rule.required(),
        rule.custom(async (value: string | undefined, ctx) => {
          if (!value) return true;
          if (!SLUG_PATTERN.test(value)) return "Bruk små bokstaver, tall og bindestrek";
          const taken = await countOthers("actor", "actorId", value, ctx);
          return taken > 0 ? "Et annet selskap har samme motor-ID" : true;
        }),
      ],
    }),
    defineField({
      name: "customerTypes",
      title: "Tilbyr avtale til",
      type: "array",
      group: GROUPS.routing.name,
      of: [defineArrayMember({ type: "string" })],
      options: { list: asList(AUDIENCES.filter((a) => a.value !== "fritak")), layout: "grid" },
      hidden: ({ document }) => (document as ActorDoc)?.kind !== "issuer",
    }),
    defineField({
      name: "supportsHeavyVehicles",
      title: "Utsteder brikker for tunge kjøretøy",
      type: "boolean",
      group: GROUPS.routing.name,
      initialValue: false,
      hidden: ({ document }) => (document as ActorDoc)?.kind !== "issuer",
    }),
    defineField({
      name: "url",
      title: "Nettside",
      type: "url",
      group: GROUPS.contact.name,
      validation: (rule) =>
        rule
          .custom((value: string | undefined, ctx) =>
            !value && (ctx.document as ActorDoc)?.kind !== "authority" ? "Mangler nettside" : true,
          )
          .warning(),
    }),
    defineField({
      name: "phone",
      title: "Telefon",
      type: "string",
      group: GROUPS.contact.name,
      validation: (rule) =>
        rule
          .custom((v: string | undefined) => (!v || PHONE.test(v) ? true : "Sjekk telefonnummeret"))
          .warning(),
    }),
    defineField({ name: "email", title: "E-post", type: "email", group: GROUPS.contact.name }),
    i18nString("openingHours", "Åpningstid", { group: GROUPS.contact.name }),
    defineField({
      name: "canHelpWith",
      title: "Kan hjelpe med",
      type: "array",
      group: "overlevering",
      of: [defineArrayMember({ type: "i18nListItem" })],
    }),
    defineField({
      name: "cannotHelpWith",
      title: "Kan ikke hjelpe med",
      type: "array",
      group: "overlevering",
      description: "Hindrer at brukere sendes til feil sted.",
      of: [defineArrayMember({ type: "i18nListItem" })],
    }),
    defineField({
      name: "handoffs",
      title: "Overleveringer",
      type: "array",
      group: "overlevering",
      description:
        "Hvor brukeren sendes for hvert formål. Ett formål per selskap (per fritakstype).",
      of: [defineArrayMember({ type: "handoff" })],
      validation: (rule) =>
        rule.custom((items: { purpose?: string; fritakType?: { _ref?: string } }[] | undefined) => {
          const keys = (items ?? []).map((i) => `${i.purpose}:${i.fritakType?._ref ?? ""}`);
          return keys.some((k, i) => keys.indexOf(k) !== i)
            ? "Samme formål er lagt inn to ganger"
            : true;
        }),
    }),
    defineField({
      name: "evidence",
      title: "Kildesitater",
      type: "array",
      group: GROUPS.source.name,
      readOnly: true,
      description: "Sitater fra autopass.no som dokumenterer hva selskapet gjør.",
      of: [
        defineArrayMember({
          type: "object",
          name: "evidenceItem",
          fields: [
            defineField({ name: "text", title: "Sitat", type: "text", rows: 3 }),
            defineField({ name: "lang", title: "Språk", type: "string" }),
            defineField({ name: "source", title: "Kilde", type: "url" }),
          ],
          preview: { select: { title: "text", subtitle: "source" } },
        }),
      ],
    }),
    defineField({
      name: "urlSource",
      title: "Kilde for nettside",
      type: "url",
      group: GROUPS.source.name,
      readOnly: true,
      description: "Siden på gamle autopass.no der lenken til selskapet sto.",
    }),
    reviewedAtField(),
  ],
  orderings: [{ title: "Navn", name: "name", by: [{ field: "name", direction: "asc" }] }],
  preview: {
    select: { title: "name", kind: "kind", url: "url", logo: "logo" },
    prepare: ({ title, kind, url, logo }) => {
      let host = "";
      try {
        host = url ? new URL(url).host.replace(/^www\./, "") : "";
      } catch {
        host = "";
      }
      return {
        title: title ?? "Uten navn",
        subtitle: [titleOf(ACTOR_KINDS, kind), host].filter(Boolean).join(" · "),
        media: logo ?? KIND_ICON[kind as keyof typeof KIND_ICON] ?? CaseIcon,
      };
    },
  },
});
