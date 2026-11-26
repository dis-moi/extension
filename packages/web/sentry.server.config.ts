import * as Sentry from '@sentry/nextjs';
import {
  DEFAULT_TRACE_SAMPLE_RATE,
  DSN,
  requestPath,
  traceSampleRate,
} from './lib/sentry';

Sentry.init({
  // Never `undefined`. The Node SDK reads `options.dsn ?? process.env.SENTRY_DSN`,
  // and SENTRY_DSN is the extension's, set in the `.env` files at the root of
  // the repository: left unset here, every error of the site would land in
  // the `web-extension` project. An empty string disables the SDK, which is
  // what is wanted when the variable is absent.
  dsn: DSN ?? '',
  environment: process.env.NODE_ENV,

  // A Sentry that sends nothing says nothing: an absent DSN, a dropped
  // event and a working setup all look alike from the outside. This is the
  // way to find out, and it is why it is not a literal `false`.
  debug: process.env.WEB_SENTRY_DEBUG === 'true',

  // No `ignoreErrors` here on purpose. The browser list filters failed
  // fetches and layout notifications, which on this side would mean our own
  // call to the API failing — the opposite of noise. Nothing the server
  // raises is known to be worth dropping yet; the first candidate will come
  // from reading Sentry, not from guessing.

  // The whole of V3 is served by one catch-all route, so the span is named
  // `GET /api/v3/[[...path]]` whatever was called. The real path reaches the
  // sampler only through `normalizedRequest`, which carries the incoming
  // request.
  tracesSampler: ({ inheritOrSampleWith, normalizedRequest }) => {
    const path = requestPath(normalizedRequest?.url);

    return path === null
      ? inheritOrSampleWith(DEFAULT_TRACE_SAMPLE_RATE)
      : traceSampleRate(path);
  },

  // The values of the local variables on each frame. The database failures
  // this is meant to catch say little without the query that caused them.
  includeLocalVariables: true,

  // From version 11 the permissive defaults apply whether or not this object
  // is passed, so saying nothing would send addresses, cookies and bodies.
  // The organisation is hosted in the United States, which is one more
  // reason to send only what is needed to read a stack trace.
  dataCollection: {
    // The IP address of the caller. Sentry would count users affected with
    // it, which is not worth sending the address of every reader of a public
    // site to another continent.
    userInfo: false,

    // This also governs the `cookie` header. The session of the
    // administration lives in a cookie, and a credential has no business in
    // a bug report.
    cookies: false,

    // A contribution carries the name, the address and the message of
    // whoever sent it, and the administration posts the body of a notice.
    httpBodies: [],
  },
});
