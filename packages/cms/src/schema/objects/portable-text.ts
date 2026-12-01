import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { LaunchIcon } from "@sanity/icons/Launch";
import { LinkIcon } from "@sanity/icons/Link";
import { UsersIcon } from "@sanity/icons/Users";
import { WarningOutlineIcon } from "@sanity/icons/WarningOutline";
import { defineArrayMember, defineField, defineType, type PortableTextBlock } from "sanity";
import { asList, HANDOFF_PURPOSES, TONES, titleOf } from "../../vocab";

const linkAnnotation = defineArrayMember({
  name: "link",
  type: "object",
  title: "Ekstern lenke",
  icon: LinkIcon,
  fields: [
    defineField({
      name: "href",
      title: "Adresse",
      type: "url",
      description: "F.eks. https://www.vegvesen.no/… eller mailto:post@eksempel.no",
      validation: (rule) => [
        rule.required().error("Lenken mangler adresse"),
        rule.uri({ scheme: ["http", "https", "mailto", "tel"] }),
        rule
          .custom((value: string | undefined) =>
            value && /^https?:\/\/(www\.)?autopass\.no/i.test(value)
              ? "Lenker til autopass.no bør være interne lenker"
              : true,
          )
          .warning(),
      ],
    }),
  ],
});

const internalLinkAnnotation = defineArrayMember({
  name: "internalLink",
  type: "object",
  title: "Intern lenke",
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: "reference",
      title: "Lenker til",
      type: "reference",
      to: [{ type: "page" }, { type: "task" }],
      validation: (rule) => rule.required().error("Velg siden lenken går til"),
    }),
    defineField({
      name: "anchor",
      title: "Avsnitt (valgfritt)",
      type: "string",
      description: "Hopp til en overskrift på siden, f.eks. «fritak-for-forflytningshemmede».",
    }),
  ],
});

const handoffAnnotation = defineArrayMember({
  name: "handoffLink",
  type: "object",
  title: "Overlevering til selskap",
  description: "Lenke som sender brukeren videre til et bompengeselskap eller en utsteder.",
  icon: LaunchIcon,
  fields: [
    defineField({
      name: "actor",
      title: "Selskap",
      type: "reference",
      to: [{ type: "actor" }],
      validation: (rule) => rule.required().error("Velg selskapet brukeren sendes til"),
    }),
    defineField({
      name: "purpose",
      title: "Formål",
      type: "string",
      options: { list: asList(HANDOFF_PURPOSES) },
      validation: (rule) => rule.required().error("Velg formål"),
    }),
    defineField({
      name: "href",
      title: "Adresse (overstyrer)",
      type: "url",
      description: "Tom = selskapets lenke for formålet.",
    }),
  ],
});

/** Inline text: paragraphs, bold and links only. */
export const simpleText = defineType({
  name: "simpleText",
  title: "Enkel tekst",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [{ title: "Brødtekst", value: "normal" }],
      lists: [],
      marks: {
        decorators: [{ title: "Fet", value: "strong" }],
        annotations: [linkAnnotation, internalLinkAnnotation],
      },
    }),
  ],
});

export const callout = defineType({
  name: "callout",
  title: "Viktig-boks",
  type: "object",
  icon: WarningOutlineIcon,
  fields: [
    defineField({
      name: "tone",
      title: "Alvorlighet",
      type: "string",
      options: { list: asList(TONES), layout: "radio", direction: "horizontal" },
      initialValue: "info",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "title", title: "Tittel (valgfritt)", type: "string" }),
    defineField({
      name: "body",
      title: "Tekst",
      type: "simpleText",
      validation: (rule) => rule.required().error("Boksen mangler tekst"),
    }),
  ],
  preview: {
    select: { title: "title", tone: "tone" },
    prepare: ({ title, tone }) => ({
      title: title || "Viktig-boks",
      subtitle: titleOf(TONES, tone) ?? "",
      media: WarningOutlineIcon,
    }),
  },
});

export const actorList = defineType({
  name: "actorList",
  title: "Selskapsliste",
  type: "object",
  icon: UsersIcon,
  fields: [
    defineField({
      name: "kind",
      title: "Vis",
      type: "string",
      options: {
        list: [
          { value: "bps", title: "Alle bompengeselskap" },
          { value: "issuer", title: "Alle utstedere" },
          { value: "selected", title: "Utvalgte selskap" },
        ],
        layout: "radio",
      },
      initialValue: "issuer",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "actors",
      title: "Selskap",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "actor" }] })],
      hidden: ({ parent }) => (parent as { kind?: string } | undefined)?.kind !== "selected",
    }),
  ],
  preview: {
    select: { kind: "kind" },
    prepare: ({ kind }) => ({
      title: "Selskapsliste",
      subtitle:
        kind === "bps" ? "Alle bompengeselskap" : kind === "issuer" ? "Alle utstedere" : "Utvalgte",
      media: UsersIcon,
    }),
  },
});

type Block = PortableTextBlock & { style?: string };

function plainText(block: Block): string {
  return (
    (block.children as { text?: string }[] | undefined)?.map((c) => c.text ?? "").join("") ?? ""
  );
}

/** The curated block set for reference pages (PLAN §5.3 «kuratert blokksett»). */
export const pageBody = defineType({
  name: "pageBody",
  title: "Innhold",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Brødtekst", value: "normal" },
        { title: "Overskrift 2", value: "h2" },
        { title: "Overskrift 3", value: "h3" },
      ],
      lists: [
        { title: "Punktliste", value: "bullet" },
        { title: "Nummerert liste", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Fet", value: "strong" },
          { title: "Kursiv", value: "em" },
        ],
        annotations: [linkAnnotation, internalLinkAnnotation, handoffAnnotation],
      },
    }),
    defineArrayMember({ type: "callout" }),
    defineArrayMember({ type: "actorList" }),
  ],
  validation: (rule) => [
    rule.required().min(1).error("Siden må ha innhold"),
    rule
      .custom((blocks: Block[] | undefined) => {
        let seenH2 = false;
        for (const b of blocks ?? []) {
          if (b._type !== "block") continue;
          if (b.style === "h2") seenH2 = true;
          if (b.style === "h3" && !seenH2) return "Overskrift 3 kommer før første overskrift 2";
        }
        return true;
      })
      .warning(),
    rule
      .custom((blocks: Block[] | undefined) => {
        const h2 = (blocks ?? []).filter((b) => b._type === "block" && b.style === "h2");
        const texts = h2.map(plainText);
        const dup = texts.find((t, i) => texts.indexOf(t) !== i);
        return dup ? `To overskrifter har samme tekst: «${dup}»` : true;
      })
      .warning(),
  ],
});
