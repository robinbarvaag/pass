import { Heading, Paragraph } from "@digdir/designsystemet-react";
import { ArrowRightIcon } from "@navikt/aksel-icons";
import { type ReactNode, useId } from "react";
import { CornerArcs } from "./corner-arcs";

export type HeroContact = {
  href: string;
  /** E.g. «Hvem skal jeg kontakte?» */
  label: ReactNode;
  /** One short line under the label. */
  description?: ReactNode;
};

export type HeroProps = {
  /** The question in the user's words. Bold, like «auto» in the logo. */
  heading?: ReactNode;
  /** Thin, spaced capitals above the heading, like «PASS» in the logo. */
  eyebrow?: string;
  intro?: ReactNode;
  /** Shortcut under the intro, typically SearchAskField (variant «pill») or PostcodeField. */
  children?: ReactNode;
  /**
   * The big «Hvem skal jeg kontakte?» button in the navy band on small screens (canvas Hjem).
   * Wide screens have it in the site header, so it is not shown there.
   */
  contact?: HeroContact;
  /**
   * Picture inside the signal fan (quarter-disc mask), shown on wide screens. Give an <img> with
   * alt text when the picture carries meaning. Without it a decorative landscape is drawn.
   */
  media?: ReactNode;
};

// S1 hero, one DOM for both canvases. Small screens (Hjem): a navy band with light text, the
// search and the contact button, no picture. Wide screens (HjemDesktop2): white, text left and
// the signal fan with the landscape right. The breakpoint lives in frame.css.
export function Hero({
  heading = "Hva skal du gjøre?",
  eyebrow = "Bompenger i Norge",
  intro = "Svar på et par spørsmål, så sender vi deg til selskapet som faktisk kan hjelpe – første gang.",
  children,
  contact,
  media,
}: HeroProps) {
  const headingId = useId();

  return (
    <section className="pass-hero" aria-labelledby={headingId}>
      <CornerArcs className="pass-hero__arcs" dot />
      <div className="pass-hero__text">
        {eyebrow ? <p className="pass-hero__eyebrow">{eyebrow}</p> : null}
        <Heading level={1} id={headingId} className="pass-hero__heading">
          {heading}
        </Heading>
        {intro ? (
          <Paragraph data-size="lg" className="pass-hero__intro">
            {intro}
          </Paragraph>
        ) : null}
        {children ? <div className="pass-hero__slot">{children}</div> : null}
        {contact ? (
          <a className="pass-hero__contact" href={contact.href}>
            <span className="pass-hero__contact-text">
              <span className="pass-hero__contact-label">{contact.label}</span>
              {contact.description ? (
                <span className="pass-hero__contact-description">{contact.description}</span>
              ) : null}
            </span>
            <ArrowRightIcon aria-hidden className="pass-hero__contact-arrow" />
          </a>
        ) : null}
      </div>
      <div className="pass-hero__visual" aria-hidden={media ? undefined : true}>
        <div className="pass-hero__fan">{media ?? <HeroLandscape />}</div>
        <span className="pass-hero__dot" />
      </div>
    </section>
  );
}

// Offset-strek landscape: navy mountains, evening sun, and the dashed «Rett vei» road ending
// in the corner. Fills come from tokens via classes in frame.css.
function HeroLandscape() {
  const road = "M300 480 C300 420, 250 400, 270 340 C285 300, 330 290, 340 250";
  return (
    <svg
      className="pass-hero__art"
      viewBox="0 0 480 480"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="pass-hero__sky" width="480" height="480" />
      <circle className="pass-hero__sun" cx="380" cy="120" r="46" />
      <path
        className="pass-hero__far"
        d="M0 300 L90 190 L170 260 L260 140 L360 250 L480 160 L480 480 L0 480 Z"
      />
      <path
        className="pass-hero__near"
        d="M0 360 L120 280 L220 330 L330 250 L480 320 L480 480 L0 480 Z"
      />
      <path className="pass-hero__road" d={road} />
      <path className="pass-hero__road-line" d={road} />
    </svg>
  );
}
