"use client";

import { classifyQuery, MAX_QUERY_LENGTH } from "@autopass/core/search";
import { Button, Field, FieldDescription, Input, Label, ValidationMessage } from "@autopass/ui";
import { type FormEvent, useId, useRef, useState } from "react";

type SearchFormProps = {
  action: string;
  label: string;
  hint: string;
  submitLabel: string;
  /** Shown instead of sending the query when it looks like personal data. */
  personalMessage: string;
  defaultValue?: string;
};

// A plain GET form, so search works without JavaScript. With JavaScript, a query that looks like
// personal data is stopped here and never leaves the browser (PLAN §6.7, step 0); without it, the
// server does not search and redirects to a URL without it. The ids are set by hand so the label and
// description are wired in the server HTML (see PostcodeField).
export function SearchForm({
  action,
  label,
  hint,
  submitLabel,
  personalMessage,
  defaultValue,
}: SearchFormProps) {
  const id = useId();
  const inputId = `${id}-q`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const field = input.current;
    if (!field || classifyQuery(field.value).kind !== "personal") {
      setError(null);
      return;
    }
    event.preventDefault();
    field.value = "";
    setError(personalMessage);
    field.focus();
  }

  return (
    <search className="site-search__form">
      <form method="get" action={action} onSubmit={onSubmit} noValidate>
        <Field>
          <Label htmlFor={inputId}>{label}</Label>
          <FieldDescription id={hintId}>{hint}</FieldDescription>
          <div className="site-search__row">
            <Input
              id={inputId}
              ref={input}
              type="search"
              name="q"
              defaultValue={defaultValue}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              maxLength={MAX_QUERY_LENGTH}
              aria-describedby={error ? `${hintId} ${errorId}` : hintId}
              aria-invalid={error ? true : undefined}
            />
            <Button type="submit">{submitLabel}</Button>
          </div>
          {error ? <ValidationMessage id={errorId}>{error}</ValidationMessage> : null}
        </Field>
      </form>
    </search>
  );
}
