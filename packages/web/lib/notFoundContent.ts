import type { ContentLocale } from './content';

export interface NotFoundLink {
  label: string;
  href: string;
}

export interface NotFoundContent {
  locale: ContentLocale;
  title: string;
  intro: string;
  links: NotFoundLink[];
}

export const localeFromPathname = (pathname: string): ContentLocale =>
  pathname.startsWith('/en/') || pathname === '/en' ? 'en' : 'fr';

const contents: Record<ContentLocale, Omit<NotFoundContent, 'locale'>> = {
  fr: {
    title: 'Page introuvable',
    intro: 'Cette adresse ne correspond à aucune page.',
    links: [
      { label: 'Les contributeurs', href: '/fr/profils' },
      { label: 'L’aide', href: '/fr/aide' },
    ],
  },
  en: {
    title: 'Page not found',
    intro: 'This address does not match any page.',
    links: [
      { label: 'The contributors', href: '/en/guides' },
      { label: 'Help', href: '/fr/aide' },
    ],
  },
};

export const notFoundContent = (locale: ContentLocale): NotFoundContent => ({
  locale,
  ...contents[locale],
});
