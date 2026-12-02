import { Tag } from "@digdir/designsystemet-react";
import type { ReactNode } from "react";

export type TollEstimateNoteProps = {
  /** «Estimat» */
  badge: string;
  /** «Priser fra NVDB, hentet 2. desember 2026.» */
  priceDate: ReactNode;
  /** The NLOD line, required wherever NVDB data is shown. */
  attribution: ReactNode;
  /** e.g. «Rutene er eksempeldata. I produksjon: selvhostet Valhalla.» */
  children?: ReactNode;
};

// Price date, «Estimat» and the source, said once and plainly under the answer.
export function TollEstimateNote({
  badge,
  priceDate,
  attribution,
  children,
}: TollEstimateNoteProps) {
  return (
    <div className="pass-toll-note">
      <p className="pass-toll-note__date">
        <Tag data-size="sm" data-color="neutral">
          {badge}
        </Tag>{" "}
        {priceDate}
      </p>
      {children ? <p>{children}</p> : null}
      <p className="pass-toll-note__attribution">{attribution}</p>
    </div>
  );
}
