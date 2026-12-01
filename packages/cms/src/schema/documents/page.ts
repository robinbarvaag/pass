import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { HelpCircleIcon } from "@sanity/icons/HelpCircle";
import { TagsIcon } from "@sanity/icons/Tags";
import { defineArrayMember, defineField, defineType } from "sanity";
import { AGREEMENT, AUDIENCES, asList } from "../../vocab";
import { GROUPS, reviewedAtField } from "../fields";
import { isSlugTaken, RESERVED_SLUGS, SLUG_PATTERN } from "../slug";

/** Reference page. Document-level i18n: one document per language (PLAN §5.4). */
export const page = defineType({
  name: "page",
  title: "Referanseside",
  type: "document",
  icon: DocumentTextIcon,
  groups: [
    GROUPS.content,
    { name: "klassifisering", title: "Oppgaver og målgruppe", icon: TagsIcon },
    GROUPS.contact,
    { name: "sporsmal", title: "Spørsmål og svar", icon: HelpCircleIcon },
    GROUPS.source,
  ],
  fields: [
    defineField({ name: "language", type: "string", readOnly: true, hidden: true }),
    defineField({
      name: "textLang",
      title: "Målform",
      type: "string",
      group: GROUPS.content.name,
      description: "Settes som språk på innholdet, så skjermlesere uttaler riktig (WCAG 3.1.2).",
      options: {
        list: [
          { value: "nb", title: "Bokmål" },
          { value: "nn", title: "Nynorsk" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      // No initialValue: translations would copy it. Empty means bokmål.
      hidden: ({ document }) => document?.language !== "nb",
    }),
    defineField({
      name: "title",
      title: "Tittel",
      type: "string",
      group: GROUPS.content.name,
      validation: (rule) => [
        rule.required().error("Siden må ha tittel"),
        rule.max(70).warning("Bør være under 70 tegn"),
      ],
    }),
    defineField({
      name: "slug",
      title: "URL-del",
      type: "slug",
      group: GROUPS.content.name,
      description: "Siden får adressen /<url-del>, eller /<språk>/<url-del> på andre språk.",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => [
        rule.required().error("Siden må ha URL-del"),
        rule.custom(async (value: { current?: string } | undefined, ctx) => {
          const slug = value?.current;
          if (!slug) return true;
          if (!SLUG_PATTERN.test(slug)) return "Bruk små bokstaver, tall og bindestrek";
          if (RESERVED_SLUGS.has(slug)) return "URL-delen er reservert av nettstedet";
          const lang = (ctx.document?.language as string | undefined) ?? "nb";
          return (await isSlugTaken(slug, lang, ctx))
            ? "URL-delen er allerede i bruk av en annen side eller oppgave"
            : true;
        }),
      ],
    }),
    defineField({
      name: "lead",
      title: "Ingress",
      type: "text",
      rows: 3,
      group: GROUPS.content.name,
      description: "Svaret på det viktigste, i én eller to setninger.",
      validation: (rule) => rule.max(300).warning("Bør være under 300 tegn"),
    }),
    defineField({ name: "body", title: "Innhold", type: "pageBody", group: GROUPS.content.name }),
    defineField({
      name: "tasks",
      title: "Hører til oppgaver",
      type: "array",
      group: "klassifisering",
      description: "Siden vises som «Les mer» under disse oppgavene.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "task" }] })],
      validation: (rule) => rule.min(1).warning("Siden hører ikke til noen oppgave"),
    }),
    defineField({
      name: "audiences",
      title: "Målgrupper",
      type: "array",
      group: "klassifisering",
      of: [defineArrayMember({ type: "string" })],
      options: { list: asList(AUDIENCES), layout: "grid" },
    }),
    defineField({
      name: "agreement",
      title: "Avtalestatus",
      type: "array",
      group: "klassifisering",
      of: [defineArrayMember({ type: "string" })],
      options: { list: asList(AGREEMENT), layout: "grid" },
    }),
    defineField({
      name: "contacts",
      title: "Kontakter",
      type: "array",
      group: GROUPS.contact.name,
      of: [defineArrayMember({ type: "contactCard" })],
    }),
    defineField({
      name: "faqs",
      title: "Spørsmål og svar",
      type: "array",
      group: "sporsmal",
      of: [defineArrayMember({ type: "faqItem" })],
    }),
    reviewedAtField(),
    defineField({ name: "source", title: "Kilde", type: "sourceInfo", group: GROUPS.source.name }),
  ],
  preview: {
    select: {
      title: "title",
      slug: "slug.current",
      language: "language",
      updated: "source.lastUpdated",
    },
    prepare: ({ title, slug, language, updated }) => ({
      title: title ?? "Uten tittel",
      subtitle: [
        language && language !== "nb" ? `/${language}/${slug ?? ""}` : `/${slug ?? ""}`,
        updated ? `kilde ${updated}` : null,
      ]
        .filter(Boolean)
        .join(" · "),
      media: DocumentTextIcon,
    }),
  },
});
