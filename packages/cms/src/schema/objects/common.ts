import { EarthGlobeIcon } from "@sanity/icons/EarthGlobe";
import { HelpCircleIcon } from "@sanity/icons/HelpCircle";
import { LaunchIcon } from "@sanity/icons/Launch";
import { LinkIcon } from "@sanity/icons/Link";
import { MenuIcon } from "@sanity/icons/Menu";
import { PinIcon } from "@sanity/icons/Pin";
import { UserIcon } from "@sanity/icons/User";
import { UsersIcon } from "@sanity/icons/Users";
import { defineArrayMember, defineField, defineType } from "sanity";
import { pickLang } from "../../languages";
import { ACTOR_GROUPS, asList, CONTACT_RESOLVERS, HANDOFF_PURPOSES, titleOf } from "../../vocab";
import { i18nRules, i18nString, i18nText, i18nUrl } from "../fields";

const PHONE = /^\+?[0-9 ]{5,}$/;

/**
 * Pages built in the app, not in Studio, that a menu or footer may link to. The value is the path
 * under the locale prefix; the site puts the visitor's language in front (localePath).
 */
export const APP_ROUTES = [
  { value: "bompengekalkulator", title: "Bompengekalkulator" },
  { value: "bompengeselskap-kart", title: "Bompengeselskap på kart" },
  { value: "sok", title: "Søk eller spør" },
] as const;

/** Where content was copied from. Read-only apart from the note (traceability for the prototype). */
export const sourceInfo = defineType({
  name: "sourceInfo",
  title: "Kilde",
  type: "object",
  icon: EarthGlobeIcon,
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "url",
      title: "Kilde-URL (gammel side)",
      type: "url",
      readOnly: true,
      description: "Brukes også til omdirigering fra gammel adresse.",
    }),
    defineField({ name: "fetchedAt", title: "Hentet", type: "date", readOnly: true }),
    defineField({
      name: "lastUpdated",
      title: "Sist oppdatert på kilden",
      type: "date",
      readOnly: true,
    }),
    defineField({ name: "editorNote", title: "Intern merknad", type: "text", rows: 3 }),
  ],
});

/** A bullet text in several languages (actor «kan hjelpe med», fritak «vilkår» …). */
export const i18nListItem = defineType({
  name: "i18nListItem",
  title: "Punkt",
  type: "object",
  fields: [
    i18nText("text", "Tekst", {
      validation: (rule) => rule.custom(i18nRules.requireNb),
    }),
  ],
  preview: {
    select: { text: "text" },
    prepare: ({ text }) => ({ title: pickLang(text) ?? "Tomt punkt" }),
  },
});

export const contactCard = defineType({
  name: "contactCard",
  title: "Kontaktkort",
  type: "object",
  icon: UserIcon,
  fields: [
    defineField({
      name: "actor",
      title: "Selskap",
      type: "reference",
      to: [{ type: "actor" }],
      description: "Velg selskapet hvis kontakten gjelder ett bestemt selskap.",
    }),
    defineField({
      name: "group",
      title: "Gruppe",
      type: "string",
      options: { list: asList(ACTOR_GROUPS) },
      description: "Bruk når kontakten gjelder flere selskap, f.eks. «Bompengeselskapene».",
    }),
    defineField({
      name: "resolver",
      title: "Finn riktig selskap",
      type: "string",
      options: { list: asList(CONTACT_RESOLVERS) },
      description:
        "Viser en knapp inn i veiviseren som finner riktig selskap. Rutingen gjøres av motoren, ikke her.",
    }),
    defineField({
      name: "name",
      title: "Navn (overstyrer)",
      type: "string",
      validation: (rule) =>
        rule.custom((value: string | undefined, ctx) => {
          const parent = ctx.parent as { actor?: unknown } | undefined;
          return value || parent?.actor ? true : "Velg selskap eller skriv navn";
        }),
    }),
    defineField({
      name: "role",
      title: "Hva de hjelper med her",
      type: "text",
      rows: 3,
      validation: (rule) => [
        rule.required().error("Skriv hva kontakten hjelper med"),
        rule.max(300).warning("Bør være under 300 tegn"),
      ],
    }),
    defineField({ name: "url", title: "Lenke (overstyrer selskapets)", type: "url" }),
    defineField({
      name: "phone",
      title: "Telefon",
      type: "string",
      validation: (rule) =>
        rule
          .custom((v: string | undefined) => (!v || PHONE.test(v) ? true : "Sjekk telefonnummeret"))
          .warning(),
    }),
    defineField({ name: "email", title: "E-post", type: "email" }),
  ],
  preview: {
    select: { actorName: "actor.name", name: "name", role: "role", group: "group" },
    prepare: ({ actorName, name, role, group }) => ({
      title: name || actorName || titleOf(ACTOR_GROUPS, group) || "Kontakt",
      subtitle: typeof role === "string" ? role.slice(0, 80) : "",
      media: group ? UsersIcon : UserIcon,
    }),
  },
});

