import { Button, Fieldset, FieldsetLegend, Paragraph } from "@digdir/designsystemet-react";

export type FeedbackPromptLabels = {
  question: string;
  yes: string;
  no: string;
  privacy: string;
  thanks: string;
};

const nb: FeedbackPromptLabels = {
  question: "Fant du det du lette etter?",
  yes: "Ja",
  no: "Nei",
  privacy: "Svaret er anonymt. Vi lagrer bare ja eller nei for denne siden.",
  thanks: "Takk for svaret! Det hjelper oss å gjøre siden bedre.",
};

export type FeedbackPromptProps = {
  /** Endpoint that counts the answer and redirects back with ?takk=1. */
  action?: string;
  /** Page id or path the answer belongs to. */
  page: string;
  /** Show the thank-you text instead of the question (after the redirect). */
  answered?: boolean;
  labels?: Partial<FeedbackPromptLabels>;
};

// GET form with two submit buttons: works without JavaScript, sends no identity, no cookies.
export function FeedbackPrompt({
  action = "/tilbakemelding",
  page,
  answered = false,
  labels,
}: FeedbackPromptProps) {
  const t = { ...nb, ...labels };

  if (answered) {
    return (
      <div className="pass-feedback">
        <Paragraph className="pass-feedback__thanks">{t.thanks}</Paragraph>
      </div>
    );
  }

  return (
    <form method="get" action={action} className="pass-feedback">
      <input type="hidden" name="side" value={page} />
      <Fieldset>
        <FieldsetLegend>{t.question}</FieldsetLegend>
        <div className="pass-feedback__actions">
          <Button type="submit" name="svar" value="ja" variant="secondary">
            {t.yes}
          </Button>
          <Button type="submit" name="svar" value="nei" variant="secondary">
            {t.no}
          </Button>
        </div>
      </Fieldset>
      <Paragraph data-size="xs" className="pass-feedback__privacy">
        {t.privacy}
      </Paragraph>
    </form>
  );
}
