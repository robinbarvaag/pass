import { DocumentsIcon } from "@sanity/icons/Documents";
import { defineArrayMember, defineField, defineType } from "sanity";
import { pickLang } from "../../languages";
import { AGREEMENT, AUDIENCES, asList, RULE_KINDS, titleOf } from "../../vocab";
import { GROUPS, i18nRules, i18nString, i18nText, reviewedAtField } from "../fields";

/** A rule or fact with a source (PLAN §5.3 «rule»). Field-level i18n. */
export const rule = defineType({
  name: "rule",
  title: "Regel og fakta",
  type: "document",
  icon: DocumentsIcon,
  groups: [GROUPS.content, GROUPS.routing, GROUPS.source],
  fields: [
    defineField({
      name: "kind",
      title: "Type",
      type: "string",
      group: GROUPS.content.name,
      options: { list: asList(RULE_KINDS), layout: "radio", direction: "horizontal" },
      validation: (r) => r.required(),
    }),
    i18nString("title", "Kort tittel", {
      group: GROUPS.content.name,
      validation: (r) => [
        r.custom(i18nRules.requireNb),
        r.custom(i18nRules.maxLength(80)).warning(),
      ],
    }),
    i18nText("text", "Regel", {
      group: GROUPS.content.name,
      description: "Skriv regelen slik den gjelder, kort og presist.",
      validation: (r) => r.custom(i18nRules.requireNb).warning(),
    }),
    defineField({
      name: "source",
      title: "Kilde",
      type: "url",
      group: GROUPS.source.name,
      description: "Lov, forskrift eller side regelen bygger på.",
      validation: (r) => r.required().error("Regler må ha kilde"),
    }),
    defineField({
      name: "sourcePage",
      title: "Kildeside",
      type: "reference",
      group: GROUPS.source.name,
      to: [{ type: "page" }],
    }),
    defineField({
      name: "audiences",
      title: "Målgrupper",
      type: "array",
      group: GROUPS.routing.name,
      of: [defineArrayMember({ type: "string" })],
      options: { list: asList(AUDIENCES), layout: "grid" },
    }),
    defineField({
      name: "agreement",
      title: "Avtalestatus",
      type: "array",
      group: GROUPS.routing.name,
      of: [defineArrayMember({ type: "string" })],
      options: { list: asList(AGREEMENT), layout: "grid" },
    }),
    defineField({
      name: "tasks",
      title: "Gjelder oppgaver",
      type: "array",
      group: GROUPS.routing.name,
      of: [defineArrayMember({ type: "reference", to: [{ type: "task" }] })],
    }),
    defineField({
      name: "validFrom",
      title: "Gyldig fra",
      type: "date",
      group: GROUPS.source.name,
    }),
    defineField({
      name: "validTo",
      title: "Gyldig til",
      type: "date",
      group: GROUPS.source.name,
      validation: (r) =>
        r.custom((value: string | undefined, ctx) => {
          const from = (ctx.document as { validFrom?: string } | undefined)?.validFrom;
          return value && from && value < from ? "Slutt kan ikke være før start" : true;
        }),
    }),
    reviewedAtField(),
  ],
  preview: {
    select: { title: "title", kind: "kind", validFrom: "validFrom" },
    prepare: ({ title, kind, validFrom }) => ({
      title: pickLang(title) ?? "Uten tittel",
      subtitle: [titleOf(RULE_KINDS, kind), validFrom ? `fra ${validFrom}` : null]
        .filter(Boolean)
        .join(" · "),
      media: DocumentsIcon,
    }),
  },
});
