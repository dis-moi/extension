import React, { ReactNode } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AudienceMeasurement from '../../components/AudienceMeasurement';
import { ContentLocale } from '../../lib/content';
import { rememberLocale } from '../../lib/renderedLocale';
import Providers from './Providers';
import SiteChrome from './SiteChrome';

const LOCALES: ContentLocale[] = ['fr', 'en'];

const isSupported = (locale: string): locale is ContentLocale =>
  (LOCALES as string[]).includes(locale);

const descriptions: Record<ContentLocale, string> = {
  fr: 'Ce que les sites web ne vous disent pas, vous le saurez.',
  en: 'What websites do not tell you, you will know.',
};

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> => {
  const asked = (await params).locale;
  const locale = isSupported(asked) ? asked : 'fr';

  return {
    // The template holds for every route of the locale: each page only has
    // to give its own title.
    title: { default: 'DisMoi', template: '%s | DisMoi' },
    description: descriptions[locale],
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(
        LOCALES.map((other) => [other, `/${other}`]),
      ),
    },
  };
};

/**
 * Root of the document. It sits under `[locale]` so that the `lang`
 * attribute of the `<html>` is right from the server render on.
 *
 * @see https://nextjs.org/docs/app/guides/internationalization
 */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isSupported(locale)) {
    notFound();
  }

  rememberLocale(locale);

  return (
    <html lang={locale}>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700;900&display=swap"
          rel="stylesheet"
        />
        <meta name="theme-color" content="#2b7cb8" />
      </head>
      <body style={{ margin: 0 }}>
        <AudienceMeasurement />
        <Providers locale={locale}>
          <SiteChrome locale={locale}>{children}</SiteChrome>
        </Providers>
      </body>
    </html>
  );
}
