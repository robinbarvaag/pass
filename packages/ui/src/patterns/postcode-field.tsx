import {
  Button,
  Field,
  FieldDescription,
  Input,
  Label,
  ValidationMessage,
} from "@digdir/designsystemet-react";
import { MagnifyingGlassIcon } from "@navikt/aksel-icons";
import { useId } from "react";

export type PostcodeFieldProps = {
  action: string;
  name?: string;
  label?: string;
  description?: string;
  defaultValue?: string;
  error?: string;
  carry?: Record<string, string>;
  submitLabel?: string;
};

// Textfield wires label and aria-describedby only once <ds-field> upgrades in the browser, so
// server HTML would ship an unlabelled input. We set the ids ourselves to work without JS (P5).
export function PostcodeField({
  action,
  name = "postnr",
  label = "Postnummer der du er folkeregistrert",
  description = "Fire siffer, for eksempel 5003.",
  defaultValue,
  error,
  carry = {},
  submitLabel = "Finn selskap",
}: PostcodeFieldProps) {
  const id = useId();
  const inputId = `${id}-input`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;

  return (
    <form method="get" action={action} className="pass-postcode" noValidate>
      {Object.entries(carry).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <Field>
        <Label htmlFor={inputId}>{label}</Label>
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
        <Input
          id={inputId}
          name={name}
          defaultValue={defaultValue}
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={4}
          pattern="\d{4}"
          aria-describedby={error ? `${descriptionId} ${errorId}` : descriptionId}
          aria-invalid={error ? true : undefined}
        />
        {error ? <ValidationMessage id={errorId}>{error}</ValidationMessage> : null}
      </Field>
      <Button type="submit">
        <MagnifyingGlassIcon aria-hidden />
        {submitLabel}
      </Button>
    </form>
  );
}
