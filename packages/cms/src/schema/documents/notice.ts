import { BellIcon } from "@sanity/icons/Bell";
import { ErrorOutlineIcon } from "@sanity/icons/ErrorOutline";
import { InfoOutlineIcon } from "@sanity/icons/InfoOutline";
import { WarningOutlineIcon } from "@sanity/icons/WarningOutline";
import { defineArrayMember, defineField, defineType } from "sanity";
import { asList, TONES, titleOf } from "../../vocab";

const TONE_ICON = { info: InfoOutlineIcon, warning: WarningOutlineIcon, danger: ErrorOutlineIcon };

/** Site notice, e.g. the fraud warning. Document-level i18n. */
export const notice = defineType({
  name: "notice",
  title: "Varsel",
  type: "document",
  icon: BellIcon,
  fields: [
    defineField({ name: "language", type: "string", readOnly: true, hidden: true }),
    defineField({
      name: "title",
      title: "Intern tittel",
      type: "string",
      description: "Vises bare i Studio.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "tone",
      title: "Alvorlighet",
      type: "string",
      options: { list: asList(TONES), layout: "radio", direction: "horizontal" },
      initialValue: "info",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "body",
      title: "Tekst",
      type: "simpleText",
      description: "Kort. Si hva brukeren skal gjøre.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "placement",
      title: "Plassering",
      type: "string",
      options: {
        list: [
          { value: "global", title: "Hele nettstedet" },
          { value: "home", title: "Forsiden" },
          { value: "tasks", title: "Valgte oppgaver" },
        ],
        layout: "radio",
      },
      initialValue: "global",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "tasks",
      title: "Oppgaver",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "task" }] })],
      hidden: ({ document }) => document?.placement !== "tasks",
    }),
    defineField({
      name: "bps",
      title: "Gjelder selskap",
      type: "array",
      description: "Tom = gjelder alle.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "actor" }],
          options: { filter: 'kind == "bps"' },
        }),
      ],
    }),
    defineField({ name: "validFrom", title: "Vises fra", type: "datetime" }),
    defineField({
      name: "validTo",
      title: "Vises til",
      type: "datetime",
      description: "Tom = til det fjernes.",
      validation: (r) =>
        r.custom((value: string | undefined, ctx) => {
          const from = (ctx.document as { validFrom?: string } | undefined)?.validFrom;
          return value && from && value <= from ? "Slutt må være etter start" : true;
        }),
    }),
  ],
  preview: {
    select: { title: "title", tone: "tone", language: "language" },
    prepare: ({ title, tone, language }) => ({
      title: title ?? "Varsel",
      subtitle: [titleOf(TONES, tone), language].filter(Boolean).join(" · "),
      media: TONE_ICON[tone as keyof typeof TONE_ICON] ?? BellIcon,
    }),
  },
});
