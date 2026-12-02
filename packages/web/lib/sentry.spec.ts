import { describe, expect, it } from 'vitest';
import { requestPath, traceSampleRate } from './sentry';

describe('web > lib > sentry', function () {
  describe('the path of an incoming request', function () {
    it('reads an absolute address', function () {
      expect(
        requestPath('https://api.dismoi.io/api/v3/notices?limit=1'),
      ).to.equal('/api/v3/notices');
    });

    it('reads a path on its own, which is what the server receives', function () {
      expect(requestPath('/api/v3/notices?limit=1')).to.equal(
        '/api/v3/notices',
      );
    });

    it('answers null rather than guessing', function () {
      expect(requestPath(undefined)).to.equal(null);
      expect(requestPath('')).to.equal(null);
    });
  });

  describe('the share of the traffic that is traced', function () {
    it('traces the hot read paths thinly', function () {
      expect(traceSampleRate('/api/v3/matching-contexts')).to.equal(0.01);
      expect(traceSampleRate('/api/v3/matchingcontexts')).to.equal(0.01);
      expect(traceSampleRate('/api/v3/subscriptions/a21216c1c20')).to.equal(
        0.02,
      );
      expect(traceSampleRate('/api/v3/notices/2551/ratings')).to.equal(0.02);
    });

    it('traces every contribution, which is rare and matters', function () {
      expect(traceSampleRate('/api/v3/contributions')).to.equal(1);
    });

    it('traces the whole administration', function () {
      expect(traceSampleRate('/admin')).to.equal(1);
      expect(traceSampleRate('/admin/notices/2551')).to.equal(1);
    });

    it('traces the images thinly, being bytes rather than logic', function () {
      expect(traceSampleRate('/uploads/avatars/abc.png')).to.equal(0.02);
      expect(
        traceSampleRate('/media/cache/m_thumb/uploads/avatars/abc.jpg'),
      ).to.equal(0.02);
    });

    it('traces the other V3 endpoints at a tenth', function () {
      expect(traceSampleRate('/api/v3/notices')).to.equal(0.1);
      expect(traceSampleRate('/api/v3/notices/2551')).to.equal(0.1);
      expect(traceSampleRate('/api/v3/contributors')).to.equal(0.1);
      expect(traceSampleRate('/api/v3/categories')).to.equal(0.1);
      expect(traceSampleRate('/api/v3/restricted-contexts')).to.equal(0.1);
    });

    it('traces the pages of the site at the default share', function () {
      expect(traceSampleRate('/fr')).to.equal(0.3);
      expect(traceSampleRate('/fr/profils/jalil')).to.equal(0.3);
    });
  });
});
