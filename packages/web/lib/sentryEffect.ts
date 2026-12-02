import * as Sentry from '@sentry/nextjs';
import { Cause, Logger, Predicate } from 'effect';
import { isNextNavigation } from './sentry';

// `Effect.logError(a, b, …)` hands the logger its arguments as they were
// given, with the `Cause` ones taken aside.
const partsOf = (message: unknown): ReadonlyArray<unknown> =>
  Array.isArray(message) ? message : [message];

const thrownIn = (
  parts: ReadonlyArray<unknown>,
  cause: Cause.Cause<unknown>,
): unknown =>
  cause.reasons.length > 0
    ? Cause.squash(cause)
    : parts.find((part) => part instanceof Error);

/**
 * Forwards to Sentry what the domain logs as an error.
 *
 * What lives under `server/` knows nothing of Sentry, so what it cannot
 * handle it reports by logging. SmtpMailer is the case that matters: it logs
 * the message it could not hand to the relay and then swallows the failure,
 * because a contribution already written must not be refused over a mail
 * server. On a hosting platform that line scrolls past and nobody reads it.
 *
 * Bridging the logger leaves the domain free of any Sentry import and still
 * makes those failures arrive somewhere. `mergeWithExisting` keeps the
 * console logger, which is what the platform's own log stream shows.
 */
export const SentryLogs = Logger.layer(
  [
    Logger.make(({ cause, logLevel, message }) => {
      if (logLevel !== 'Error' && logLevel !== 'Fatal') return;

      const parts = partsOf(message);
      const text = parts.filter(Predicate.isString).join(' ');
      const details = parts.filter((part) => !Predicate.isString(part));
      const thrown = thrownIn(parts, cause);

      const context = {
        level: logLevel === 'Fatal' ? ('fatal' as const) : ('error' as const),
        tags: { boundary: 'effect-log' },
        extra: {
          ...(text === '' ? {} : { log: text }),
          ...(details.length === 0 ? {} : { details }),
          ...(cause.reasons.length === 0 ? {} : { cause: Cause.pretty(cause) }),
        },
      };

      if (thrown === undefined) {
        Sentry.captureMessage(
          text === '' ? 'An error was logged with no message' : text,
          context,
        );
        return;
      }

      Sentry.captureException(thrown, context);
    }),
  ],
  { mergeWithExisting: true },
);

/**
 * Reports a defect that escaped the Effect runtime, and lets it through.
 *
 * `run` declares no error: a database failure is a defect, which Next turns
 * into an error page. The SDK injects its own error monitoring into the
 * components of the `app` directory, but not into the server actions — and
 * every write of the administration is a server action, so without this
 * their failures would reach nobody.
 */
export const reportDefect = (error: unknown): void => {
  if (isNextNavigation(error)) return;

  Sentry.captureException(error, { tags: { boundary: 'effect-run' } });
};
