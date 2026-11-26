import * as Sentry from '@sentry/nextjs';
import { Layer } from 'effect';
import { HttpRouter, HttpServer } from 'effect/http';
import { ApiLive } from '@dismoi/api/Live';
import { RoutesV3 } from '@dismoi/api/http/v3/routes';
import { requestPath, v3Endpoint } from '@dismoi/web/lib/sentry';
import { SentryLogs } from '@dismoi/web/lib/sentryEffect';

/**
 * The V3 API, served by Next in place of the PHP backend.
 *
 * `HttpRouter.toWebHandler` gives a `(Request) => Promise<Response>`
 * function, which is exactly the signature an App Router route handler
 * expects. Everything else — routing, reading, serialisation — lives in
 * `@dismoi/api` and knows nothing of Next.
 *
 * The route catches everything under `/api/v3`, and it is the Effect router
 * that tells the paths apart. The former hosts (`api.dismoi.io`,
 * `notices.bulles.fr`) will point here: the absolute addresses of the
 * payload are built from the `Host` header, so each host keeps serving its
 * own URLs.
 */

// SentryLogs is not optional here: this route composes its own layer rather
// than going through `lib/effect.ts`, and it is where the contributions are
// recorded — the one place that logs a failure and swallows it, the mail
// relay. Without it that log would reach the console and nothing else.
const { handler } = HttpRouter.toWebHandler(
  Layer.mergeAll(RoutesV3, ApiLive, SentryLogs).pipe(
    Layer.provide(HttpServer.layerServices),
  ),
);

/**
 * `force-dynamic`: these answers depend on the database and on the host
 * called, and Next must neither pre-render nor cache them. The
 * `cache-control` header of the response already says what clients may keep.
 */
export const dynamic = 'force-dynamic';

/**
 * Names the transaction after the endpoint that was actually called.
 *
 * Being one catch-all route, everything here is named
 * `GET /api/v3/[[...path]]`: the twelve thousand daily requests of nine
 * endpoints would share one line, and no latency would be attributable to
 * anything. The identifiers are replaced rather than kept, or each notice
 * would open a line of its own.
 *
 * The sampling decision is taken before this, from the incoming request —
 * see `tracesSampler` in sentry.server.config.ts.
 */
const named = (request: Request): Promise<Response> => {
  const active = Sentry.getActiveSpan();
  const path = requestPath(request.url);

  if (active !== undefined && path !== null) {
    Sentry.updateSpanName(
      Sentry.getRootSpan(active),
      `${request.method} ${v3Endpoint(path)}`,
    );
  }

  return handler(request);
};

export const GET = named;
export const POST = named;
export const OPTIONS = named;
