import { describe, expect, it } from 'vitest';
import { Contributor } from '@dismoi/domain/contributor';
import { sitemapPaths } from './sitemap';

describe('web > lib > sitemap', function () {
  const contributor = (id: number, name: string): Contributor =>
    ({ id, name }) as Contributor;

  const paths = (site: Partial<Parameters<typeof sitemapPaths>[0]> = {}) =>
    sitemapPaths({ slugs: { fr: [], en: [] }, contributors: [], ...site });

  it('lists the home page of each language', () => {
    expect(paths()).to.include.members(['/fr', '/en']);
  });

  it('lists each content page under its own language', () => {
    expect(
      paths({ slugs: { fr: ['aide', 'contact'], en: ['about'] } }),
    ).to.include.members(['/fr/aide', '/fr/contact', '/en/about']);
  });

  it('lists the contributors under the name the page carries in each language', () => {
    expect(paths()).to.include.members(['/fr/profils', '/en/guides']);
  });

  it('lists the page of each contributor at the address the site links to', () => {
    expect(
      paths({ contributors: [contributor(226, 'Map')] }),
    ).to.include.members(['/fr/profils/226/Map', '/en/guides/226/Map']);
  });

  it('writes a contributor name with spaces as the site does', () => {
    expect(
      paths({ contributors: [contributor(13, 'Que Choisir en ligne')] }),
    ).to.include('/fr/profils/13/Que-Choisir-en-ligne');
  });

  it('leaves out the pages that belong to one reader', () => {
    const listed = paths({ slugs: { fr: ['aide'], en: ['about'] } });

    expect(
      listed.filter((path) => /abonnements|subscriptions|admin/.test(path)),
    ).to.deep.equal([]);
  });

  it('lists no address twice', () => {
    const listed = paths({
      slugs: { fr: ['aide'], en: ['about'] },
      contributors: [contributor(1, 'A'), contributor(2, 'B')],
    });

    expect(new Set(listed).size).to.equal(listed.length);
  });
});
