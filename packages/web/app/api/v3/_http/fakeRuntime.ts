import { Effect, Layer } from 'effect';
import {
  V3Reads,
  type AskedPage,
} from '@dismoi/web/server/application/V3Reads';
import {
  V3Writes,
  type AskedRating,
} from '@dismoi/web/server/application/V3Writes';

// Stands in for `lib/effect` in the specs of the routes: the handlers run
// against these ports instead of the database, and what they asked of them
// is kept here to be read back.

interface AskedRefresh {
  readonly extensionId: string;
  readonly contributors: ReadonlyArray<number>;
}

export const asked = {
  contributors: [] as Array<ReadonlyArray<number> | null>,
  pages: [] as AskedPage[],
  ratings: [] as AskedRating[],
  refreshes: [] as AskedRefresh[],
};

export const forget = (): void => {
  asked.contributors = [];
  asked.pages = [];
  asked.ratings = [];
  asked.refreshes = [];
};

const reads = Layer.succeed(
  V3Reads,
  V3Reads.of({
    contributors: Effect.succeed([]),
    contributor: () => Effect.succeed(null),
    notices: (page) =>
      Effect.sync(() => {
        asked.pages.push(page);
        return { notices: [], total: 0 };
      }),
    detailedNotice: () => Effect.succeed(null),
    noticeWhateverItsVisibility: () => Effect.succeed(null),
    targetingContexts: (contributors) =>
      Effect.sync(() => {
        asked.contributors.push(contributors);
        return [];
      }),
    restrictedContexts: Effect.succeed([{ id: 1, urlRegex: '.*' }]),
  }),
);

const writes = Layer.succeed(
  V3Writes,
  V3Writes.of({
    rate: (rating) =>
      Effect.sync(() => {
        asked.ratings.push(rating);
      }),
    refreshSubscriptions: (extensionId, contributors) =>
      Effect.sync(() => {
        asked.refreshes.push({ extensionId, contributors });
      }),
    recordContribution: () => Effect.die('not asked'),
  }),
);

const ports = Layer.mergeAll(reads, writes);

export const run = <A>(
  operation: Effect.Effect<A, never, V3Reads | V3Writes>,
): Promise<A> => Effect.runPromise(Effect.provide(operation, ports));

const ORIGIN = 'https://api.dismoi.io';

export const get = (path: string): Request =>
  new Request(`${ORIGIN}${path}`, { headers: { host: 'api.dismoi.io' } });

export const post = (path: string, body?: unknown): Request =>
  new Request(`${ORIGIN}${path}`, {
    method: 'POST',
    headers: { host: 'api.dismoi.io', 'content-type': 'application/json' },
    body: body === undefined ? null : JSON.stringify(body),
  });
