import * as Sentry from '@sentry/nextjs';
import { DSN } from './lib/sentry';

// The edge runtime runs one thing here: `middleware.ts`, which reads the
// locale off the path and adds a header. It is on the way to every page, so
// a failure there takes the whole site down — and it is cheap to trace at a
// tenth, there being no branch in it worth sampling apart.
Sentry.init({
  dsn: DSN ?? '',
  environment: process.env.NODE_ENV,

  tracesSampleRate: 0.1,

  dataCollection: {
    userInfo: false,
    cookies: false,
    httpBodies: [],
  },
});
