import {
  cachedSanity,
  type DynamicFetchOptions,
  getDynamicFetchOptions,
  PUBLISHED,
} from "@autopass/cms/live";
import { HOME_QUERY } from "@autopass/cms/queries";
import {
  type AudienceDoor,
  AudienceDoors,
  FactCard,
  Hero,
  Illustration,
  isPrikkenIconName,
  PostcodeField,
  PrikkenIcon,
  TaskGrid,
  WhoDoesWhat,
} from "@autopass/ui";
import { draftMode } from "next/headers";
import { stegaClean } from "next-sanity";
import { Suspense } from "react";
import { Notices } from "@/components/notices";
import { PARAM, SUBMITTED_PARAM } from "@/flows/state";
import { fallbackLang, t } from "@/lib/i18n";
import { hrefFor } from "@/lib/links";

// Home notices (e.g. the fraud warning) must arrive as plain HTML, not streamed into a hidden
// <Suspense> boundary that needs a script to show (P5). So the route blocks, like [slug].
export const instant = false;

// S1 Hjem (KONSEPT §6, canvas HjemDesktop2 + Hjem): the question first, a postcode shortcut,
// the tasks in the user's words, then «Hvem gjør hva», two facts and the audience doors.
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const [{ locale }, { isEnabled }] = await Promise.all([params, draftMode()]);
  if (isEnabled) {
    return (
      <Suspense fallback={null}>
        <DynamicHome locale={locale} />
      </Suspense>
    );
  }
  return <Home locale={locale} {...PUBLISHED} />;
}

async function DynamicHome({ locale }: { locale: string }) {
  return <Home locale={locale} {...(await getDynamicFetchOptions())} />;
}

function ForeignGreeting() {
  return (
    <>
      <span lang="en">Driving in Norway</span> · <span lang="pl">Jazda po Norwegii</span>
    </>
  );
}

/** Pages and tasks that only exist in nb so far; the link keeps working from every locale. */
const nbHref = (slug: string) => hrefFor({ slug, language: "nb" }) ?? "/";

