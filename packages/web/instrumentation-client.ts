import * as Sentry from '@sentry/nextjs';
import {
  DEFAULT_TRACE_SAMPLE_RATE,
  DSN,
  IGNORED_BROWSER_ERRORS,
  IGNORED_SOURCES,
  traceSampleRate,
} from './lib/sentry';

// Next reads a file of this name itself only from 15.3 on. Under webpack the
// SDK does not wait for that: it adds this file to the `main-app` entry
// point of the client bundle, which is why it runs on 14.2. The deprecated
// `sentry.client.config.ts` would work too, and would stop working the day
// the build moves to Turbopack.
Sentry.init({
  dsn: DSN ?? '',
  environment: process.env.NODE_ENV,

  ignoreErrors: [...IGNORED_BROWSER_ERRORS],
  denyUrls: [...IGNORED_SOURCES],

  tracesSampler: ({ inheritOrSampleWith, location }) =>
    location === undefined
      ? inheritOrSampleWith(DEFAULT_TRACE_SAMPLE_RATE)
      : traceSampleRate(location.pathname),

  // Same origin only, which is also the default. It is written down because
  // the tempting addition is the dangerous one: `/api/v3/` answers its
  // preflight with `access-control-allow-headers: Content-Type` and nothing
  // else, so propagating `sentry-trace` and `baggage` to api.dismoi.io would
  // fail the preflight and break the request itself. The pages read the API
  // from the server, so there is nothing to gain either.
  tracePropagationTargets: [/^\//],

  dataCollection: {
    userInfo: false,
    cookies: false,
    httpBodies: [],
  },
});

// Read by Next from 15.3 on, ignored before: it hands the SDK the start of a
// navigation so that the span covers the whole transition rather than
// beginning once the new route is mounted. Left in place so the upgrade adds
// nothing to do here.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
