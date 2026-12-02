import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  fetchProfilesData,
  findContributorInPath,
} from '../../../../lib/profilesData';
import ProfilesView from '../../ProfilesView';

const LIST: Metadata = {
  title: 'Guides',
  description:
    'Meet the DisMoi contributors and the information they publish across the web.',
  alternates: { canonical: '/en/guides' },
};

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}): Promise<Metadata> => {
  const { path } = await params;
  const contributor = await findContributorInPath(path);

  if (!contributor) {
    return LIST;
  }

  return {
    title: contributor.name,
    description: `The information published by ${contributor.name} on DisMoi.`,
    alternates: { canonical: `/en/guides/${(path ?? []).join('/')}` },
  };
};

export default async function GuidesRoute({
  params,
}: {
  params: Promise<{ locale: string; path?: string[] }>;
}) {
  const { locale, path } = await params;

  if (locale !== 'en') {
    notFound();
  }

  const { contributors, categories } = await fetchProfilesData();

  return (
    <ProfilesView
      locale="en"
      initialPath={['/en/guides', ...(path ?? [])].join('/')}
      contributors={contributors}
      categories={categories}
    />
  );
}
