import { Link } from "@digdir/designsystemet-react";
import { PadlockLockedIcon } from "@navikt/aksel-icons";
import type { ReactNode } from "react";

export type PrivacyNoteProps = {
  children?: ReactNode;
  link?: { href: string; label: string };
};

// Said where the user types something, not hidden in a policy page.
export function PrivacyNote({
  children = "Vi lagrer ikke postnummeret ditt. Det brukes bare til å finne riktig selskap.",
  link,
}: PrivacyNoteProps) {
  return (
    <p className="pass-privacy-note">
      <PadlockLockedIcon aria-hidden className="pass-privacy-note__icon" />
      <span>
        {children}
        {link ? (
          <>
            {" "}
            <Link href={link.href}>{link.label}</Link>
          </>
        ) : null}
      </span>
    </p>
  );
}
