import type { Color } from "@digdir/designsystemet-react/colors";

export type EndorsementBarLabels = {
  text: string;
  autopassAlt: string;
};

const nb: EndorsementBarLabels = {
  text: "Bompengeselskap i AutoPASS-samarbeidet",
  autopassAlt: "AutoPASS",
};

export type EndorsementBarProps = {
  company: { name: string; logoSrc: string; color?: Color };
  autopassLogoSrc: string;
  labels?: Partial<EndorsementBarLabels>;
};

// «AutoPASS i hjørnet» (Profil, K02): the company's own logo on the left, the AutoPASS mark in
// the top-right corner, as AutoPASS' own logo rules require. The company colour is only a
// stripe; logo and name always carry the identity (WCAG 1.4.1).
export function EndorsementBar({ company, autopassLogoSrc, labels }: EndorsementBarProps) {
  const t = { ...nb, ...labels };

  return (
    <div className="pass-endorsement" data-color={company.color}>
      <div className="pass-endorsement__sender">
        <img className="pass-endorsement__logo" src={company.logoSrc} alt={company.name} />
        <p className="pass-endorsement__text">{t.text}</p>
      </div>
      <img className="pass-endorsement__mark" src={autopassLogoSrc} alt={t.autopassAlt} />
    </div>
  );
}
