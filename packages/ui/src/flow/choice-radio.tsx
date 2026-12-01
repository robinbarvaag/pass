import { Field, Input, Label } from "@digdir/designsystemet-react";
import type { ReactNode } from "react";

export type ChoiceRadioProps = {
  /** Must be stable between server and client, e.g. `${useId()}-${value}`. */
  id: string;
  name: string;
  value: string;
  label: ReactNode;
  description?: ReactNode;
  defaultChecked?: boolean;
  required?: boolean;
  className?: string;
};

// DS <Radio> leaves label/for and aria-describedby to <ds-field>, which only runs in the browser.
// Server HTML would then ship radios whose labels are not tied to them, so we write the same
// markup with explicit ids (P5: works without JavaScript). <ds-field> keeps our ids when it upgrades.
export function ChoiceRadio({
  id,
  name,
  value,
  label,
  description,
  defaultChecked,
  required,
  className,
}: ChoiceRadioProps) {
  const descriptionId = `${id}-description`;

  return (
    <Field className={className}>
      <Input
        type="radio"
        id={id}
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        required={required}
        aria-describedby={description ? descriptionId : undefined}
      />
      <Label htmlFor={id} weight="regular">
        {label}
      </Label>
      {description ? (
        <div data-field="description" id={descriptionId}>
          {description}
        </div>
      ) : null}
    </Field>
  );
}
