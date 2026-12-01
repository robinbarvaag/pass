export type LastReviewedLabels = {
  prefix: string;
  by: string;
};

const nb: LastReviewedLabels = { prefix: "Sist kontrollert", by: "av" };

export type LastReviewedProps = {
  /** ISO date, e.g. "2026-12-01" (Sanity `lastReviewedAt`). */
  date: string;
  /** Who checked it, e.g. "Ferde" (Sanity `lastReviewedBy`). */
  by?: string;
  /** BCP 47 locale for the date, e.g. "nb-NO", "en-GB", "pl-PL". */
  locale?: string;
  labels?: Partial<LastReviewedLabels>;
};

// «Sist kontrollert 1. desember 2026 av Ferde». Formatted in UTC so server and browser agree.
export function LastReviewed({ date, by, locale = "nb-NO", labels }: LastReviewedProps) {
  const t = { ...nb, ...labels };
  const parsed = new Date(date);
  const readable = Number.isNaN(parsed.getTime())
    ? date
    : new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(parsed);

  return (
    <p className="pass-last-reviewed">
      {t.prefix} <time dateTime={date}>{readable}</time>
      {by ? ` ${t.by} ${by}` : null}
    </p>
  );
}
