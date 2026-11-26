import { beforeEach, describe, expect, it } from 'vitest';
import { Effect, Layer } from 'effect';
import { HttpRouter, HttpServer } from 'effect/http';
import { RATING_TYPES } from '../../domain/RatingType';
import { V3Reads, type AskedPage } from '../../application/V3Reads';
import { V3Writes, type AskedRating } from '../../application/V3Writes';
import { RoutesV3 } from './routes';

interface AskedRefresh {
  readonly extensionId: string;
  readonly contributors: ReadonlyArray<number>;
}

let askedContributors: Array<ReadonlyArray<number> | null>;
let askedPages: AskedPage[];
let askedRatings: AskedRating[];
let askedRefreshes: AskedRefresh[];

const reads = Layer.succeed(
  V3Reads,
  V3Reads.of({
    contributors: Effect.succeed([]),
    contributor: () => Effect.succeed(null),
    notices: (asked) =>
      Effect.sync(() => {
        askedPages.push(asked);
        return { notices: [], total: 0 };
      }),
    detailedNotice: () => Effect.succeed(null),
    noticeWhateverItsVisibility: () => Effect.succeed(null),
    targetingContexts: (contributors) =>
      Effect.sync(() => {
        askedContributors.push(contributors);
        return [];
      }),
    restrictedContexts: Effect.succeed([{ id: 1, urlRegex: '.*' }]),
  }),
);

const writes = Layer.succeed(
  V3Writes,
  V3Writes.of({
    rate: (asked) =>
      Effect.sync(() => {
        askedRatings.push(asked);
      }),
    refreshSubscriptions: (extensionId, contributors) =>
      Effect.sync(() => {
        askedRefreshes.push({ extensionId, contributors });
      }),
    recordContribution: () => Effect.die('not asked'),
  }),
);

const { handler } = HttpRouter.toWebHandler(
  Layer.mergeAll(RoutesV3, reads, writes).pipe(
    Layer.provide(HttpServer.layerServices),
  ),
);

const call = (path: string): Promise<Response> =>
  handler(
    new Request(`https://api.dismoi.io${path}`, {
      headers: { host: 'api.dismoi.io' },
    }),
  );

const post = (path: string, body?: unknown): Promise<Response> =>
  handler(
    new Request(`https://api.dismoi.io${path}`, {
      method: 'POST',
      headers: { host: 'api.dismoi.io', 'content-type': 'application/json' },
      body: body === undefined ? null : JSON.stringify(body),
    }),
  );

beforeEach(() => {
  askedContributors = [];
  askedPages = [];
  askedRatings = [];
  askedRefreshes = [];
});

describe('the paths the PHP backend answered', () => {
  it('serves the restricted contexts under both spellings', async () => {
    for (const path of [
      '/api/v3/restricted-contexts',
      '/api/v3/restrictedcontexts',
    ]) {
      expect((await call(path)).status, path).toBe(200);
    }
  });

  it('serves the targeting contexts under both spellings', async () => {
    for (const path of [
      '/api/v3/matching-contexts',
      '/api/v3/matchingcontexts',
    ]) {
      expect((await call(path)).status, path).toBe(200);
    }
  });
});

describe('the contributors filter of the targeting contexts', () => {
  it('reads the bracketed form the clients build', async () => {
    await call('/api/v3/matching-contexts?contributors%5B%5D=55');

    expect(askedContributors).toEqual([[55]]);
  });

  it('reads every value of a repeated bracketed parameter', async () => {
    await call(
      '/api/v3/matching-contexts?contributors%5B%5D=55&contributors%5B%5D=13',
    );

    expect(askedContributors).toEqual([[55, 13]]);
  });

  it('reads the comma separated form', async () => {
    await call('/api/v3/matching-contexts?contributors=%5B55,13%5D');

    expect(askedContributors).toEqual([[55, 13]]);
  });

  it('restricts to nothing when the value names no contributor', async () => {
    await call('/api/v3/matching-contexts?contributors=abc');

    expect(askedContributors).toEqual([[0]]);
  });

  it('restricts nothing when the parameter carries no value', async () => {
    await call('/api/v3/matching-contexts?contributors=');

    expect(askedContributors).toEqual([null]);
  });

  it('restricts nothing when the parameter is absent', async () => {
    await call('/api/v3/matching-contexts');

    expect(askedContributors).toEqual([null]);
  });
});

