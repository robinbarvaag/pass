import { TagIcon } from "@sanity/icons/Tag";
import { orderRankField } from "@sanity/orderable-document-list";
import { defineArrayMember, defineField, defineType } from "sanity";
import { pickLang } from "../../languages";
import { GROUPS, i18nRules, i18nString, i18nText, reviewedAtField } from "../fields";
import { countOthers, SLUG_PATTERN } from "../slug";

/** Exemption type (fritak). Field-level i18n. basis decides how resolveActor routes it. */
export const fritakType = defineType({
  name: "fritakType",
  title: "Fritakstype",
  type: "document",
  icon: TagIcon,
  groups: [GROUPS.content, GROUPS.routing, GROUPS.source],
  fields: [
    i18nString("title", "Navn", {
      group: GROUPS.content.name,
      validation: (rule) => [
        rule.custom(i18nRules.requireNb),
        rule.custom(i18nRules.maxLength(80)).warning(),
        rule.custom(i18nRules.missingLangs).warning(),
      ],
    }),
    i18nText("description", "Forklaring", { group: GROUPS.content.name }),
    defineField({
      name: "requiresAgreement",
      title: "Krever brukeravtale og brikke",
      type: "boolean",
      group: GROUPS.content.name,
      initialValue: true,
    }),
    defineField({
      name: "eligibility",
      title: "Vilkår",
      type: "array",
      group: GROUPS.content.name,
      of: [defineArrayMember({ type: "i18nListItem" })],
    }),
    defineField({
      name: "documents",
      title: "Dette må du legge fram",
      type: "array",
      group: GROUPS.content.name,
      of: [defineArrayMember({ type: "i18nListItem" })],
    }),
    defineField({
      name: "fritakId",
      title: "Motor-ID",
      type: "string",
      group: GROUPS.routing.name,
      description: "Stabil nøkkel som rutingmotoren bruker. Ikke endre etter publisering.",
      validation: (rule) => [
        rule.required(),
        rule.custom(async (value: string | undefined, ctx) => {
          if (!value) return true;
          if (!SLUG_PATTERN.test(value)) return "Bruk små bokstaver, tall og bindestrek";
          const taken = await countOthers("fritakType", "fritakId", value, ctx);
          return taken > 0 ? "En annen fritakstype har samme motor-ID" : true;
        }),
      ],
    }),
    defineField({
      name: "basis",
      title: "Rutes på",
      type: "string",
      group: GROUPS.routing.name,
      description: "Bosted: selskapet der brukeren bor. Prosjekt: selskapet som eier bomstasjonen.",
      options: {
        list: [
          { value: "bosted", title: "Bosted (postnummer)" },
          { value: "prosjekt", title: "Bompengeprosjekt" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "basisVerified",
      title: "Ruting bekreftet av bompengeselskapene",
      type: "boolean",
      group: GROUPS.routing.name,
      initialValue: false,
      validation: (rule) =>
        rule
          .custom((value: boolean | undefined) =>
            value ? true : "Rutingen er ikke bekreftet. Brukere kan bli sendt feil.",
          )
          .warning(),
    }),
    defineField({
      name: "projects",
      title: "Gjelder i bompengeprosjekt",
      type: "array",
      group: GROUPS.routing.name,
      of: [defineArrayMember({ type: "fritakProject" })],
    }),
    defineField({
      name: "sourceText",
      title: "Kildetekst",
      type: "text",
      rows: 4,
      readOnly: true,
      group: GROUPS.source.name,
    }),
    reviewedAtField(),
    orderRankField({ type: "fritakType" }),
  ],
  preview: {
    select: { title: "title", basis: "basis", verified: "basisVerified" },
    prepare: ({ title, basis, verified }) => ({
      title: pickLang(title) ?? "Uten navn",
      subtitle: [
        basis === "bosted" ? "Rutes på bosted" : basis === "prosjekt" ? "Rutes på prosjekt" : null,
        verified ? null : "ikke bekreftet",
      ]
        .filter(Boolean)
        .join(" · "),
      media: TagIcon,
    }),
  },
});
