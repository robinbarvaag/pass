import { Button, Field, FieldDescription, Input, Label } from "@digdir/designsystemet-react";
import { MagnifyingGlassIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";

export type SearchAskFieldLabels = {
  label: string;
  /** The privacy hint under the field. */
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
  /** Where the GET form goes, e.g. «/sok» or «/en/sok». The query is sent as `name`. */
  action?: string;
  name?: string;
  defaultValue?: string;
  labels?: Partial<SearchAskFieldLabels>;
  /**
   * «pill» (canvas HjemDesktop2/Hjem): one rounded field with the button inside it. In narrow
   * spaces the button shows only the magnifier and keeps «Søk» as its name.
   */
  variant?: "default" | "pill";
  /** Replaces the privacy hint, e.g. with a link to the privacy statement. Keep the message. */
  hint?: ReactNode;
};

// A plain GET form, so search works without JavaScript (P5). DS Search is deprecated; DS
// recommends Field + Input type="search" + a submit Button. Ids are set here so server HTML is
// labelled before <ds-field> upgrades (same as PostcodeField).
export function SearchAskField({
  action = "/sok",
  name = "q",
  defaultValue,
  labels,
  variant = "default",
  hint,
}: SearchAskFieldProps) {
  const t = { ...nb, ...labels };
  const id = useId();
  const inputId = `${id}-input`;
  const descriptionId = `${id}-description`;

  return (
    <search className="pass-search-ask" data-variant={variant}>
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
            <Button type="submit" className="pass-search-ask__submit">
              <MagnifyingGlassIcon aria-hidden />
              <span className="pass-search-ask__submit-text">{t.submit}</span>
            </Button>
          </div>
          <FieldDescription id={descriptionId}>{hint ?? t.description}</FieldDescription>
        </Field>
      </form>
    </search>
  );
}
