import { TaskIcon } from "@sanity/icons/Task";
import { orderRankField } from "@sanity/orderable-document-list";
import { defineArrayMember, defineField, defineType } from "sanity";
import { type I18nValue, pickLang } from "../../languages";
import { AGREEMENT, AUDIENCES, asList, ENGINE_TASKS, TASK_ICONS, titleOf } from "../../vocab";
import { GROUPS, i18nRules, i18nString, i18nText } from "../fields";
import { countOthers, isSlugTaken, RESERVED_SLUGS, SLUG_PATTERN } from "../slug";

export const task = defineType({
  name: "task",
  title: "Oppgave",
  type: "document",
  icon: TaskIcon,
  description: "Noe brukeren vil gjøre, med brukerens egne ord. Oppgavene er forsidens fliser.",
  groups: [GROUPS.content, GROUPS.findability, GROUPS.routing, GROUPS.display],
  fields: [
    i18nString("title", "Tittel (brukerens ord)", {
      group: GROUPS.content.name,
      description: "Skriv som brukeren tenker, f.eks. «Jeg har fått en faktura».",
      validation: (rule) => [
        rule.custom(i18nRules.requireNb),
        rule.custom(i18nRules.maxLength(60)).warning(),
        rule.custom(i18nRules.missingLangs).warning(),
      ],
    }),
    i18nText("description", "Kort beskrivelse på flisen", {
      group: GROUPS.content.name,
      validation: (rule) => rule.custom(i18nRules.maxLength(140)).warning(),
    }),
    i18nText("intro", "Ingress", {
      group: GROUPS.content.name,
      description: "Første avsnitt på oppgavesiden. Svar på det viktigste først.",
      validation: (rule) => rule.custom(i18nRules.maxLength(300)).warning(),
    }),
    i18nString("slug", "URL-del", {
      group: GROUPS.findability.name,
      description: "Små bokstaver og bindestrek, f.eks. «faktura». Gir /faktura og /en/invoice.",
      validation: (rule) => [
        rule.custom(i18nRules.requireNb),
        rule.custom(async (value: I18nValue[] | undefined, ctx) => {
          for (const item of value ?? []) {
            if (!item.value) continue;
            if (!SLUG_PATTERN.test(item.value)) {
              return `Ugyldig URL-del (${item.language}): bruk små bokstaver, tall og bindestrek`;
            }
            if (RESERVED_SLUGS.has(item.value)) {
              return `URL-delen «${item.value}» er reservert av nettstedet`;
            }
            if (await isSlugTaken(item.value, item.language, ctx)) {
              return `URL-delen «${item.value}» er allerede i bruk (${item.language})`;
            }
          }
          return true;
        }),
      ],
    }),
    i18nText("synonyms", "Synonymer (ett per linje)", {
      group: GROUPS.findability.name,
      description: "Ord folk søker med, f.eks. «bompengeregning», «giro». Brukes av søket.",
    }),
    defineField({
      name: "engineTask",
      title: "Veiviser i motoren",
      type: "string",
      group: GROUPS.routing.name,
      description:
        "Kobler oppgaven til en veiviser som finner riktig selskap. Tom = ren innholdsoppgave.",
      options: { list: asList(ENGINE_TASKS) },
      validation: (rule) =>
        rule.custom(async (value: string | undefined, ctx) => {
          if (!value) return true;
          const taken = await countOthers("task", "engineTask", value, ctx);
          return taken > 0 ? "En annen oppgave bruker allerede denne veiviseren" : true;
        }),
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
      name: "icon",
      title: "Ikon",
      type: "string",
      group: GROUPS.display.name,
      description: "Fra ikonsettet «Prikken». Signalprikken legges på automatisk.",
      options: { list: asList(TASK_ICONS) },
      validation: (rule) => rule.required().warning("Flisen ser tom ut uten ikon"),
    }),
    orderRankField({ type: "task" }),
  ],
  orderings: [
    {
      title: "Rekkefølge i Studio (forsiden styres under Forside)",
      name: "orderRank",
      by: [{ field: "orderRank", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", engineTask: "engineTask", audiences: "audiences" },
    prepare: ({ title, engineTask, audiences }) => {
      const kind = engineTask
        ? `Veiviser: ${titleOf(ENGINE_TASKS, engineTask) ?? engineTask}`
        : "Innholdsoppgave";
      const who = Array.isArray(audiences)
        ? audiences.map((a: string) => titleOf(AUDIENCES, a) ?? a).join(", ")
        : "";
      return {
        title: pickLang(title) ?? "Uten tittel",
        subtitle: [kind, who].filter(Boolean).join(" · "),
        media: TaskIcon,
      };
    },
  },
});
