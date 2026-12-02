import React from 'react';
import type { Metadata } from 'next';
import { notFoundContent } from '../../lib/notFoundContent';
import { renderedLocale } from '../../lib/renderedLocale';
import ContentView from './ContentView';

export const metadata: Metadata = {
  // The metadata of a page is static and `not-found` does not receive the
  // route: the title of the document is the only element that cannot follow
  // the locale. It therefore says it in both.
  title: 'Page introuvable · Page not found',
  robots: { index: false, follow: false },
};

/**
 * Rendered inside the layout of the locale: the page keeps its header, its
 * footer and the `lang` attribute of the document.
 */
export default function NotFound() {
  const { intro, links, title } = notFoundContent(renderedLocale());

  return (
    <article>
      <ContentView
        title={title}
        content={
          <p>
            {intro}{' '}
            {links.map((link, index) => (
              <React.Fragment key={link.href}>
                {index > 0 && ', '}
                <a href={link.href}>{link.label}</a>
              </React.Fragment>
            ))}
            .
          </p>
        }
      />
    </article>
  );
}
