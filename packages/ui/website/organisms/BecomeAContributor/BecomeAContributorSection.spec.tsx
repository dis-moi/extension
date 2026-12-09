import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider } from 'styled-components';
import { describe, expect, it } from 'vitest';
import { dismoiTheme } from 'libs/facets/theme';
import BecomeAContributorSection from './BecomeAContributorSection';

describe('ui > website > BecomeAContributorSection', function () {
  const poster = (): HTMLImageElement | null => {
    const page = document.createElement('div');
    page.innerHTML = renderToStaticMarkup(
      <ThemeProvider theme={dismoiTheme}>
        <BecomeAContributorSection />
      </ThemeProvider>,
    );
    return page.querySelector('img');
  };

  it('asks the optimizer of Next for the poster rather than the original file', () => {
    expect(poster()?.getAttribute('src')).to.match(/^\/_next\/image\?url=/);
  });

  it('reserves the square the poster fills before it is loaded', () => {
    expect(poster()?.getAttribute('width')).to.equal('1148');
    expect(poster()?.getAttribute('height')).to.equal('1148');
  });

  it('waits for the poster to come near the screen before loading it', () => {
    expect(poster()?.getAttribute('loading')).to.equal('lazy');
  });
});
