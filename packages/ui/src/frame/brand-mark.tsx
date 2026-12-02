export type BrandMarkProps = {
  /** The home page of the current language. */
  href: string;
  /** The site name beside the logo on wide screens; hidden visually on small ones. */
  name?: string;
  /** Completes the link's name for screen readers: «autopass.no – til forsiden». */
  homeLabel?: string;
  /** The line under the name on wide screens. */
  tagline?: string;
  /** Language of `homeLabel` and `tagline` when it differs from the page. */
  lang?: string;
};

// «AutoPASS i hjørnet» (Profil.dc.html): the AutoPASS logo, inlined from
// docs/concept/brand/autopass-logo.svg with its geometry unchanged, so it needs no request and
// takes its colours from tokens (patterns.css). AutoPASS is a registered trademark; see
// docs/concept/brand/README.md for the usage rules (upright, unchanged, at least 24 px wide).
// The name comes from the content, not aria-label, so the visible «autopass.no» is always in it
// (WCAG 2.5.3); the tagline is left out of the name.
export function BrandMark({
  href,
  name = "autopass.no",
  homeLabel = "til forsiden",
  tagline = "Drevet av de regionale bompengeselskapene",
  lang,
}: BrandMarkProps) {
  return (
    <a href={href} className="pass-brand" lang={lang}>
      <AutopassLogo />
      <span className="pass-brand__text">
        <span className="pass-brand__name">
          {name} <span className="ds-sr-only">– {homeLabel}</span>
        </span>
        <span className="pass-brand__tagline" aria-hidden="true">
          {tagline}
        </span>
      </span>
    </a>
  );
}

