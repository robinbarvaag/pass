import { ExternalLinkIcon } from "@navikt/aksel-icons";
import type { ReactNode } from "react";

export type HandoffNoticeProps = {
  destination: string;
  children?: ReactNode;
  /**
   * The external-link icon before the text. Leave it out where the link right above already
   * carries it (the ActorCard button), so the icon is not said twice.
   */
  icon?: boolean;
};

export function HandoffNotice({ destination, children, icon = true }: HandoffNoticeProps) {
  return (
    <p className="pass-handoff" data-icon={icon ? undefined : "none"}>
      {icon ? <ExternalLinkIcon aria-hidden fontSize="1.25em" /> : null}
      <span>{children ?? <>Du forlater autopass.no og går til {destination}.</>}</span>
    </p>
  );
}
