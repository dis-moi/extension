import { cache } from 'react';
import type { ContentLocale } from './content';

// `not-found` serves both languages but does not receive the route
// parameters. The layout of the locale, which does, leaves the locale here
// for the length of one server render — `cache` is scoped to it.
//
// Reading the locale from a request header instead would opt every page of
// the locale out of static rendering.
const rendering = cache((): { locale: ContentLocale } => ({ locale: 'fr' }));

export const rememberLocale = (locale: ContentLocale): void => {
  rendering().locale = locale;
};

export const renderedLocale = (): ContentLocale => rendering().locale;
