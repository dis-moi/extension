import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { isHtmlElementInteractive } from 'app/content/externalClickHandler';

const dom = new JSDOM();
const document = dom.window.document;

describe('isHtmlElementInteractive', () => {
  it('can tell if actual Html elements are interactive', () => {
    expect(isHtmlElementInteractive(document.createElement('a'))).to.be.true;
    expect(isHtmlElementInteractive(document.createElement('button'))).to.be
      .true;

    const element = document.createElement('div');
    element.setAttribute('onClick', '() => {}');

    expect(isHtmlElementInteractive(element)).to.be.true;
  });
});
