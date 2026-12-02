import { Link } from "@digdir/designsystemet-react";

export type OfficialBarProps = {
  text?: string;
  link?: { href: string; label: string };
};

// A full-bleed navy band; its text sits in .pass-container, on the same left edge as the logo
// and the page content.
export function OfficialBar({
  text = "Offisiell informasjon om bompenger fra de regionale bompengeselskapene",
  link = { href: "/svindel", label: "Slik kjenner du igjen svindel" },
}: OfficialBarProps) {
  return (
    <div className="pass-official-bar" data-color="accent">
      <p className="pass-container pass-official-bar__inner">
        <span className="pass-official-bar__dot" aria-hidden="true" />
        <span className="pass-official-bar__text">
          {text}
          {" · "}
          <Link href={link.href}>{link.label}</Link>
        </span>
      </p>
    </div>
  );
}
