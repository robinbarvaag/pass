import type { ReactNode } from "react";

export type TollCalculatorLayoutProps = {
  /** The page's h1 and intro. */
  head: ReactNode;
  form: ReactNode;
  /** The answer, or an edge-state message. Empty before the first calculation. */
  result?: ReactNode;
  /** Shown in the result column before anything is calculated. */
  placeholder?: ReactNode;
};

// One screen (PLAN §6.8): the form and the answer side by side on wide screens, the form first
// on narrow ones. Reflows to one column at 320 px.
export function TollCalculatorLayout({
  head,
  form,
  result,
  placeholder,
}: TollCalculatorLayoutProps) {
  return (
    <div className="pass-calc">
      <div className="pass-calc__head">{head}</div>
      <div className="pass-calc__form">{form}</div>
      <div className="pass-calc__result">{result ?? placeholder}</div>
    </div>
  );
}
