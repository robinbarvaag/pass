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
  PrikkenIcon,
  SearchAskField,
  TASK_ILLUSTRATIONS,
  TaskGrid,
  TollCalculatorTeaser,
  WhoDoesWhat,
} from "@autopass/ui";
import { draftMode } from "next/headers";
import { stegaClean } from "next-sanity";
import { Suspense } from "react";
import { calcHref } from "@/calculator/params";
import { placeName } from "@/calculator/places";
import { calculatorStrings } from "@/calculator/strings";
import { Notices } from "@/components/notices";
import { fallbackLang, localePath, t } from "@/lib/i18n";
import { chromeLang, langMark } from "@/lib/lang";
import { hrefFor } from "@/lib/links";

// Home notices (e.g. the fraud warning) must arrive as plain HTML, not streamed into a hidden
// <Suspense> boundary that needs a script to show (P5). So the route blocks, like [slug].
export const instant = false;

// S1 Hjem (KONSEPT §6, canvas HjemDesktop2 + Hjem): the question first with «Søk eller spør»
// (the postcode route is the «Finn ditt bompengeselskap» tile), the tasks in the user's words,
// then «Hvem gjør hva», two facts and the audience doors.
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

/** Trips in the calculator teaser; each opens the calculator with the answer (PLAN §6.2, item 5). */
const TEASER_TRIPS: [string, string][] = [
  ["bergen-lufthavn", "bergen-sentrum"],
  ["oslo-sentrum", "oslo-lufthavn"],
];

/** Fallback when a linked page or task is missing from Sanity; the nb URL works from every locale. */
const nbHref = (slug: string) => hrefFor({ slug, language: "nb" }) ?? "/";

async function Home({ locale, ...opts }: { locale: string } & DynamicFetchOptions) {
  const s = t(locale);
  const h = s.homePage;
  // The calculator's own strings, in the visitor's language like the rest of the home chrome.
  const calc = calculatorStrings(locale).s;
  const calcBase = localePath(locale, "/bompengekalkulator");
  const { data } = await cachedSanity({ query: HOME_QUERY, params: { lang: locale }, ...opts });
  // Interface strings exist in every locale; Sanity text falls back to nb when untranslated.
  // Mark each part whose language differs from what surrounds it (WCAG 3.1.2).
  const uiLang = fallbackLang(locale);
  const around = chromeLang(locale);
  /** The language a Sanity text is in, when it differs from the text around it. */
  const differs = (value: unknown) => langMark(value, around);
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
    // Spot illustration for the top tasks; TaskGrid only shows it on featured tiles.
    const spot = isPrikkenIconName(icon) ? TASK_ILLUSTRATIONS[icon] : undefined;
    return [
      {
        id: task._id,
        href,
        title: task.title,
        ...(lang ? { lang } : {}),
        ...(task.description ? { description: task.description } : {}),
        ...(isPrikkenIconName(icon) ? { icon: <PrikkenIcon name={icon} /> } : {}),
        ...(spot ? { illustration: <Illustration name={spot} /> } : {}),
      },
    ];
  });

  const contactTask = data?.tasks?.find((task) => stegaClean(task.engineTask) === "kontakt");
  const contactHref = taskHref.get("kontakt") ?? nbHref("kontakt");
  const contactLang = differs(contactTask?.language);
  const brikkeHref = taskHref.get("brikke") ?? nbHref("brikke-og-avtale");

  // TODO(K12): audience pages do not exist yet, so each door opens the task that serves it best.
  const doorTargets = {
    privatperson: { href: contactHref, icon: "car" },
    bedrift: { href: hrefFor(data?.fixedLinks?.tunge) ?? nbHref("tunge-kjoretoy"), icon: "truck" },
    utenlandsk: {
      href: hrefFor(data?.fixedLinks?.utenlandsk) ?? nbHref("utenlandsk-bilist"),
      icon: "globe",
    },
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
      <div className="pass-container">
        <Hero
          eyebrow={h.eyebrow}
          heading={inLang(data?.heading ?? "Hva skal du gjøre?", headingLang)}
          {...(data?.intro ? { intro: inLang(data.intro, headingLang) } : {})}
          // The kontakt task's own title and description from Sanity, when it is on the home page.
          contact={
            contactTask?.title
              ? {
                  href: contactHref,
                  label: inLang(contactTask.title, contactLang),
                  description: contactTask.description
                    ? inLang(contactTask.description, contactLang)
                    : h.contactDescription,
                }
              : { href: contactHref, label: h.contactLabel, description: h.contactDescription }
          }
        >
          <SearchAskField
            variant="pill"
            action={localePath(locale, "/sok")}
            name="q"
            labels={h.search}
          />
        </Hero>
      </div>

      <Notices locale={locale} where={{ placement: "home" }} {...opts} />

      <div className="pass-container site-home__sections">
        <section aria-labelledby="home-tasks">
          <h2 id="home-tasks" className="ds-sr-only">
            {s.tasksHeading}
          </h2>
          <TaskGrid tasks={tasks} headingLevel={3} featured={2} />
        </section>

        <WhoDoesWhat
          heading={h.whoHeading}
          intro={h.whoIntro}
          action={{ href: contactHref, label: h.whoAction }}
          labels={{ eyebrow: h.whoEyebrow, start: h.whoStart, when: h.whoWhen }}
          layout="diagonal"
          roles={[
            {
              id: "utsteder",
              condition: h.withAgreement,
              title: h.issuerTitle,
              who: h.issuerExample,
            },
            {
              id: "bompengeselskap",
              condition: h.withoutAgreement,
              title: h.bpsOwner,
              emphasis: true,
            },
          ]}
        />

        <div className="site-home__facts">
          <FactCard
            tone="ice"
            eyebrow={h.passingEyebrow}
            fact={h.passingFact}
            illustration={<Illustration name="bomstasjon" />}
            action={{
              href: hrefFor(data?.fixedLinks?.about) ?? nbHref("om-bompengeordningen"),
              label: h.passingAction,
            }}
          >
            {h.passingText}
          </FactCard>
          <FactCard
            tone="navy"
            eyebrow={h.discountEyebrow}
            // The headline is the seeded rule (rule-brikkerabatt-20) when it is translated.
            fact={(locale === "nb" ? data?.discount?.title : null) ?? h.discountFact}
            // The windscreen tag in white line on navy, so the pair shares one height.
            illustration={<Illustration name="brikke" surface="navy" />}
            action={{ href: brikkeHref, label: h.discountAction }}
          >
            {h.discountText}
          </FactCard>
        </div>

        <AudienceDoors heading={h.doorsHeading} doors={doors} />

        <TollCalculatorTeaser
          eyebrow={calc.teaser.eyebrow}
          heading={calc.teaser.heading}
          action={{ href: calcBase, label: calc.teaser.action }}
          examplesLabel={calc.teaser.examples}
          examples={TEASER_TRIPS.map(([from, to]) => ({
            href: calcHref(calcBase, { from, to }),
            label: calc.routeName(placeName(from), placeName(to)),
          }))}
          illustration={<Illustration name="bomstasjon" surface="sand" />}
        >
          {calc.teaser.text}
        </TollCalculatorTeaser>
      </div>
    </div>
  );
}
