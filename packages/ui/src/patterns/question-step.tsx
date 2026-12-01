import {
  Button,
  Fieldset,
  FieldsetDescription,
  FieldsetLegend,
  Link,
  Radio,
  ValidationMessage,
} from "@digdir/designsystemet-react";
import { ArrowLeftIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";
import { StepIndicator } from "./step-indicator";

export type QuestionOption = { value: string; label: string; description?: string };

export type QuestionStepProps = {
  name: string;
  question: string;
  hint?: ReactNode;
  options: QuestionOption[];
  /** GET target. State lives in the URL so every step works without JavaScript (P4, P5). */
  action: string;
  carry?: Record<string, string>;
  defaultValue?: string;
  error?: string;
  step?: { current: number; total: number };
  backHref?: string;
  labels?: { next?: string; back?: string };
};

export function QuestionStep({
  name,
  question,
  hint,
  options,
  action,
  carry = {},
  defaultValue,
  error,
  step,
  backHref,
  labels,
}: QuestionStepProps) {
  const errorId = useId();

  return (
    <form method="get" action={action} className="pass-question" noValidate>
      {Object.entries(carry).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      {step ? <StepIndicator current={step.current} total={step.total} /> : null}
      <Fieldset
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      >
        <FieldsetLegend className="pass-question__legend">{question}</FieldsetLegend>
        {hint ? <FieldsetDescription>{hint}</FieldsetDescription> : null}
        {error ? <ValidationMessage id={errorId}>{error}</ValidationMessage> : null}
        {options.map((o) => (
          <Radio
            key={o.value}
            name={name}
            value={o.value}
            label={o.label}
            description={o.description}
            defaultChecked={o.value === defaultValue}
            required
          />
        ))}
      </Fieldset>
      <div className="pass-question__actions">
        <Button type="submit">{labels?.next ?? "Neste"}</Button>
        {backHref ? (
          <Link href={backHref}>
            <ArrowLeftIcon aria-hidden /> {labels?.back ?? "Tilbake"}
          </Link>
        ) : null}
      </div>
    </form>
  );
}
