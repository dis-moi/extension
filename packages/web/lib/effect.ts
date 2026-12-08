import 'server-only';
import { type Effect, Layer, ManagedRuntime } from 'effect';
import { ApiLive } from '@dismoi/web/server/Live';
import { reportDefect, SentryLogs } from './sentryEffect';

// The domain reports what it cannot handle by logging, so the logger is part
// of the runtime rather than of a call site.
const Reporting = Layer.mergeAll(ApiLive, SentryLogs);

// The instance is unique per process and parked on the global object:
// without that, hot reloading would build one per change, each with its own
// pool of MySQL connections. But keeping it as is in development captures
// the services as they were when it was built, so that a method added to a
// port stays unreachable until a restart. It is therefore replaced on every
// re-evaluation of this module.

export type ApiServices = Layer.Success<typeof ApiLive>;

type Execution = ManagedRuntime.ManagedRuntime<
  ApiServices,
  Layer.Error<typeof Reporting>
>;

const KEY = Symbol.for('dismoi/api/runtime');

type Holder = typeof globalThis & { [KEY]?: Execution };

const holder = globalThis as Holder;

const inDevelopment = process.env.NODE_ENV !== 'production';

const previous = holder[KEY];

// Closing it at once breaks the requests in flight, which fail with
// "ManagedRuntime disposed" up to a connection cut on the client side.
const GRACE_MS = 30_000;

if (previous !== undefined && inDevelopment) {
  const timer = setTimeout(() => {
    void previous.dispose();
  }, GRACE_MS);

  timer.unref?.();
}

export const runtime: Execution =
  previous !== undefined && !inDevelopment
    ? previous
    : (holder[KEY] = ManagedRuntime.make(Reporting));

// No declared error: a database failure is a defect, which Next turns into
// an error page rather than a half-filled one.
//
// The defect is reported on its way out. The SDK instruments the components
// of the `app` directory at build time, but not the server actions, and
// every write of the administration is one: without this they would fail in
// silence. Reporting twice is not a risk — Sentry groups by fingerprint, and
// what reaches here has not been seen yet.
export const run = <A>(
  operation: Effect.Effect<A, never, ApiServices>,
): Promise<A> =>
  runtime.runPromise(operation).catch((defect: unknown) => {
    reportDefect(defect);
    throw defect;
  });