describe('the paging of the notices', () => {
  it('defaults to the thousand of the PHP controller', async () => {
    await call('/api/v3/notices');

    expect(askedPages).toEqual([{ limit: 1000, offset: 0 }]);
  });

  it('reads an unparseable limit as zero, as the PHP cast does', async () => {
    await call('/api/v3/notices?limit=abc');

    expect(askedPages).toEqual([{ limit: 0, offset: 0 }]);
  });

  it('reads an unparseable offset as zero', async () => {
    await call('/api/v3/notices?offset=abc&limit=5');

    expect(askedPages).toEqual([{ limit: 5, offset: 0 }]);
  });
});

describe('the rating types the PHP backend accepted', () => {
  const rating = (ratingType: unknown) => ({
    ratingType,
    context: { url: 'https://example.com/page' },
  });

  it('records a rating for every type of the whitelist', async () => {
    for (const ratingType of RATING_TYPES) {
      const response = await post(
        '/api/v3/notices/12/ratings',
        rating(ratingType),
      );

      expect(response.status, ratingType).toBe(204);
    }

    expect(askedRatings.map((asked) => asked.ratingType)).toEqual([
      ...RATING_TYPES,
    ]);
  });

  it('refuses a type outside the whitelist without recording anything', async () => {
    const response = await post('/api/v3/notices/12/ratings', rating('banana'));

    expect(response.status).toBe(422);
    expect(askedRatings).toEqual([]);
  });

  it('refuses a rating carrying no type', async () => {
    const response = await post('/api/v3/notices/12/ratings', {
      context: { url: 'https://example.com/page' },
    });

    expect(response.status).toBe(422);
    expect(askedRatings).toEqual([]);
  });

  it('carries the context and the reason of the body', async () => {
    await post('/api/v3/notices/12/ratings', {
      ratingType: 'report',
      context: { url: 'https://example.com/page', geolocation: 'FR' },
      reason: 'misleading',
    });

    expect(askedRatings).toEqual([
      {
        noticeId: 12,
        ratingType: 'report',
        url: 'https://example.com/page',
        geolocation: 'FR',
        reason: 'misleading',
      },
    ]);
  });

  it('replaces an absent geolocation and reason with the empty string', async () => {
    await post('/api/v3/notices/12/ratings', rating('like'));

    expect(askedRatings).toEqual([
      {
        noticeId: 12,
        ratingType: 'like',
        url: 'https://example.com/page',
        geolocation: '',
        reason: '',
      },
    ]);
  });
});

describe('the identifiers a subscription refresh carries', () => {
  it('unsubscribes from everything when the body carries no readable JSON', async () => {
    expect((await post('/api/v3/subscriptions/A1')).status).toBe(204);

    expect(askedRefreshes).toEqual([{ extensionId: 'A1', contributors: [] }]);
  });

  it('subscribes to the identifiers of the list', async () => {
    expect((await post('/api/v3/subscriptions/A1', [13, 55])).status).toBe(204);

    expect(askedRefreshes).toEqual([
      { extensionId: 'A1', contributors: [13, 55] },
    ]);
  });

  it('reads an identifier spelled as a string, as the PHP lookup did', async () => {
    await post('/api/v3/subscriptions/A1', ['13']);

    expect(askedRefreshes).toEqual([{ extensionId: 'A1', contributors: [13] }]);
  });

  it('refuses a body that is not a list rather than unsubscribing', async () => {
    const response = await post('/api/v3/subscriptions/A1', { a: 1 });

    expect(response.status).toBe(422);
    expect(askedRefreshes).toEqual([]);
  });

  it('refuses a list holding something other than an identifier', async () => {
    for (const body of [['abc'], [1.5], [null], [[]]]) {
      const response = await post('/api/v3/subscriptions/A1', body);

      expect(response.status, JSON.stringify(body)).toBe(422);
    }

    expect(askedRefreshes).toEqual([]);
  });
});
