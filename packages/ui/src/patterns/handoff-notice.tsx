import { ExternalLinkIcon } from "@navikt/aksel-icons";
import type { ReactNode } from "react";

export type HandoffNoticeProps = {
  destination: string;
  children?: ReactNode;
};

export function HandoffNotice({ destination, children }: HandoffNoticeProps) {
  return (
    <p className="pass-handoff">
      <ExternalLinkIcon aria-hidden fontSize="1.25em" />
      <span>{children ?? <>Du forlater autopass.no og går til {destination}.</>}</span>
    </p>
  );
}
