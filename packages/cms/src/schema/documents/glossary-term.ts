import { BookIcon } from "@sanity/icons/Book";
import { defineField, defineType } from "sanity";
import {
  BASE_LANGUAGE,
  filledLangs,
  type I18nValue,
  pickLang,
  TARGET_LANGS,
} from "../../languages";
import { i18nRules, i18nString } from "../fields";

type GlossaryDoc = { keep?: boolean; term?: I18nValue[] } | undefined;

/**
 * Glossary for AI translation (PLAN §5.3). Field-level i18n: bokmål is the term as it appears
 * in the text, every other language is the approved translation. Read by /api/translate on
 * every call, so a change here takes effect on the next translation.
 */
export const glossaryTerm = defineType({
  name: "glossaryTerm",
  title: "Ordliste",
  type: "document",
  icon: BookIcon,
  fields: [
    i18nString("term", "Term", {
      description:
        "Bokmål: ordet slik det står i teksten. Andre språk: godkjent oversettelse. Tomt språk = modellen velger selv.",
      validation: (rule) => [
        rule.custom(i18nRules.requireNb),
        rule
          .custom((value: I18nValue[] | undefined, ctx) => {
            if ((ctx.document as GlossaryDoc)?.keep) return true;
            const filled = new Set(filledLangs(value));
            const missing = TARGET_LANGS.filter((l) => !filled.has(l.id)).map((l) => l.id);
            return missing.length ? `Ingen godkjent oversettelse for: ${missing.join(", ")}` : true;
          })
          .warning(),
      ],
    }),
    defineField({
      name: "keep",
      title: "Navn som ikke skal oversettes",
      type: "boolean",
      description:
        "For produkt-, selskaps- og stedsnavn. Bompengeselskap og utstedere trenger ikke stå her: de hentes fra selskapslisten.",
      initialValue: false,
    }),
    defineField({
      name: "note",
      title: "Forklaring til oversetteren",
      type: "string",
      description: "Kort, på engelsk. F.eks. «the AutoPASS tag in the car, never ‹chip›».",
      hidden: ({ document }) => Boolean((document as GlossaryDoc)?.keep),
    }),
  ],
  preview: {
    select: { term: "term", keep: "keep" },
    prepare: ({ term, keep }) => {
      const langs = filledLangs(term as I18nValue[]).filter((l) => l !== BASE_LANGUAGE);
      return {
        title: pickLang(term as I18nValue[], BASE_LANGUAGE) ?? "Uten term",
        subtitle: keep
          ? "Oversettes ikke"
          : langs.length
            ? langs.map((l) => `${l}: ${pickLang(term as I18nValue[], l)}`).join(" · ")
            : "Ingen godkjente oversettelser",
        media: BookIcon,
      };
    },
  },
});
