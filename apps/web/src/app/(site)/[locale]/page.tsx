import {
  cachedSanity,
  type DynamicFetchOptions,
  getDynamicFetchOptions,
  PUBLISHED,
} from "@autopass/cms/live";
import { HOME_QUERY } from "@autopass/cms/queries";
import { Heading, isPrikkenIconName, Paragraph, PrikkenIcon, TaskGrid } from "@autopass/ui";
import { draftMode } from "next/headers";
import { stegaClean } from "next-sanity";
import { Suspense } from "react";
import { Notices } from "@/components/notices";
import { t } from "@/lib/i18n";
import { hrefFor } from "@/lib/links";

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

async function Home({ locale, ...opts }: { locale: string } & DynamicFetchOptions) {
  const s = t(locale);
  const { data } = await cachedSanity({ query: HOME_QUERY, params: { lang: locale }, ...opts });

  const tasks = (data?.tasks ?? []).flatMap((task) => {
    if (!task.slug || !task.title) return [];
    const icon = stegaClean(task.icon);
    return [
      {
        id: task._id,
        href: hrefFor({ slug: task.slug, language: task.language }) ?? "/",
        title: task.title,
        ...(task.description ? { description: task.description } : {}),
        ...(isPrikkenIconName(icon) ? { icon: <PrikkenIcon name={icon} /> } : {}),
      },
    ];
  });

  return (
    <>
      <section className="site-hero" aria-labelledby="home-heading">
        <div className="site-container">
          <Heading level={1} data-size="xl" id="home-heading">
            {data?.heading ?? "Hva skal du gjøre?"}
          </Heading>
          {data?.intro ? <Paragraph data-size="lg">{data.intro}</Paragraph> : null}
        </div>
      </section>
      <Notices locale={locale} where={{ placement: "home" }} {...opts} />
      <section className="site-section" aria-label={s.tasksHeading}>
        <div className="site-container">
          <TaskGrid tasks={tasks} headingLevel={2} />
        </div>
      </section>
    </>
  );
}
