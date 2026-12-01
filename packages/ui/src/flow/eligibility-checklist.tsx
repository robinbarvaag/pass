import {
  Button,
  ErrorSummary,
  ErrorSummaryHeading,
  ErrorSummaryItem,
  ErrorSummaryLink,
  ErrorSummaryList,
  Fieldset,
  FieldsetDescription,
  FieldsetLegend,
  Heading,
  Tag,
  ValidationMessage,
} from "@digdir/designsystemet-react";
import { CheckmarkIcon, CircleIcon, XMarkIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";
import { ChoiceRadio } from "./choice-radio";

export type EligibilityCondition = {
  /** Also the query parameter name in the form variant. */
  id: string;
  /** A fact, not an identity (P9): «Har du parkeringstillatelse for forflytningshemmede?» */
  label: string;
  /** Where to find the answer, e.g. «Står på kortet fra kommunen». */
  hint?: ReactNode;
  /** List variant only: shows «Oppfylt» / «Ikke oppfylt» once known. */
  met?: boolean;
};

export type EligibilityAnswer = "ja" | "nei";

export type EligibilityChecklistLabels = {
  title: string;
  yes: string;
  no: string;
  met: string;
  notMet: string;
  submit: string;
  errorSummary: string;
};

const nb: EligibilityChecklistLabels = {
  title: "Dette må være på plass",
  yes: "Ja",
  no: "Nei",
  met: "Oppfylt",
  notMet: "Ikke oppfylt",
  submit: "Sjekk om du kan få fritak",
  errorSummary: "Svar på spørsmålene under for å gå videre",
};

type CommonProps = {
  conditions: EligibilityCondition[];
  title?: string;
  intro?: ReactNode;
  headingLevel?: 1 | 2 | 3;
  labels?: Partial<EligibilityChecklistLabels>;
};

export type EligibilityChecklistProps =
  | (CommonProps & { variant?: "list" })
  | (CommonProps & {
      variant: "form";
      /** GET target: every answer is in the URL (P4, P5). */
      action: string;
      carry?: Record<string, string>;
      values?: Record<string, EligibilityAnswer>;
      /** Error message per condition id. */
      errors?: Record<string, string>;
    });

// Fritak: what must be in place before you apply. As a list it prepares you; as a form it asks
// one fact per condition and lets the outcome page decide.
export function EligibilityChecklist(props: EligibilityChecklistProps) {
  const t = { ...nb, ...props.labels };
  const id = useId();
  const level = props.headingLevel ?? 2;
  const headingId = `${id}-heading`;

  const heading = (
    <div className="pass-eligibility__head">
      <Heading level={level} data-size={level === 1 ? "lg" : "sm"} id={headingId}>
        {props.title ?? t.title}
      </Heading>
      {props.intro ? <div className="pass-eligibility__intro">{props.intro}</div> : null}
    </div>
  );

  if (props.variant !== "form") {
    return (
      <section className="pass-eligibility" aria-labelledby={headingId}>
        {heading}
        <ul className="pass-eligibility__list">
          {props.conditions.map((c) => {
            const state = c.met === undefined ? "open" : c.met ? "met" : "not-met";
            const Icon =
              state === "met" ? CheckmarkIcon : state === "not-met" ? XMarkIcon : CircleIcon;
            return (
              <li key={c.id} className="pass-eligibility__item" data-state={state}>
                <Icon aria-hidden className="pass-eligibility__icon" />
                <div className="pass-eligibility__text">
                  <span className="pass-eligibility__label">{c.label}</span>
                  {c.hint ? <span className="pass-eligibility__hint">{c.hint}</span> : null}
                </div>
                {state === "open" ? null : (
                  <Tag data-color={state === "met" ? "success" : "danger"} data-size="sm">
                    {state === "met" ? t.met : t.notMet}
                  </Tag>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  const { action, carry = {}, values = {}, errors = {} } = props;
  const fieldId = (conditionId: string) => `${id}-${conditionId}`;
  const errorEntries = props.conditions.filter((c) => errors[c.id]);

  return (
    <form
      method="get"
      action={action}
      className="pass-eligibility"
      aria-labelledby={headingId}
      noValidate
    >
      {Object.entries(carry).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      {heading}
      {errorEntries.length ? (
        <ErrorSummary>
          <ErrorSummaryHeading level={level === 3 ? 3 : 2} data-size="xs">
            {t.errorSummary}
          </ErrorSummaryHeading>
          <ErrorSummaryList>
            {errorEntries.map((c) => (
              <ErrorSummaryItem key={c.id}>
                <ErrorSummaryLink href={`#${fieldId(c.id)}-ja`}>{errors[c.id]}</ErrorSummaryLink>
              </ErrorSummaryItem>
            ))}
          </ErrorSummaryList>
        </ErrorSummary>
      ) : null}
      {props.conditions.map((c) => {
        const base = fieldId(c.id);
        const error = errors[c.id];
        const describedBy = [c.hint ? `${base}-hint` : null, error ? `${base}-error` : null]
          .filter(Boolean)
          .join(" ");
        return (
          <Fieldset
            key={c.id}
            className="pass-eligibility__question"
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy || undefined}
          >
            <FieldsetLegend>{c.label}</FieldsetLegend>
            {c.hint ? (
              <FieldsetDescription id={`${base}-hint`}>{c.hint}</FieldsetDescription>
            ) : null}
            {error ? <ValidationMessage id={`${base}-error`}>{error}</ValidationMessage> : null}
            <div className="pass-eligibility__answers">
              {(["ja", "nei"] as const).map((answer) => (
                <ChoiceRadio
                  key={answer}
                  id={`${base}-${answer}`}
                  name={c.id}
                  value={answer}
                  label={answer === "ja" ? t.yes : t.no}
                  defaultChecked={values[c.id] === answer}
                  required
                />
              ))}
            </div>
          </Fieldset>
        );
      })}
      <div className="pass-flow-actions">
        <Button type="submit">{t.submit}</Button>
      </div>
    </form>
  );
}
