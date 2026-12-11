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

    const { migrateTheSchema } = await import('./lib/migrateTheSchema');
    await migrateTheSchema().catch(refuseToStart);
  }
}

// Left to itself, Next survives a `register` that rejects and answers 500 to
// every page: the hosting would take that server for a healthy one.
const refuseToStart = async (failure: unknown): Promise<never> => {
  process.stderr.write(
    `The schema could not be migrated, the server stops: ${String(failure)}\n`,
  );
  await Sentry.flush(2000);
  process.exit(1);
};

// The errors of the server components, the route handlers and the server
// actions reach Sentry through this hook.
export const onRequestError = Sentry.captureRequestError;
