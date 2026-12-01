import type { Color } from "@digdir/designsystemet-react/colors";

export type BpsCompany = {
  id: string;
  name: string;
  href: string;
  logoSrc: string;
  color?: Color;
};

/**
 * The five regional toll companies, for footer and endorsement strips. Presentation only:
 * which company helps a given user is decided by resolveActor in @autopass/core/routing.
 */
export function bpsCompanies(logoBase = "/brand/bps"): BpsCompany[] {
  const companies: Omit<BpsCompany, "logoSrc">[] = [
    {
      id: "fjellinjen",
      name: "Fjellinjen",
      href: "https://www.fjellinjen.no",
      color: "fjellinjen",
    },
    { id: "vegfinans", name: "Vegfinans", href: "https://www.vegfinans.no", color: "vegfinans" },
    { id: "ferde", name: "Ferde", href: "https://www.ferde.no", color: "ferde" },
    { id: "vegamot", name: "Vegamot", href: "https://www.vegamot.no", color: "vegamot" },
    {
      id: "bpsnord",
      name: "Bompengeselskap Nord",
      href: "https://www.bompengeselskapnord.no",
      color: "bpsnord",
    },
  ];
  return companies.map((company) => ({ ...company, logoSrc: `${logoBase}/${company.id}.png` }));
}
