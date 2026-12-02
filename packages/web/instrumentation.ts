import * as Sentry from '@sentry/nextjs';

/**
 * Loaded once per server process, before anything is served.
 *
 * Only the Node.js runtime is initialised: nothing here runs on the edge
 * any more, `proxy.ts` being served by Node.js since Next 16.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }
}

// The errors of the server components, the route handlers and the server
// actions reach Sentry through this hook.
export const onRequestError = Sentry.captureRequestError;
