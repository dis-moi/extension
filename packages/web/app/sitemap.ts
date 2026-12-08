import type { MetadataRoute } from 'next';
import { listContentSlugs } from '../lib/content';
import { fetchProfilesData } from '../lib/profilesData';
import { sitemapPaths } from '../lib/sitemap';
import { siteAddress } from '../lib/siteOrigin';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { contributors } = await fetchProfilesData();

  return sitemapPaths({
    slugs: { fr: listContentSlugs('fr'), en: listContentSlugs('en') },
    contributors,
  }).map((path) => ({ url: siteAddress(path) }));
}
