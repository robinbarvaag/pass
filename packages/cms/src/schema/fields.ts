import { CogIcon } from "@sanity/icons/Cog";
import { ComposeIcon } from "@sanity/icons/Compose";
import { EarthGlobeIcon } from "@sanity/icons/EarthGlobe";
import { LinkIcon } from "@sanity/icons/Link";
import { SearchIcon } from "@sanity/icons/Search";
import { UsersIcon } from "@sanity/icons/Users";
import { defineField, type FieldDefinition, type FieldGroupDefinition } from "sanity";
import { BASE_LANGUAGE, filledLangs, type I18nValue, LOCALES } from "../languages";

type I18nOptions = Omit<FieldDefinition, "name" | "title" | "type">;

function i18nField(type: string) {
  return (name: string, title: string, options: I18nOptions = {}): FieldDefinition =>
    defineField({ name, title, type, ...options } as FieldDefinition);
}

/** Field-level i18n (sanity-plugin-internationalized-array v5: {_key, language, value}). */
export const i18nString = i18nField("internationalizedArrayString");
export const i18nText = i18nField("internationalizedArrayText");
export const i18nUrl = i18nField("internationalizedArrayUrl");

type Values = I18nValue<unknown>[] | undefined;

function nbValue(value: Values): string {
  const v = value?.find((i) => i.language === BASE_LANGUAGE)?.value;
  return typeof v === "string" ? v.trim() : "";
}

/** Validation for i18n arrays: errors block, warnings guide (PLAN §5.10). */
export const i18nRules = {
  requireNb: (value: Values) => (nbValue(value) ? true : "Bokmål må fylles ut"),
  missingLangs: (value: Values) => {
    if (!nbValue(value)) return true;
    const filled = new Set(filledLangs(value));
    const missing = LOCALES.filter((l) => !filled.has(l));
    return missing.length === 0 ? true : `Mangler oversettelse: ${missing.join(", ")}`;
  },
  maxLength: (max: number) => (value: Values) => {
    const long = (value ?? []).filter((i) => typeof i.value === "string" && i.value.length > max);
    return long.length === 0
      ? true
      : `Bør være under ${max} tegn (${long.map((i) => i.language).join(", ")})`;
  },
};

/** Standard field groups. Icons and Norwegian titles make the tabs scannable. */
export const GROUPS = {
  content: { name: "innhold", title: "Innhold", icon: ComposeIcon, default: true },
  findability: { name: "finnbarhet", title: "Søk og URL", icon: SearchIcon },
  routing: { name: "ruting", title: "Ruting og målgruppe", icon: UsersIcon },
  display: { name: "visning", title: "Visning", icon: CogIcon },
  contact: { name: "kontakt", title: "Kontakt", icon: LinkIcon },
  source: { name: "kilde", title: "Kilde og kontroll", icon: EarthGlobeIcon },
} satisfies Record<string, FieldGroupDefinition>;

const SIX_MONTHS_MS = 1000 * 60 * 60 * 24 * 183;

/** «Sist kontrollert»: warns when empty or older than six months (PLAN §5.2). */
export function reviewedAtField(group = GROUPS.source.name): FieldDefinition {
  return defineField({
    name: "reviewedAt",
    title: "Sist kontrollert",
    description: "Dato en fagperson sist sjekket at innholdet stemmer. Vises for brukerne.",
    type: "date",
    group,
    options: { dateFormat: "D. MMMM YYYY" },
    validation: (rule) =>
      rule
        .custom((value: string | undefined) => {
          if (!value) return "Ikke kontrollert ennå";
          return Date.now() - new Date(value).getTime() > SIX_MONTHS_MS
            ? "Over seks måneder siden siste kontroll"
            : true;
        })
        .warning(),
  });
}
