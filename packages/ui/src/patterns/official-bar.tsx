import { Link } from "@digdir/designsystemet-react";

export type OfficialBarProps = {
  text?: string;
  link?: { href: string; label: string };
};

export function OfficialBar({
  text = "Offisiell informasjon om bompenger fra de regionale bompengeselskapene",
  link = { href: "/svindel", label: "Slik kjenner du igjen svindel" },
}: OfficialBarProps) {
  return (
    <div className="pass-official-bar" data-color="accent">
      <p>
        {text}
        {" · "}
        <Link href={link.href}>{link.label}</Link>
      </p>
    </div>
  );
}
