import { CogIcon } from "@sanity/icons/Cog";
import { HomeIcon } from "@sanity/icons/Home";
import { MenuIcon } from "@sanity/icons/Menu";
import { defineArrayMember, defineField, defineType } from "sanity";
import { GROUPS, i18nRules, i18nString, i18nText } from "../fields";

export const home = defineType({
  name: "home",
  title: "Forside",
  type: "document",
  icon: HomeIcon,
  fields: [
    i18nString("heading", "Overskrift", {
      description: "Spørsmålet forsiden stiller, f.eks. «Hva skal du gjøre?».",
      validation: (rule) => rule.custom(i18nRules.requireNb),
    }),
    i18nText("intro", "Ingress"),
    defineField({
      name: "tasks",
      title: "Oppgaver på forsiden",
      type: "array",
      description: "Rekkefølgen her er rekkefølgen på forsiden. 6–8 fliser fungerer best.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "task" }] })],
      validation: (rule) => [
        rule.unique(),
        rule.min(4).warning("Færre enn 4 oppgaver gir en tynn forside"),
        rule.max(8).warning("Flere enn 8 oppgaver gjør det vanskelig å velge"),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Forside", media: HomeIcon }) },
});

export const navigation = defineType({
  name: "navigation",
  title: "Meny og bunntekst",
  type: "document",
  icon: MenuIcon,
  groups: [
    { name: "primary", title: "Hovedmeny", default: true },
    { name: "toolbar", title: "Verktøylinje" },
    { name: "footer", title: "Bunntekst" },
  ],
  fields: [
    defineField({
      name: "primary",
      title: "Hovedmeny",
      type: "array",
      group: "primary",
      description: "Gruppene i menyen. Hold det til 4–6 grupper.",
      of: [defineArrayMember({ type: "navGroup" })],
    }),
    defineField({
      name: "toolbar",
      title: "Verktøylinje",
      type: "array",
      group: "toolbar",
      description: "Snarveier ved siden av menyen, f.eks. «Hvem skal jeg kontakte?».",
      of: [defineArrayMember({ type: "navLink" })],
    }),
    defineField({
      name: "footer",
      title: "Bunntekst",
      type: "array",
      group: "footer",
      of: [defineArrayMember({ type: "navGroup" })],
    }),
  ],
  preview: { prepare: () => ({ title: "Meny og bunntekst", media: MenuIcon }) },
});

export const settings = defineType({
  name: "settings",
  title: "Nettstedsinnstillinger",
  type: "document",
  icon: CogIcon,
  groups: [GROUPS.content],
  fields: [
    defineField({
      name: "siteName",
      title: "Navn på nettstedet",
      type: "string",
      group: GROUPS.content.name,
      initialValue: "autopass.no",
    }),
    i18nString("officialLine", "Offisiell-linjen øverst", {
      group: GROUPS.content.name,
      description: "Forteller at siden er den offisielle, så brukere kjenner igjen svindel.",
    }),
    i18nString("fraudLinkLabel", "Lenketekst om svindel", { group: GROUPS.content.name }),
    defineField({
      name: "fraudLinkHref",
      title: "Lenke om svindel",
      type: "url",
      group: GROUPS.content.name,
      validation: (rule) => rule.uri({ allowRelative: true, scheme: ["https"] }),
    }),
    i18nString("privacyLine", "Personvernlinje", {
      group: GROUPS.content.name,
      description: "F.eks. «Vi bruker ikke informasjonskapsler».",
    }),
    defineField({
      name: "accessibilityStatementUrl",
      title: "Tilgjengelighetserklæring (uustatus.no)",
      type: "url",
      group: GROUPS.content.name,
    }),
  ],
  preview: { prepare: () => ({ title: "Nettstedsinnstillinger", media: CogIcon }) },
});
