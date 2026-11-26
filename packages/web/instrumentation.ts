import * as Sentry from '@sentry/nextjs';

/**
 * Loaded once per server process, before anything is served.
 *
 * Next only looks for this file when `experimental.instrumentationHook` is
 * on, which 14.2 still requires: without the flag the hook is never
 * registered and the server runs with no Sentry at all, saying nothing. The
 * flag disappears on 15, where the hook is stable.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
  }
}

// Read by Next from 15 on, ignored before. On 14 the errors of the `app`
// directory are caught by the instrumentation the SDK injects at build time
// (`webpack.autoInstrumentAppDirectory`), and those of the server actions by
// the Effect boundary in `lib/effect.ts`, which the SDK does not reach.
export const onRequestError = Sentry.captureRequestError;
