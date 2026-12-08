import { Contributor } from '@dismoi/domain/contributor';
import pathToContributor from 'app/profiles/App/pathToContributor';
import type { ContentLocale } from './content';

interface Site {
  slugs: Record<ContentLocale, string[]>;
  contributors: Contributor[];
}

const CONTRIBUTORS_PATH: Record<ContentLocale, string> = {
  fr: '/fr/profils',
  en: '/en/guides',
};

const LOCALES = Object.keys(CONTRIBUTORS_PATH) as ContentLocale[];

const pathsOf = (
  locale: ContentLocale,
  { slugs, contributors }: Site,
): string[] => [
  `/${locale}`,
  ...slugs[locale].map((slug) => `/${locale}/${slug}`),
  CONTRIBUTORS_PATH[locale],
  ...contributors.map((contributor) =>
    pathToContributor(contributor, CONTRIBUTORS_PATH[locale]),
  ),
];

export const sitemapPaths = (site: Site): string[] =>
  LOCALES.flatMap((locale) => pathsOf(locale, site));
