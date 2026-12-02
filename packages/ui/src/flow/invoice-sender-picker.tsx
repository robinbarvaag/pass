import {
  Button,
  Fieldset,
  FieldsetDescription,
  FieldsetLegend,
  Heading,
  ValidationMessage,
} from "@digdir/designsystemet-react";
import { type ReactNode, useId } from "react";
import { ChoiceRadio } from "./choice-radio";

/** bps: no agreement, the invoice comes from the toll company. issuer: has an agreement. */
export type InvoiceSenderKind = "bps" | "issuer" | "foreign";

export type InvoiceSender = {
  id: string;
  name: string;
  kind: InvoiceSenderKind;
  /** Logo URL. Shown next to the name, never instead of it. */
  logo?: string;
};

export type InvoiceSenderPickerLabels = {
  question: string;
  hint: string;
  bps: string;
  issuer: string;
  other: string;
  unknown: string;
  unknownDescription: string;
  submit: string;
};

const nb: InvoiceSenderPickerLabels = {
  question: "Hvem står som avsender på fakturaen?",
  hint: "Se etter logoen eller navnet øverst på fakturaen.",
  bps: "Bompengeselskap",
  issuer: "Utsteder (du har brikkeavtale)",
  other: "Annet",
  unknown: "Jeg vet ikke",
  unknownDescription: "Vi stiller deg ett spørsmål til om brikken.",
  submit: "Neste",
};

export type InvoiceSenderPickerProps = {
  senders: InvoiceSender[];
  /** GET target. The choice lands in the URL, so the outcome works without JavaScript (P4, P5). */
  action: string;
  name?: string;
  /** Value sent for «Jeg vet ikke». */
  unknownValue?: string;
  carry?: Record<string, string>;
  defaultValue?: string;
  error?: string;
  /** The question is the page heading when the form stands alone in FlowShell. */
  headingLevel?: 1 | 2;
  labels?: Partial<InvoiceSenderPickerLabels>;
};

const groups: { kind: InvoiceSenderKind | "other"; label: keyof InvoiceSenderPickerLabels }[] = [
  { kind: "bps", label: "bps" },
  { kind: "issuer", label: "issuer" },
  { kind: "other", label: "other" },
];

// S4 «Jeg har fått en faktura»: the letterhead tells us the route. A toll company means no
// agreement; an issuer means you have one. «Jeg vet ikke» is always there (P6).
export function InvoiceSenderPicker({
  senders,
  action,
  name = "avsender",
  unknownValue = "vet-ikke",
  carry = {},
  defaultValue,
  error,
  headingLevel = 1,
  labels,
}: InvoiceSenderPickerProps) {
  const t = { ...nb, ...labels };
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hintId, error ? errorId : null].filter(Boolean).join(" ");

  const radio = (value: string, label: ReactNode, className: string, description?: string) => (
    <ChoiceRadio
      key={value}
      id={`${id}-${value}`}
      name={name}
      value={value}
      label={label}
      className={className}
      defaultChecked={value === defaultValue}
      required
      {...(description ? { description } : {})}
    />
  );

  return (
    <form method="get" action={action} className="pass-sender-picker" noValidate>
      {Object.entries(carry).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <Fieldset aria-invalid={error ? true : undefined} aria-describedby={describedBy}>
        <FieldsetLegend className="pass-sender-picker__legend">
          <Heading
            level={headingLevel}
            data-size="lg"
            // As the page's h1 it takes the one page title size (layout.css).
            className={headingLevel === 1 ? "pass-page-title" : undefined}
          >
            {t.question}
          </Heading>
        </FieldsetLegend>
        <FieldsetDescription id={hintId}>{t.hint}</FieldsetDescription>
        {error ? <ValidationMessage id={errorId}>{error}</ValidationMessage> : null}

        {groups.map((group) => {
          const inGroup = senders.filter((s) =>
            group.kind === "other" ? s.kind === "foreign" : s.kind === group.kind,
          );
          if (group.kind !== "other" && inGroup.length === 0) return null;
          return (
            <Fieldset key={group.kind} className="pass-sender-picker__group">
              <FieldsetLegend className="pass-flow-eyebrow">{t[group.label]}</FieldsetLegend>
              <div className="pass-sender-picker__options" data-kind={group.kind}>
                {inGroup.map((s) =>
                  radio(
                    s.id,
                    s.logo ? (
                      <>
                        <img className="pass-sender__logo" src={s.logo} alt="" />
                        <span className="pass-sender__name">{s.name}</span>
                      </>
                    ) : (
                      <span className="pass-sender__name">{s.name}</span>
                    ),
                    s.logo ? "pass-sender pass-sender--logo" : "pass-sender",
                  ),
                )}
                {group.kind === "other"
                  ? radio(
                      unknownValue,
                      <span className="pass-sender__name">{t.unknown}</span>,
                      "pass-sender pass-sender--unknown",
                      t.unknownDescription,
                    )
                  : null}
              </div>
            </Fieldset>
          );
        })}
      </Fieldset>
      <div className="pass-flow-actions">
        <Button type="submit">{t.submit}</Button>
      </div>
    </form>
  );
}
