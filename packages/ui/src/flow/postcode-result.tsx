import { Link } from "@digdir/designsystemet-react";
import type { SeverityColors } from "@digdir/designsystemet-react/colors";
import {
  CheckmarkCircleIcon,
  ExclamationmarkTriangleIcon,
  InformationSquareIcon,
  XMarkOctagonIcon,
} from "@navikt/aksel-icons";

export type PostcodeResultStatus = "found" | "unknown" | "po-box" | "svalbard" | "invalid";

export type PostcodeResultLabels = {
  found: string;
  unknown: string;
  poBox: string;
  svalbard: string;
  invalid: string;
  unknownMessage: (postcode: string) => string;
  poBoxMessage: (postcode: string) => string;
  svalbardMessage: (postcode: string) => string;
  invalidMessage: (value: string) => string;
  change: string;
  /** Read after «Endre» by screen readers only, so the link makes sense out of context. */
  changeContext: string;
  alternative: string;
};

const nb: PostcodeResultLabels = {
  found: "Treff",
  unknown: "Ukjent postnummer",
  poBox: "Postboks",
  svalbard: "Svalbard",
  invalid: "Ikke et postnummer",
  unknownMessage: (p) => `Vi fant ikke ${p}. Sjekk at du har skrevet riktig.`,
  poBoxMessage: (p) => `${p} er et postboksnummer. Skriv postnummeret til adressen der du bor.`,
  svalbardMessage: () =>
    "Det er ingen bomstasjoner på Svalbard, så du trenger verken avtale eller fritak der.",
  invalidMessage: (v) => `«${v}» er ikke et postnummer. Skriv fire siffer, for eksempel 5003.`,
  change: "Endre",
  changeContext: "postnummer",
  alternative: "Velg kommune i en liste i stedet",
};

export type PostcodeResultProps = {
  status: PostcodeResultStatus;
  /** What the person typed. For «invalid» this is shown as typed. */
  postcode: string;
  /** Poststed, e.g. «Bergen». Only used when found. */
  place?: string;
  /** e.g. «Bergen kommune». Only used when found. */
  municipality?: string;
  changeHref?: string;
  /** Never a dead end (P6): offered when the postcode could not be used. */
  alternativeHref?: string;
  /** Announce changes (role="status") when the result updates in place without a page load. */
  live?: boolean;
  labels?: Partial<PostcodeResultLabels>;
};

type IconComponent = typeof CheckmarkCircleIcon;

const look: Record<PostcodeResultStatus, { color: SeverityColors; Icon: IconComponent }> = {
  found: { color: "success", Icon: CheckmarkCircleIcon },
  unknown: { color: "warning", Icon: ExclamationmarkTriangleIcon },
  "po-box": { color: "warning", Icon: ExclamationmarkTriangleIcon },
  svalbard: { color: "info", Icon: InformationSquareIcon },
  invalid: { color: "danger", Icon: XMarkOctagonIcon },
};

// The answer to «Hvor er du folkeregistrert?». The status word carries the meaning; colour and
// icon only repeat it (WCAG 1.4.1).
export function PostcodeResult({
  status,
  postcode,
  place,
  municipality,
  changeHref,
  alternativeHref,
  live = false,
  labels,
}: PostcodeResultProps) {
  const t = { ...nb, ...labels };
  const { color, Icon } = look[status];
  const usable = status === "found";

  const heading = {
    found: t.found,
    unknown: t.unknown,
    "po-box": t.poBox,
    svalbard: t.svalbard,
    invalid: t.invalid,
  }[status];

  let message: string;
  switch (status) {
    case "found":
      message =
        [postcode, place].filter(Boolean).join(" ") + (municipality ? `, ${municipality}` : "");
      break;
    case "unknown":
      message = t.unknownMessage(postcode);
      break;
    case "po-box":
      message = t.poBoxMessage(postcode);
      break;
    case "svalbard":
      message = t.svalbardMessage(postcode);
      break;
    case "invalid":
      message = t.invalidMessage(postcode);
      break;
  }

  return (
    <div
      className="pass-postcode-result"
      data-color={color}
      data-status={status}
      role={live ? "status" : undefined}
    >
      <Icon aria-hidden className="pass-postcode-result__icon" />
      <div className="pass-postcode-result__text">
        <p className="pass-flow-eyebrow">{heading}</p>
        <p className="pass-postcode-result__message" data-found={usable ? "" : undefined}>
          {message}
        </p>
        {!usable && alternativeHref ? (
          <p className="pass-postcode-result__alternative">
            <Link href={alternativeHref}>{t.alternative}</Link>
          </p>
        ) : null}
      </div>
      {changeHref ? (
        <Link href={changeHref} className="pass-postcode-result__change">
          {t.change} <span className="ds-sr-only">{t.changeContext}</span>
        </Link>
      ) : null}
    </div>
  );
}
