import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider } from 'styled-components';
import { describe, expect, it } from 'vitest';
import { dismoiTheme } from 'libs/facets/theme';
import VideoImage from './VideoImage';

describe('ui > website > VideoImage', function () {
  const thumbnail = (): HTMLImageElement | null => {
    const page = document.createElement('div');
    page.innerHTML = renderToStaticMarkup(
      <ThemeProvider theme={dismoiTheme}>
        <VideoImage image="/media/screenshot.jpg" text="Discover in 1 min" />
      </ThemeProvider>,
    );
    return page.querySelector('img');
  };

  it('asks the optimizer of Next for the thumbnail rather than the original file', () => {
    expect(decodeURIComponent(thumbnail()?.getAttribute('src') ?? '')).to.match(
      /^\/_next\/image\?url=\/media\/screenshot\.jpg/,
    );
  });

  it('tells the browser the thumbnail never exceeds the width of its frame', () => {
    expect(thumbnail()?.getAttribute('sizes')).to.equal(
      '(max-width: 600px) 100vw, 600px',
    );
  });

  it('waits for the thumbnail to come near the screen before loading it', () => {
    expect(thumbnail()?.getAttribute('loading')).to.equal('lazy');
  });

  it('hides from screen readers a thumbnail the text beside it already describes', () => {
    expect(thumbnail()?.getAttribute('alt')).to.equal('');
  });
});