export const faqItem = defineType({
  name: "faqItem",
  title: "Spørsmål og svar",
  type: "object",
  icon: HelpCircleIcon,
  fields: [
    defineField({
      name: "question",
      title: "Spørsmål",
      type: "string",
      description: "Skriv spørsmålet slik brukeren ville stilt det.",
      validation: (rule) => [rule.required(), rule.max(120).warning("Bør være under 120 tegn")],
    }),
    defineField({
      name: "answer",
      title: "Svar",
      type: "simpleText",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { select: { title: "question" } },
});

export const handoff = defineType({
  name: "handoff",
  title: "Overlevering",
  type: "object",
  icon: LaunchIcon,
  fields: [
    defineField({
      name: "purpose",
      title: "Formål",
      type: "string",
      options: { list: asList(HANDOFF_PURPOSES) },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "fritakType",
      title: "Gjelder fritakstype",
      type: "reference",
      to: [{ type: "fritakType" }],
      hidden: ({ parent }) => (parent as { purpose?: string } | undefined)?.purpose !== "fritak",
    }),
    i18nString("label", "Knappetekst (valgfri)", {
      description: "Tom = «Gå til <selskap>».",
    }),
    i18nUrl("url", "Adresse", {
      description: "Lenken brukeren sendes til, gjerne per språk.",
      validation: (rule) => rule.custom(i18nRules.requireNb),
    }),
    defineField({
      name: "whatYouNeed",
      title: "Dette trenger du",
      type: "array",
      of: [defineArrayMember({ type: "i18nListItem" })],
    }),
  ],
  preview: {
    select: { purpose: "purpose", fritak: "fritakType.title" },
    prepare: ({ purpose, fritak }) => ({
      title: titleOf(HANDOFF_PURPOSES, purpose) ?? "Overlevering",
      subtitle: pickLang(fritak) ?? "",
      media: LaunchIcon,
    }),
  },
});

export const fritakProject = defineType({
  name: "fritakProject",
  title: "Bompengeprosjekt",
  type: "object",
  icon: PinIcon,
  fields: [
    defineField({
      name: "name",
      title: "Prosjekt",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "actor",
      title: "Bompengeselskap",
      type: "reference",
      to: [{ type: "actor" }],
      options: { filter: 'kind == "bps"' },
      validation: (rule) => rule.required().error("Velg bompengeselskapet som behandler søknaden"),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "actor.name" },
  },
});

export const navLink = defineType({
  name: "navLink",
  title: "Lenke",
  type: "object",
  icon: LinkIcon,
  fields: [
    defineField({
      name: "target",
      title: "Side eller oppgave",
      type: "reference",
      to: [{ type: "task" }, { type: "page" }],
    }),
    defineField({
      name: "route",
      title: "Verktøy på nettstedet",
      type: "string",
      description: "Sider som er laget i koden, ikke i Studio. Åpnes på brukerens språk.",
      options: { list: asList(APP_ROUTES) },
    }),
    defineField({ name: "externalUrl", title: "Ekstern adresse", type: "url" }),
    i18nString("label", "Lenketekst (valgfri)", {
      description:
        "Tom = tittelen på siden eller oppgaven. Påkrevd for verktøy og eksterne lenker.",
    }),
    i18nText("description", "Kort forklaring"),
  ],
  validation: (rule) =>
    rule.custom((value: { target?: unknown; route?: string; externalUrl?: string } | undefined) =>
      [value?.target, value?.route, value?.externalUrl].filter(Boolean).length === 1
        ? true
        : "Velg én av side/oppgave, verktøy eller ekstern adresse",
    ),
  preview: {
    select: { label: "label", targetTitle: "target.title", url: "externalUrl", route: "route" },
    prepare: ({ label, targetTitle, url, route }) => ({
      // Pages have a plain title; tasks have an i18n array.
      title:
        pickLang(label) ??
        (typeof targetTitle === "string" ? targetTitle : pickLang(targetTitle)) ??
        titleOf(APP_ROUTES, route) ??
        url ??
        "Lenke",
      subtitle: url ?? (route ? `/${route}` : ""),
      media: LinkIcon,
    }),
  },
});

export const navGroup = defineType({
  name: "navGroup",
  title: "Menygruppe",
  type: "object",
  icon: MenuIcon,
  fields: [
    defineField({
      name: "groupId",
      title: "ID",
      type: "string",
      description: "Stabil nøkkel, f.eks. «faktura-og-betaling». Endres ikke.",
      validation: (rule) =>
        rule.required().regex(/^[a-z0-9-]+$/, { name: "små bokstaver, tall og bindestrek" }),
    }),
    i18nString("label", "Navn", { validation: (rule) => rule.custom(i18nRules.requireNb) }),
    defineField({
      name: "links",
      title: "Lenker",
      type: "array",
      of: [defineArrayMember({ type: "navLink" })],
    }),
  ],
  preview: {
    select: { label: "label", links: "links" },
    prepare: ({ label, links }) => ({
      title: pickLang(label) ?? "Menygruppe",
      subtitle: `${Array.isArray(links) ? links.length : 0} lenker`,
      media: MenuIcon,
    }),
  },
});
