import { Heading, Link } from "@digdir/designsystemet-react";
import { type ReactNode, useId } from "react";

export type SummaryAnswer = {
  question: string;
  answer: ReactNode;
  /** Back to the step with the answer kept in the URL. Leave out for answers that cannot change. */
  changeHref?: string;
};

export type AnswerSummaryLabels = {
  title: string;
  change: string;
};

const nb: AnswerSummaryLabels = {
  title: "Dine svar",
  change: "Endre",
};

export type AnswerSummaryProps = {
  answers: SummaryAnswer[];
  headingLevel?: 2 | 3;
  labels?: Partial<AnswerSummaryLabels>;
};

// «Dine svar» on the outcome page: shows why we landed here and lets you change one answer
// without starting over (P6). Each «Endre» link names its question for screen readers.
export function AnswerSummary({ answers, headingLevel = 2, labels }: AnswerSummaryProps) {
  const t = { ...nb, ...labels };
  const headingId = useId();

  return (
    <section className="pass-answers" aria-labelledby={headingId}>
      <Heading level={headingLevel} data-size="xs" id={headingId}>
        {t.title}
      </Heading>
      <dl className="pass-answers__list">
        {answers.map((a) => (
          <div key={a.question} className="pass-answers__row">
            <dt className="pass-answers__question">{a.question}</dt>
            <dd className="pass-answers__answer">{a.answer}</dd>
            {a.changeHref ? (
              <dd className="pass-answers__change">
                <Link href={a.changeHref}>
                  {t.change}
                  <span className="ds-sr-only">: {a.question}</span>
                </Link>
              </dd>
            ) : null}
          </div>
        ))}
      </dl>
    </section>
  );
}
