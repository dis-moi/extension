import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import {
  ContentLocale,
  listContentSlugs,
  readContentPage,
} from '../../../lib/content';
import ContentView from '../ContentView';

interface ContentRouteParams {
  locale: ContentLocale;
  slug: string;
}

export const generateStaticParams = ({
  params,
}: {
  params: { locale: ContentLocale };
}) => listContentSlugs(params.locale).map((slug) => ({ slug }));

/**
 * Each page finally carries its own title and its own description. The site
 * had a single one, hard-coded and in French, for its thirty-four routes.
 */
export const generateMetadata = async ({
  params,
}: {
  params: Promise<ContentRouteParams>;
}): Promise<Metadata> => {
  const { locale, slug } = await params;
  const page = readContentPage(locale, slug);

  if (!page) {
    return {};
  }

  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/${locale}/${slug}` },
    openGraph: {
      title: page.title,
      description: page.description,
      locale,
      type: 'article',
    },
  };
};

export default async function ContentRoute({
  params,
}: {
  params: Promise<ContentRouteParams>;
}) {
  const { locale, slug } = await params;
  const page = readContentPage(locale, slug);

  if (!page) {
    notFound();
  }

  return (
    <article>
      <ContentView
        title={page.title}
        content={
          <MDXRemote
            source={page.body}
            // The content comes from WordPress: it is Markdown, not MDX.
            // Without this mode, a `<title>` inside a sentence reads as a
            // JSX tag that is never closed and the compilation fails.
            options={{ mdxOptions: { format: 'md' } }}
          />
        }
      />
    </article>
  );
}
