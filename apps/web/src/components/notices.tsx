import { type DynamicFetchOptions, getNotices } from "@autopass/cms/live";
import { Alert } from "@autopass/ui";
import { stegaClean } from "next-sanity";
import { RichText } from "./portable-text";

const TONE_COLOR = {
  info: "info",
  warning: "warning",
  danger: "danger",
  success: "success",
} as const;

type Placement =
  | { placement: "global" }
  | { placement: "home" }
  | { placement: "tasks"; taskId: string };

/** Notices for one placement. Time windows are applied in getNotices. */
export async function Notices({
  locale,
  where,
  ...opts
}: { locale: string; where: Placement } & DynamicFetchOptions) {
  const notices = (await getNotices(locale, opts)).filter((n) => {
    const placement = stegaClean(n.placement);
    if (placement !== where.placement) return false;
    return (
      where.placement !== "tasks" || (n.taskIds ?? []).some((id) => stegaClean(id) === where.taskId)
    );
  });
  if (!notices.length) return null;

  return notices.map((notice) => (
    <div key={notice._id} className="site-notice">
      <div className="site-container">
        <Alert
          data-color={TONE_COLOR[stegaClean(notice.tone) as keyof typeof TONE_COLOR] ?? "info"}
        >
          <RichText value={notice.body} locale={locale} />
        </Alert>
      </div>
    </div>
  ));
}
