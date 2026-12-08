import { afterEach, describe, expect, it } from 'vitest';
import { siteAddress } from './siteOrigin';

describe('web > lib > siteOrigin', function () {
  const declared = process.env.PROFILES_ORIGIN;

  afterEach(() => {
    process.env.PROFILES_ORIGIN = declared;
  });

  it('gives the public address of a path of the site', () => {
    process.env.PROFILES_ORIGIN = 'https://www.dismoi.io';

    expect(siteAddress('/sitemap.xml')).to.equal(
      'https://www.dismoi.io/sitemap.xml',
    );
  });

  it('accepts an origin written with a trailing slash', () => {
    process.env.PROFILES_ORIGIN = 'https://www.dismoi.io/';

    expect(siteAddress('/fr')).to.equal('https://www.dismoi.io/fr');
  });

  it('refuses to guess the address of a site whose origin is not declared', () => {
    delete process.env.PROFILES_ORIGIN;

    expect(() => siteAddress('/fr')).to.throw('PROFILES_ORIGIN');
  });
});
