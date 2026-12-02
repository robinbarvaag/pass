"use client";

import { Illustration, Link, PageHeader, PageLayout, Paragraph } from "@autopass/ui";
import NextLink from "next/link";
import { useParams } from "next/navigation";
import { localePath, notFoundText } from "@/lib/i18n";

/**
 * The 404 page body. Also the server HTML of 404/page.tsx (where proxy.ts sends unknown pages,
 * status 404) and of the fallback in [slug]/page.tsx (draft mode, status 200 + noindex).
 */
export function NotFoundView({ locale }: { locale: string }) {
  const text = notFoundText(locale);
  return (
    <PageLayout
      header={
        <PageHeader
          eyebrow="404"
          title={text.title}
          lead={text.body}
          illustration={<Illustration name="postnummer" surface="ice" />}
        >
          <Paragraph data-size="lg">
            <Link asChild>
              <NextLink href={localePath(locale)}>{text.home}</NextLink>
            </Link>
            {text.homeRest}
          </Paragraph>
        </PageHeader>
      }
    />
  );
}

// not-found gets no props, but it renders inside [locale]/layout (html lang is the locale), and
// useParams() still sees the URL's locale, also in the server render. Unknown → nb.
export default function NotFound() {
  const params = useParams<{ locale?: string }>();
  const locale = typeof params?.locale === "string" ? params.locale : "nb";
  return <NotFoundView locale={locale} />;
}