async function Home({ locale, ...opts }: { locale: string } & DynamicFetchOptions) {
  const s = t(locale);
  const h = s.homePage;
  const { data } = await cachedSanity({ query: HOME_QUERY, params: { lang: locale }, ...opts });
  // Interface strings fall back to nb for es/de/pl, and Sanity text to nb when untranslated.
  // Mark each part whose language differs from what surrounds it (WCAG 3.1.2).
  const uiLang = fallbackLang(locale);
  const around = uiLang ?? locale;
  /** The language a Sanity text is in, when it differs from the text around it. */
  const differs = (value: unknown): string | undefined => {
    const lang = stegaClean(value);
    return typeof lang === "string" && lang !== around ? lang : undefined;
  };
  const inLang = (text: string, lang: string | undefined) =>
    lang ? <span lang={lang}>{text}</span> : text;

  const taskHref = new Map<string, string>();
  const tasks = (data?.tasks ?? []).flatMap((task) => {
    if (!task.slug || !task.title) return [];
    const icon = stegaClean(task.icon);
    const href = hrefFor({ slug: task.slug, language: task.language }) ?? "/";
    const engineTask = stegaClean(task.engineTask);
    if (engineTask) taskHref.set(engineTask, href);
    const lang = differs(task.language);
    return [
      {
        id: task._id,
        href,
        title: task.title,
        ...(lang ? { lang } : {}),
        ...(task.description ? { description: task.description } : {}),
        ...(isPrikkenIconName(icon) ? { icon: <PrikkenIcon name={icon} /> } : {}),
      },
    ];
  });

  const finnBps = taskHref.get("finn-bps");
  const contactHref = taskHref.get("kontakt") ?? nbHref("kontakt");
  const brikkeHref = taskHref.get("brikke") ?? nbHref("brikke-og-avtale");

  // TODO(K12): audience pages do not exist yet, so each door opens the task that serves it best.
  const doorTargets = {
    privatperson: { href: contactHref, icon: "car" },
    bedrift: { href: nbHref("tunge-kjoretoy"), icon: "truck" },
    utenlandsk: { href: nbHref("utenlandsk-bilist"), icon: "globe" },
    fritak: { href: taskHref.get("fritak") ?? nbHref("fritak"), icon: "wheelchair" },
  } as const;
  const doors: AudienceDoor[] = Object.entries(doorTargets).map(([id, target]) => {
    const [label, description] = h.doors[id as keyof typeof doorTargets];
    return {
      id,
      href: target.href,
      label,
      // The foreign-driver door greets in English and Polish; each part names its language.
      description: id === "utenlandsk" ? <ForeignGreeting /> : description,
      icon: <PrikkenIcon name={target.icon} />,
    };
  });

  // Heading and intro are edited together; the fallback heading below is bokmål.
  const headingLang = differs(data?.heading ? data.headingLang : "nb");

  return (
    <div className="site-home" lang={uiLang}>
      <div className="site-container">
        <Hero
          eyebrow={h.eyebrow}
          heading={inLang(data?.heading ?? "Hva skal du gjøre?", headingLang)}
          {...(data?.intro ? { intro: inLang(data.intro, headingLang) } : {})}
        >
          {finnBps ? (
            <PostcodeField
              action={finnBps}
              name={PARAM.postcode}
              // An empty submit opens the step with «four digits» as the error, not a blank form.
              carry={{ [SUBMITTED_PARAM]: PARAM.postcode }}
              label={h.postcodeLabel}
              description={h.postcodeDescription}
              submitLabel={h.postcodeSubmit}
            />
          ) : null}
        </Hero>
      </div>

      <Notices locale={locale} where={{ placement: "home" }} {...opts} />

      <div className="site-container site-home__sections">
        <section aria-labelledby="home-tasks">
          <h2 id="home-tasks" className="ds-sr-only">
            {s.tasksHeading}
          </h2>
          <TaskGrid tasks={tasks} headingLevel={3} />
        </section>

        <WhoDoesWhat
          heading={h.whoHeading}
          intro={h.whoIntro}
          action={{ href: contactHref, label: h.whoAction }}
          labels={{ eyebrow: h.whoEyebrow, start: h.whoStart, when: h.whoWhen }}
          roles={[
            {
              id: "utsteder",
              title: h.issuerTitle,
              who: h.issuerWho,
              summary: h.issuerSummary,
              when: h.issuerWhen,
              mark: <PrikkenIcon name="tag" />,
            },
            {
              id: "bompengeselskap",
              title: h.bpsTitle,
              who: h.bpsWho,
              summary: h.bpsSummary,
              when: h.bpsWhen,
              mark: <PrikkenIcon name="toll" />,
              emphasis: true,
            },
            {
              id: "autopass",
              title: h.schemeTitle,
              who: h.schemeWho,
              summary: h.schemeSummary,
              mark: <PrikkenIcon name="chat" />,
            },
          ]}
        />

        <div className="site-home__facts">
          <FactCard
            tone="ice"
            eyebrow={h.passingEyebrow}
            fact={h.passingFact}
            illustration={<Illustration name="bomstasjon" />}
            action={{ href: nbHref("om-bompengeordningen"), label: h.passingAction }}
          >
            {h.passingText}
          </FactCard>
          <FactCard
            tone="navy"
            eyebrow={h.discountEyebrow}
            // The headline is the seeded rule (rule-brikkerabatt-20) when it is translated.
            fact={(locale === "nb" ? data?.discount?.title : null) ?? h.discountFact}
            action={{ href: brikkeHref, label: h.discountAction }}
          >
            {h.discountText}
          </FactCard>
        </div>

        <AudienceDoors heading={h.doorsHeading} doors={doors} />
      </div>
    </div>
  );
}
