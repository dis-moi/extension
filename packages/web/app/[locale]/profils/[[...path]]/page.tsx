import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  fetchProfilesData,
  findContributorInPath,
} from '../../../../lib/profilesData';
import ProfilesView from '../../ProfilesView';

const LIST: Metadata = {
  title: 'Les contributeurs',
  description:
    'Découvrez les contributeurs DisMoi et les informations qu’ils publient sur le web.',
  alternates: { canonical: '/fr/profils' },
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
    description: `Les informations publiées par ${contributor.name} sur DisMoi.`,
    alternates: {
      canonical: `/fr/profils/${(path ?? []).join('/')}`,
    },
  };
};

export default async function ProfilesRoute({
  params,
}: {
  params: Promise<{ locale: string; path?: string[] }>;
}) {
  const { locale, path } = await params;

  // The profiles path exists in French only; its English counterpart is
  // `/en/guides`.
  if (locale !== 'fr') {
    notFound();
  }

  const { contributors, categories } = await fetchProfilesData();

  return (
    <ProfilesView
      locale="fr"
      initialPath={['/fr/profils', ...(path ?? [])].join('/')}
      contributors={contributors}
      categories={categories}
    />
  );
}
