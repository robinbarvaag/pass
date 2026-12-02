"use client";

import { Heading, Link, Paragraph } from "@autopass/ui";
import NextLink from "next/link";
import { useParams } from "next/navigation";
import { localePath, notFoundText } from "@/lib/i18n";

// not-found gets no props, but it renders inside [locale]/layout (html lang is the locale), and
// useParams() still sees the URL's locale, also in the server render. Unknown → nb.
export default function NotFound() {
  const params = useParams<{ locale?: string }>();
  const locale = typeof params?.locale === "string" ? params.locale : "nb";
  const text = notFoundText(locale);

  return (
    <div className="site-container">
      <div className="site-article">
        <Heading level={1} data-size="lg">
          {text.title}
        </Heading>
        <Paragraph>{text.body}</Paragraph>
        <Paragraph>
          <Link asChild>
            <NextLink href={localePath(locale)}>{text.home}</NextLink>
          </Link>
          {text.homeRest}
        </Paragraph>
      </div>
    </div>
  );
}
