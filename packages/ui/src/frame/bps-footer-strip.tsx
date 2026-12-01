import { useId } from "react";
import type { BpsCompany } from "./bps-companies";

export type BpsFooterStripProps = {
  companies: BpsCompany[];
  heading?: string;
  headingLevel?: 2 | 3;
};

// The five BPS logos with equal weight (KONSEPT §4). Each logo is the link; its alt text is the
// company name, so the link has a name without colour or image recognition.
export function BpsFooterStrip({
  companies,
  heading = "Drevet av de regionale bompengeselskapene",
  headingLevel = 2,
}: BpsFooterStripProps) {
  const headingId = useId();
  const HeadingTag = headingLevel === 2 ? "h2" : "h3";

  return (
    <section className="pass-bps-strip" aria-labelledby={headingId}>
      <HeadingTag id={headingId} className="pass-bps-strip__heading">
        {heading}
      </HeadingTag>
      <ul className="pass-bps-strip__list">
        {companies.map((company) => (
          <li key={company.id}>
            <a href={company.href} className="pass-bps-strip__link">
              <img src={company.logoSrc} alt={company.name} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
