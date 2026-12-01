import { type DynamicFetchOptions, getNotices } from "@autopass/cms/live";
import { NoticeBanner, type NoticeTone } from "@autopass/ui";
import { stegaClean } from "next-sanity";
import { t } from "@/lib/i18n";
import { RichText } from "./portable-text";

// NoticeBanner speaks the tone in text (WCAG 1.4.1); it has no success tone, so that reads as info.
const TONE: Record<string, NoticeTone> = {
  info: "info",
  warning: "warning",
  danger: "danger",
  success: "info",
};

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
        <NoticeBanner
          tone={TONE[stegaClean(notice.tone) ?? "info"] ?? "info"}
          labels={t(locale).noticeTone}
        >
          <RichText value={notice.body} locale={locale} />
        </NoticeBanner>
      </div>
    </div>
  ));
}
