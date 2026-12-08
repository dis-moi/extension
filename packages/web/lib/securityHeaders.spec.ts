import { describe, expect, it } from 'vitest';
import { securityHeaders } from './securityHeaders';

describe('web > lib > securityHeaders', function () {
  const production = {
    production: true,
    backendOrigin: 'https://api.dismoi.io/api/v3/',
    sentryDsn: 'https://key@o237202.ingest.us.sentry.io/4512497422893056',
  };

  const valueOf = (
    key: string,
    environment: Parameters<typeof securityHeaders>[0] = production,
  ): string | undefined =>
    securityHeaders(environment).find((header) => header.key === key)?.value;

  const directive = (
    name: string,
    environment: Parameters<typeof securityHeaders>[0] = production,
  ): string[] =>
    (valueOf('Content-Security-Policy', environment) ?? '')
      .split(';')
      .map((part) => part.trim().split(/\s+/))
      .find(([first]) => first === name)
      ?.slice(1) ?? [];

  it('forbids any site from framing the pages', () => {
    expect(valueOf('X-Frame-Options')).to.equal('DENY');
    expect(directive('frame-ancestors')).to.deep.equal(["'none'"]);
  });

  it('forbids the browser from guessing a content type', () => {
    expect(valueOf('X-Content-Type-Options')).to.equal('nosniff');
  });

  it('keeps the path of the page out of the referrer sent to other sites', () => {
    expect(valueOf('Referrer-Policy')).to.equal(
      'strict-origin-when-cross-origin',
    );
  });

  it('denies the device features the site never uses', () => {
    expect(valueOf('Permissions-Policy')).to.equal(
      'camera=(), microphone=(), geolocation=(), payment=()',
    );
  });

  it('loads nothing by default from another origin', () => {
    expect(directive('default-src')).to.deep.equal(["'self'"]);
  });

  it('refuses plugins, a foreign base address and a foreign form target', () => {
    expect(directive('object-src')).to.deep.equal(["'none'"]);
    expect(directive('base-uri')).to.deep.equal(["'self'"]);
    expect(directive('form-action')).to.deep.equal(["'self'"]);
  });

  it('lets the pages call the API, Sentry and Plausible, and nothing else', () => {
    expect(directive('connect-src')).to.deep.equal([
      "'self'",
      'https://api.dismoi.io',
      'https://o237202.ingest.us.sentry.io',
      'https://plausible.io',
    ]);
  });

  it('leaves out of the policy an origin that is not configured', () => {
    expect(
      directive('connect-src', { production: true, backendOrigin: '' }),
    ).to.deep.equal(["'self'", 'https://plausible.io']);
  });

  it('lets the pages take their fonts from Google Fonts', () => {
    expect(directive('style-src')).to.include('https://fonts.googleapis.com');
    expect(directive('font-src')).to.include('https://fonts.gstatic.com');
  });

  it('lets the pages embed the YouTube player and no other frame', () => {
    expect(directive('frame-src')).to.deep.equal([
      'https://www.youtube.com',
      'https://www.youtube-nocookie.com',
    ]);
  });

  describe('in production', () => {
    it('tells the browser to come back over HTTPS for a year', () => {
      expect(valueOf('Strict-Transport-Security')).to.equal('max-age=31536000');
    });

    it('refuses the evaluation of strings as code', () => {
      expect(directive('script-src')).not.to.include("'unsafe-eval'");
    });

    it('upgrades the requests still written in clear', () => {
      expect(valueOf('Content-Security-Policy')).to.include(
        'upgrade-insecure-requests',
      );
    });
  });

  describe('in development', () => {
    const development = { ...production, production: false };

    it('does not pin HTTPS on a site served in clear', () => {
      expect(valueOf('Strict-Transport-Security', development)).to.equal(
        undefined,
      );
      expect(valueOf('Content-Security-Policy', development)).not.to.include(
        'upgrade-insecure-requests',
      );
    });

    it('allows the evaluation the development tooling of React relies on', () => {
      expect(directive('script-src', development)).to.include("'unsafe-eval'");
    });
  });
});