export function AutopassLogo({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `pass-brand__logo ${className}` : "pass-brand__logo"}
      viewBox="0 0 48 77"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className="pass-brand__plate"
        d="M48 74.2C48 75.7 46.8 77 45.2 77H2.8C1.2 77 0 75.7 0 74.2V2.8C0 1.3 1.2 0 2.8 0H45.2C46.8 0 48 1.3 48 2.8V74.2Z"
      />
      <g className="pass-brand__ink">
        <path d="M9.19998 58.9C6.79998 58.9 4.09998 58.8 4.09998 56.4C4.09998 54.7 5.59998 54 8.89998 54C9.89998 54 11.2 54 11.2 54V53.3C11.2 52.3 10.3 52.3 9.19998 52.3C8.99998 52.3 8.89998 52.3 8.69998 52.3C7.29998 52.3 4.69998 52.7 4.69998 52.7V51.3C4.69998 51.3 7.49998 50.9 9.79998 50.9C13.8 50.9 14.1 52 14.1 54.3V58.5C12.4 58.8 10.8 58.9 9.19998 58.9ZM11.2 55.4H8.89998C7.89998 55.4 6.99998 55.5 6.99998 56.5C6.99998 57.6 8.19998 57.5 9.09998 57.5C9.79998 57.5 10.8 57.4 11.1 57.4V55.4H11.2Z" />
        <path d="M22.5 58.7V58C22 58.2 19.8 58.9 18.2 58.9C16.4 58.9 15.4 58 15.4 56.1V51.2H18.3V55.6C18.3 56.7 18.5 57.3 19.7 57.3C20.4 57.3 22.2 56.7 22.2 56.7V51.1H25.1V58.7H22.5Z" />
        <path d="M30.2 52.6V56.6C30.2 57 30.3 57.4 31 57.4H32.6V58.8H29.6C27.7 58.8 27.4 57.9 27.4 56.4V52.7H26V51.3H27.3V49.4L30.1 48.4V51.3H32.5V52.7H30.2V52.6Z" />
        <path d="M38.4 59C32.7 59 32.9 56.4 32.9 55C32.9 53.6 32.8 51 38.4 51C44 51 43.9 53.6 43.9 55C43.9 56.4 44.1 59 38.4 59ZM38.4 52.3C36.2 52.3 36 53.2 36 54.9C36 56.7 36.2 57.5 38.4 57.5C40.6 57.5 40.8 56.6 40.8 54.9C40.9 53.2 40.6 52.3 38.4 52.3Z" />
        <path d="M5.79998 67.5V71.2H4.59998V62H10.1C11.2 62 13.7 62.1 13.7 64.8C13.7 67.2 11.7 67.6 10.5 67.6H5.79998V67.5ZM5.79998 62.9V66.6H10.3C12.1 66.6 12.3 65.5 12.3 64.7C12.3 63.9 12 62.9 10.2 62.9H5.79998Z" />
        <path d="M22.0999 69H15.1999L14.0999 71.2H12.7999L17.5999 61.9H19.7999L24.5999 71.2H23.0999L22.0999 69ZM18.1999 62.9L15.6999 68H21.5999L18.9999 62.9H18.1999Z" />
        <path d="M25.6 71V70C25.8 70 28.4 70.4 29.9 70.4C31.3 70.4 33 70.2 33 68.8C33 68.1 32.6 67.7 31.9 67.5C31.6 67.4 31.2 67.3 30.8 67.2C30.4 67.1 29.9 67.1 29.4 67C29 66.9 28.6 66.9 28.1 66.8C26.8 66.5 25.5 66 25.5 64.3C25.5 61.9 28.1 61.7 30.1 61.7C31.5 61.7 33.4 62 33.6 62V63C33.5 63 31.5 62.7 30.1 62.7C28 62.7 26.8 63.1 26.8 64.3C26.8 65 27.3 65.3 27.9 65.5C28.2 65.6 28.6 65.7 28.9 65.7C29.2 65.8 29.5 65.8 29.8 65.8C30.2 65.9 30.7 65.9 31.2 66C31.7 66.1 32.2 66.2 32.6 66.4C33.5 66.8 34.1 67.4 34.1 68.5C34.1 70.9 31.6 71.3 29.8 71.3C28 71.4 25.7 71 25.6 71Z" />
        <path d="M35.3999 71V70C35.5999 70 38.1999 70.4 39.6999 70.4C41.0999 70.4 42.7999 70.2 42.7999 68.8C42.7999 68.1 42.3999 67.7 41.6999 67.5C41.3999 67.4 40.9999 67.3 40.5999 67.2C40.1999 67.1 39.6999 67.1 39.1999 67C38.7999 66.9 38.3999 66.9 37.8999 66.8C36.5999 66.5 35.2999 66 35.2999 64.3C35.2999 61.9 37.8999 61.7 39.8999 61.7C41.2999 61.7 43.1999 62 43.3999 62V63C43.2999 63 41.2999 62.7 39.8999 62.7C37.7999 62.7 36.5999 63.1 36.5999 64.3C36.5999 65 37.0999 65.3 37.6999 65.5C37.9999 65.6 38.3999 65.7 38.6999 65.7C38.9999 65.8 39.2999 65.8 39.5999 65.8C39.9999 66 40.4999 66 40.9999 66.1C41.4999 66.2 41.9999 66.3 42.3999 66.5C43.2999 66.9 43.8999 67.5 43.8999 68.6C43.8999 71 41.3999 71.4 39.5999 71.4C37.7999 71.4 35.4999 71 35.3999 71Z" />
        <path d="M44.9 5.3C44.9 6.5 43.9 7.5 42.7 7.5C41.5 7.5 40.5 6.5 40.5 5.3C40.5 4.1 41.5 3.1 42.7 3.1C43.9 3.1 44.9 4.1 44.9 5.3Z" />
        <path d="M17.5 3.4C17.5 18.4 29.6 30.6 44.6 30.6V27.4C31.4 27.4 20.7 16.7 20.7 3.5H17.5V3.4Z" />
        <path d="M27.9 3.4H24.7C24.7 14.4 33.5999 23.4 44.5999 23.4V20.2C35.3999 20.1 27.9 12.6 27.9 3.4Z" />
        <path d="M35.1 3.4H31.9C31.9 10.4 37.6 16.2 44.6 16.2V13C39.4 12.9 35.1 8.6 35.1 3.4Z" />
      </g>
    </svg>
  );
}
