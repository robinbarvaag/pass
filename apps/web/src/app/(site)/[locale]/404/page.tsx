import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { notFoundText } from "@/lib/i18n";
import { NotFoundView } from "../not-found";

// Target of proxy.ts for an unknown page: /en/finnes-ikke is rewritten to /en/404 (the address
// bar keeps the URL). notFound() runs while this route is prerendered for each locale, before any
// response has started, so the result is stored and served with status 404 (Next 16 docs:
// loading.js, «Status codes»). In [slug] it would come too late: the shell is already out with 200.
//
// A bare notFound() leaves an empty error document as server HTML and lets JavaScript render the
// not-found page. Inside a boundary the localised not-found page is the server HTML, so it also
// works without JavaScript (P5); with JavaScript the not-found boundary takes over.

export async function generateMetadata({ params }: PageProps<"/[locale]/404">): Promise<Metadata> {
  const { locale } = await params;
  return { title: notFoundText(locale).title };
}

export default async function NotFoundPage({ params }: PageProps<"/[locale]/404">) {
  const { locale } = await params;
  return (
    <Suspense fallback={<NotFoundView locale={locale} />}>
      <NotFound />
    </Suspense>
  );
}

function NotFound(): never {
  notFound();
}
