/**
 * @typedef {object} Environment
 * @property {boolean} production
 * @property {string} [backendOrigin]
 * @property {string} [sentryDsn]
 */

const PLAUSIBLE = 'https://plausible.io';

/** @param {string | undefined} address */
const originOf = (address) => {
  try {
    return address ? [new URL(address).origin] : [];
  } catch {
    return [];
  }
};

/**
 * `'unsafe-inline'` stays on scripts and styles: Next writes its hydration
 * data inline and styled-components its rules. Lifting it takes a nonce per
 * request, which makes every page dynamic and defeats the cache in front of
 * the site.
 *
 * @param {Environment} environment
 */
const contentSecurityPolicy = ({ production, backendOrigin, sentryDsn }) =>
  [
    ['default-src', "'self'"],
    [
      'script-src',
      "'self'",
      "'unsafe-inline'",
      ...(production ? [] : ["'unsafe-eval'"]),
    ],
    ['style-src', "'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    ['font-src', "'self'", 'data:', 'https://fonts.gstatic.com'],
    // The notices carry images their authors host wherever they please.
    ['img-src', "'self'", 'data:', 'blob:', 'https:'],
    ['media-src', "'self'"],
    [
      'connect-src',
      "'self'",
      ...originOf(backendOrigin),
      ...originOf(sentryDsn),
      PLAUSIBLE,
    ],
    [
      'frame-src',
      'https://www.youtube.com',
      'https://www.youtube-nocookie.com',
    ],
    ['object-src', "'none'"],
    ['base-uri', "'self'"],
    ['form-action', "'self'"],
    ['frame-ancestors', "'none'"],
    ...(production ? [['upgrade-insecure-requests']] : []),
  ]
    .map((directive) => directive.join(' '))
    .join('; ');

/**
 * @param {Environment} environment
 * @returns {{ key: string, value: string }[]}
 */
const securityHeaders = (environment) => [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy(environment) },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=()',
  },
  // Without `includeSubDomains`: the other hosts of dismoi.io are not all
  // known to answer over HTTPS.
  ...(environment.production
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }]
    : []),
];

module.exports = { securityHeaders };
