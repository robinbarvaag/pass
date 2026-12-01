import { Button, Field, FieldDescription, Input, Label } from "@digdir/designsystemet-react";
import { MagnifyingGlassIcon } from "@navikt/aksel-icons";
import { useId } from "react";

export type SearchAskFieldLabels = {
  label: string;
  description: string;
  placeholder: string;
  submit: string;
};

const nb: SearchAskFieldLabels = {
  label: "Søk eller spør",
  description: "Ikke skriv personopplysninger, som fødselsnummer, i søket.",
  placeholder: "F.eks. «faktura uten brikke» eller «leiebil»",
  submit: "Søk",
};

export type SearchAskFieldProps = {
  action?: string;
  name?: string;
  defaultValue?: string;
  labels?: Partial<SearchAskFieldLabels>;
};

// A plain GET form, so search works without JavaScript (P5). DS Search is deprecated; DS
// recommends Field + Input type="search" + a submit Button. Ids are set here so server HTML is
// labelled before <ds-field> upgrades (same as PostcodeField).
export function SearchAskField({
  action = "/sok",
  name = "q",
  defaultValue,
  labels,
}: SearchAskFieldProps) {
  const t = { ...nb, ...labels };
  const id = useId();
  const inputId = `${id}-input`;
  const descriptionId = `${id}-description`;

  return (
    <search className="pass-search-ask">
      <form method="get" action={action}>
        <Field>
          <Label htmlFor={inputId}>{t.label}</Label>
          <div className="pass-search-ask__row">
            <Input
              id={inputId}
              type="search"
              name={name}
              defaultValue={defaultValue}
              placeholder={t.placeholder}
              autoComplete="off"
              enterKeyHint="search"
              aria-describedby={descriptionId}
            />
            <Button type="submit">
              <MagnifyingGlassIcon aria-hidden />
              {t.submit}
            </Button>
          </div>
          <FieldDescription id={descriptionId}>{t.description}</FieldDescription>
        </Field>
      </form>
    </search>
  );
}
