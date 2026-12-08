import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import robots from './robots';

describe('web > app > robots', function () {
  const declared = process.env.PROFILES_ORIGIN;

  beforeEach(() => {
    process.env.PROFILES_ORIGIN = 'https://www.dismoi.io';
  });

  afterEach(() => {
    process.env.PROFILES_ORIGIN = declared;
  });

  it('points the crawlers at the sitemap of the site', () => {
    expect(robots().sitemap).to.equal('https://www.dismoi.io/sitemap.xml');
  });

  it('opens the site to every crawler, the administration aside', () => {
    expect(robots().rules).to.deep.equal({
      userAgent: '*',
      allow: '/',
      disallow: '/admin',
    });
  });
});
