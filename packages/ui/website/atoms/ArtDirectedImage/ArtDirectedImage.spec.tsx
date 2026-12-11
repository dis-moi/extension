import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import ArtDirectedImage from './ArtDirectedImage';

describe('ui > website > ArtDirectedImage', function () {
  const render = (eager = false): HTMLElement => {
    const page = document.createElement('div');
    page.innerHTML = renderToStaticMarkup(
      <ArtDirectedImage
        alt="A notice shown over a shop"
        narrow={{ src: '/media/portrait.jpg', width: 1000, height: 1454 }}
        wide={{ src: '/media/landscape.jpg', width: 2800, height: 1760 }}
        wideFrom="768px"
        narrowSizes="calc(100vw - 32px)"
        wideSizes="800px"
        eager={eager}
      />,
    );
    return page;
  };

  const candidates = (element: Element | null): string =>
    decodeURIComponent(element?.getAttribute('srcset') ?? '');

  it('gives the wide picture to the screens at least as wide as the breakpoint', () => {
    const source = render().querySelector('source');

    expect(source?.getAttribute('media')).to.equal('(min-width: 768px)');
    expect(candidates(source)).to.include('/media/landscape.jpg');
    expect(candidates(source)).not.to.include('/media/portrait.jpg');
  });

  it('gives the narrow picture to every other screen', () => {
    const image = render().querySelector('img');

    expect(candidates(image)).to.include('/media/portrait.jpg');
    expect(candidates(image)).not.to.include('/media/landscape.jpg');
  });

  it('asks the optimizer of Next for each picture rather than the original file', () => {
    const page = render();

    expect(page.querySelector('source')?.getAttribute('srcset')).to.match(
      /^\/_next\/image\?url=/,
    );
    expect(page.querySelector('img')?.getAttribute('srcset')).to.match(
      /^\/_next\/image\?url=/,
    );
  });

  it('tells the browser the width each picture is displayed at', () => {
    const page = render();

    expect(page.querySelector('source')?.getAttribute('sizes')).to.equal(
      '800px',
    );
    expect(page.querySelector('img')?.getAttribute('sizes')).to.equal(
      'calc(100vw - 32px)',
    );
  });

  it('reserves for each picture a place of its own proportions', () => {
    const page = render();

    expect(page.querySelector('source')?.getAttribute('width')).to.equal(
      '2800',
    );
    expect(page.querySelector('source')?.getAttribute('height')).to.equal(
      '1760',
    );
    expect(page.querySelector('img')?.getAttribute('width')).to.equal('1000');
    expect(page.querySelector('img')?.getAttribute('height')).to.equal('1454');
  });

  it('describes the picture to those who cannot see it', () => {
    expect(render().querySelector('img')?.getAttribute('alt')).to.equal(
      'A notice shown over a shop',
    );
  });

  it('waits for the picture to come near the screen before loading it', () => {
    expect(render().querySelector('img')?.getAttribute('loading')).to.equal(
      'lazy',
    );
  });

  it('loads at once a picture declared visible from the start', () => {
    expect(render(true).querySelector('img')?.getAttribute('loading')).to.equal(
      'eager',
    );
  });

  it('asks the browser to fetch before the others a picture declared visible from the start', () => {
    expect(
      render(true).querySelector('img')?.getAttribute('fetchpriority'),
    ).to.equal('high');
  });

  it('leaves at its ordinary priority a picture that waits to come near the screen', () => {
    expect(render().querySelector('img')?.hasAttribute('fetchpriority')).to.be
      .false;
  });
});
