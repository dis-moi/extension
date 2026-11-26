/**
 * What the three Sentry runtimes share.
 *
 * `instrumentation-client.ts`, `sentry.server.config.ts` and
 * `sentry.edge.config.ts` each call `Sentry.init` on their own — the SDK
 * loads them separately — but the decisions below are the same in all three
 * and are worth stating once.
 *
 * Nothing here may touch a server API: this module ends up in the browser
 * bundle too.
 */

// The extension already owns SENTRY_DSN, SENTRY_ORG and SENTRY_PROJECT in
// the `.env` files at the root of the repository, pointing at its own
// project. Reading SENTRY_DSN here would send the errors of the site into
// `web-extension`, so the site carries a name of its own.
export const DSN = process.env.WEB_SENTRY_DSN;

const SUBSCRIPTIONS = '/api/v3/subscriptions/';

/**
 * The endpoint a V3 path names, with its identifiers replaced.
 *
 * The whole of V3 is served by a single catch-all route, so Next names
 * every one of its transactions `GET /api/v3/[[...path]]`: twelve thousand
 * daily requests over nine endpoints, collapsed into one line. The span is
 * renamed with this, which is also the key the sampling rates are read
 * with.
 */
export const v3Endpoint = (path: string): string => {
  const withoutQuery = path.split('?')[0] ?? '';
  const trimmed =
    withoutQuery.length > 1 && withoutQuery.endsWith('/')
      ? withoutQuery.slice(0, -1)
      : withoutQuery;

  // The identifier of an extension is not a number but a hexadecimal
  // string, which no pattern tells apart from a path segment.
  if (trimmed.startsWith(SUBSCRIPTIONS)) {
    return `${SUBSCRIPTIONS}{extensionId}`;
  }

  return trimmed
    .split('/')
    .map((segment) => (/^\d+$/.test(segment) ? '{id}' : segment))
    .join('/');
};

/**
 * The path of an incoming request.
 *
 * The server receives a path on its own and the browser an absolute
 * address; `URL` needs a base for the first and ignores it for the second.
 */
export const requestPath = (url: string | undefined): string | null => {
  if (url === undefined || url === '') return null;

  try {
    return new URL(url, 'http://internal').pathname;
  } catch {
    return null;
  }
};

export const DEFAULT_TRACE_SAMPLE_RATE = 0.3;

// Measured over twenty-four hours of production access logs, 12,600
// requests: matching-contexts 5,872, subscriptions 2,559, ratings 2,330,
// images 774, notices/{id} 421, restricted-contexts 258, contributors 255.
//
// The hot read paths are uniform and repetitive — one per cent of them
// still yields hundreds of samples a week, which is plenty to watch a
// latency distribution. What a sample loses is the rare request, so a
// contribution and the whole administration are kept whole: there, one slow
// call is the whole signal.
const RATES: ReadonlyArray<readonly [RegExp, number]> = [
  [/^\/api\/v3\/matching-?contexts$/, 0.01],
  [/^\/api\/v3\/subscriptions\//, 0.02],
  [/^\/api\/v3\/notices\/\d+\/ratings$/, 0.02],
  [/^\/api\/v3\/contributors\/\d+\/ratings$/, 0.02],
  [/^\/api\/v3\/contributions$/, 1],
  [/^\/(uploads|media)\//, 0.02],
  [/^\/admin(\/|$)/, 1],
  [/^\/api\/v3\//, 0.1],
];

export const traceSampleRate = (path: string): number =>
  RATES.find(([pattern]) => pattern.test(path))?.[1] ??
  DEFAULT_TRACE_SAMPLE_RATE;

/**
 * Messages a browser produces that this application is not at fault for.
 *
 * Browser only, deliberately. The same words mean something else on the
 * server: there, a failed fetch is our own call to the API, and that is a
 * thing to be woken up for rather than filtered out.
 *
 * The list is also deliberately short. A pattern earns its place by naming
 * a mechanism, not by appearing on a list found elsewhere; anything else
 * waits until it has shown up in Sentry and been read.
 */
export const IGNORED_BROWSER_ERRORS: ReadonlyArray<string | RegExp> = [
  // The notification the specification mandates when an observer callback
  // changes the layout it was observing. The browser retries on the next
  // frame; nothing is lost and nothing is broken.
  /^ResizeObserver loop/,

  // A request the browser never finished: a tab closed mid-flight, a tunnel
  // that dropped, a radio that went quiet. Indistinguishable from here from
  // a laptop lid closing — and an actual failure of the API surfaces on the
  // server side, where it is not guesswork.
  'Failed to fetch',
  'NetworkError when attempting to fetch resource.',
  'Load failed',
];

/**
 * Errors thrown by somebody else's code injected into the page.
 *
 * Our own extension is among them, and that is the point: it reports to its
 * own Sentry project, so letting it in here would duplicate its errors
 * under the project of the site.
 */
export const IGNORED_SOURCES: ReadonlyArray<RegExp> = [
  /^chrome-extension:\/\//,
  /^moz-extension:\/\//,
  /^safari-(web-)?extension:\/\//,
  /^chrome:\/\//,
];

/**
 * Whether a thrown value is how Next reports a navigation.
 *
 * `redirect()` and `notFound()` report themselves by throwing, and the
 * administration calls both on its ordinary path. The wrappers the SDK
 * injects already know this; the boundaries this application adds itself
 * have to be told.
 */
export const isNextNavigation = (error: unknown): boolean => {
  const digest = (error as { digest?: unknown } | null | undefined)?.digest;

  return typeof digest === 'string' && digest.startsWith('NEXT_');
};
