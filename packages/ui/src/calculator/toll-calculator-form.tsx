import {
  Button,
  ErrorSummary,
  ErrorSummaryHeading,
  ErrorSummaryItem,
  ErrorSummaryLink,
  ErrorSummaryList,
  Field,
  Fieldset,
  FieldsetLegend,
  Heading,
  Input,
  Label,
  Select,
  ValidationMessage,
} from "@digdir/designsystemet-react";
import { CalculatorIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";
import { ChoiceRadio } from "../flow/choice-radio";

export type TollPlaceOption = {
  value: string;
  label: string;
  /** Region shown as an <optgroup>, e.g. «Vestland». */
  group: string;
};

export type TollChoice = { value: string; label: string; description?: string };

export type TollCalculatorValues = {
  from: string;
  to: string;
  date: string;
  time: string;
  vehicle: string;
  fuel: string;
  agreement: boolean;
};

export type TollCalculatorField = "from" | "to" | "date" | "time";

export type TollCalculatorFormLabels = {
  heading: string;
  from: string;
  to: string;
  placesNote: string;
  choosePlace: string;
  departure: string;
  date: string;
  time: string;
  vehicle: string;
  fuel: string;
  agreement: string;
  agreementDescription: string;
  submit: string;
  errorSummary: string;
};

const nb: TollCalculatorFormLabels = {
  heading: "Turen din",
  from: "Fra",
  to: "Til",
  placesNote: "Prototypen kan bare regne på eksempelsteder. Velg fra listen.",
  choosePlace: "Velg sted",
  departure: "Avreise",
  date: "Dato",
  time: "Klokkeslett",
  vehicle: "Kjøretøy",
  fuel: "Drivstoff",
  agreement: "Jeg har brikke og avtale",
  agreementDescription: "Vi viser begge prisene uansett. Valget bestemmer hvilken som står først.",
  submit: "Regn ut bompenger",
  errorSummary: "Før vi kan regne ut prisen, må du rette dette:",
};

export const TOLL_VEHICLES_NB: TollChoice[] = [
  { value: "personbil", label: "Personbil", description: "Takstgruppe 1" },
  { value: "varebil", label: "Varebil under 3,5 tonn", description: "Takstgruppe 1" },
  {
    value: "tung",
    label: "Lastebil eller buss over 3,5 tonn",
    description: "Takstgruppe 2. Vekten står i vognkortet, felt F.2.",
  },
];

export const TOLL_FUELS_NB: TollChoice[] = [
  { value: "fossil", label: "Bensin eller diesel" },
  { value: "el", label: "Elbil" },
  { value: "hydrogen", label: "Hydrogen" },
  { value: "hybrid", label: "Ladbar hybrid" },
];

export type TollCalculatorFormProps = {
  /** GET target, usually the page itself with `#resultat` so the browser lands on the answer. */
  action: string;
  places: TollPlaceOption[];
  values: TollCalculatorValues;
  errors?: Partial<Record<TollCalculatorField, string>>;
  vehicles?: TollChoice[];
  fuels?: TollChoice[];
  labels?: Partial<TollCalculatorFormLabels>;
  /** Field names in the query string. */
  names?: Partial<Record<keyof TollCalculatorValues, string>>;
  /** Under the button, e.g. a PrivacyNote. */
  footer?: ReactNode;
  /**
   * Stable prefix for the field ids, so a TollCalculatorErrors elsewhere on the page can link
   * to the fields. Defaults to a React id.
   */
  idPrefix?: string;
};

/** The id of a form field, for links from TollCalculatorErrors. */
export function tollFieldId(idPrefix: string, field: TollCalculatorField): string {
  return `${idPrefix}-${field}`;
}

export type TollCalculatorErrorsProps = {
  idPrefix: string;
  errors: Partial<Record<TollCalculatorField, string>>;
  heading?: string;
  id?: string;
};

// The error summary, placed where the answer would have been: a submit lands there (#resultat),
// and each line links to its field (Designsystemet ErrorSummary pattern).
export function TollCalculatorErrors({
  idPrefix,
  errors,
  heading = nb.errorSummary,
  id,
}: TollCalculatorErrorsProps) {
  const headingId = useId();
  const listed = (Object.keys(errors) as TollCalculatorField[]).filter((f) => errors[f]);
  if (!listed.length) return null;
  // Role and name in the server HTML: Designsystemet's element only adds them once its script
  // runs, and the GET form must read the same without JavaScript (P5).
  return (
    <ErrorSummary id={id} tabIndex={id ? -1 : undefined} role="group" aria-labelledby={headingId}>
      <ErrorSummaryHeading id={headingId}>{heading}</ErrorSummaryHeading>
      <ErrorSummaryList>
        {listed.map((field) => (
          <ErrorSummaryItem key={field}>
            <ErrorSummaryLink href={`#${tollFieldId(idPrefix, field)}`}>
              {errors[field]}
            </ErrorSummaryLink>
          </ErrorSummaryItem>
        ))}
      </ErrorSummaryList>
    </ErrorSummary>
  );
}

const NAMES: Record<keyof TollCalculatorValues, string> = {
  from: "fra",
  to: "til",
  date: "dato",
  time: "tid",
  vehicle: "kjoretoy",
  fuel: "drivstoff",
  agreement: "avtale",
};

// One screen (PLAN §6.8): where, when, what you drive and whether you have an agreement.
// A plain GET form: works without JavaScript and every answer has a URL (P4, P5). Ids are set
// by hand, as in PostcodeField, so labels hold before <ds-field> upgrades in the browser.
export function TollCalculatorForm({
  action,
  places,
  values,
  errors = {},
  vehicles = TOLL_VEHICLES_NB,
  fuels = TOLL_FUELS_NB,
  labels,
  names,
  footer,
  idPrefix,
}: TollCalculatorFormProps) {
  const t = { ...nb, ...labels };
  const n = { ...NAMES, ...names };
  const reactId = useId();
  const id = idPrefix ?? reactId;
  const ids = {
    heading: `${id}-heading`,
    note: `${id}-note`,
    from: tollFieldId(id, "from"),
    to: tollFieldId(id, "to"),
    date: tollFieldId(id, "date"),
    time: tollFieldId(id, "time"),
    agreement: `${id}-agreement`,
    agreementDescription: `${id}-agreement-description`,
  };
  const errorId = (field: TollCalculatorField) => `${ids[field]}-error`;
  const describedBy = (field: TollCalculatorField, ...more: string[]) =>
    [...more, errors[field] ? errorId(field) : null].filter(Boolean).join(" ") || undefined;

  const groups = [...new Set(places.map((p) => p.group))];
  const placeSelect = (field: "from" | "to") => (
    <Field className="pass-calc-form__field">
      <Label htmlFor={ids[field]}>{t[field]}</Label>
      <Select
        id={ids[field]}
        name={n[field]}
        defaultValue={values[field]}
        aria-describedby={describedBy(field, ids.note)}
        aria-invalid={errors[field] ? true : undefined}
      >
        <option value="">{t.choosePlace}</option>
        {groups.map((group) => (
          <optgroup key={group} label={group}>
            {places
              .filter((p) => p.group === group)
              .map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
          </optgroup>
        ))}
      </Select>
      {errors[field] ? (
        <ValidationMessage id={errorId(field)}>{errors[field]}</ValidationMessage>
      ) : null}
    </Field>
  );

  return (
    <form
      method="get"
      action={action}
      className="pass-calc-form"
      aria-labelledby={ids.heading}
      noValidate
    >
      <Heading level={2} data-size="sm" id={ids.heading} className="pass-calc-form__heading">
        {t.heading}
      </Heading>

      <div className="pass-calc-form__places">
        {placeSelect("from")}
        {placeSelect("to")}
        <p className="pass-calc-form__note" id={ids.note}>
          {t.placesNote}
        </p>
      </div>

      <Fieldset className="pass-calc-form__group">
        <FieldsetLegend>{t.departure}</FieldsetLegend>
        <div className="pass-calc-form__pair">
          <Field className="pass-calc-form__field">
            <Label htmlFor={ids.date}>{t.date}</Label>
            <Input
              id={ids.date}
              type="date"
              name={n.date}
              defaultValue={values.date}
              aria-describedby={describedBy("date")}
              aria-invalid={errors.date ? true : undefined}
            />
            {errors.date ? (
              <ValidationMessage id={errorId("date")}>{errors.date}</ValidationMessage>
            ) : null}
          </Field>
          <Field className="pass-calc-form__field">
            <Label htmlFor={ids.time}>{t.time}</Label>
            <Input
              id={ids.time}
              type="time"
              name={n.time}
              defaultValue={values.time}
              aria-describedby={describedBy("time")}
              aria-invalid={errors.time ? true : undefined}
            />
            {errors.time ? (
              <ValidationMessage id={errorId("time")}>{errors.time}</ValidationMessage>
            ) : null}
          </Field>
        </div>
      </Fieldset>

      <Fieldset className="pass-calc-form__group">
        <FieldsetLegend>{t.vehicle}</FieldsetLegend>
        {/* Same wrapper as the fuels, so both legends sit the same distance from their choices. */}
        <div className="pass-calc-form__options" data-layout="stack">
          {vehicles.map((o) => (
            <ChoiceRadio
              key={o.value}
              id={`${id}-vehicle-${o.value}`}
              name={n.vehicle}
              value={o.value}
              label={o.label}
              description={o.description}
              defaultChecked={o.value === values.vehicle}
            />
          ))}
        </div>
      </Fieldset>

      <Fieldset className="pass-calc-form__group">
        <FieldsetLegend>{t.fuel}</FieldsetLegend>
        <div className="pass-calc-form__options">
          {fuels.map((o) => (
            <ChoiceRadio
              key={o.value}
              id={`${id}-fuel-${o.value}`}
              name={n.fuel}
              value={o.value}
              label={o.label}
              description={o.description}
              defaultChecked={o.value === values.fuel}
            />
          ))}
        </div>
      </Fieldset>

      <Field className="pass-calc-form__agreement">
        <Input
          type="checkbox"
          role="switch"
          id={ids.agreement}
          name={n.agreement}
          value="ja"
          defaultChecked={values.agreement}
          aria-describedby={ids.agreementDescription}
        />
        <Label htmlFor={ids.agreement} weight="regular">
          {t.agreement}
        </Label>
        <div data-field="description" id={ids.agreementDescription}>
          {t.agreementDescription}
        </div>
      </Field>

      <Button type="submit" className="pass-calc-form__submit">
        <CalculatorIcon aria-hidden />
        {t.submit}
      </Button>
      {footer}
    </form>
  );
}
