import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RATING_TYPES } from '@dismoi/domain/rating';
import { asked, forget, post } from '../../../_http/fakeRuntime';
import { POST } from './route';

vi.mock('@dismoi/web/lib/effect', () => import('../../../_http/fakeRuntime'));

beforeEach(forget);

const rate = (body: unknown): Promise<Response> =>
  POST(post('/api/v3/notices/12/ratings', body), {
    params: Promise.resolve({ id: '12' }),
  });

const rating = (ratingType: unknown) => ({
  ratingType,
  context: { url: 'https://example.com/page' },
});

describe('the rating types the PHP backend accepted', () => {
  it('records a rating for every type of the whitelist', async () => {
    for (const ratingType of RATING_TYPES) {
      expect((await rate(rating(ratingType))).status, ratingType).toBe(204);
    }

    expect(asked.ratings.map((recorded) => recorded.ratingType)).toEqual([
      ...RATING_TYPES,
    ]);
  });

  it('refuses a type outside the whitelist without recording anything', async () => {
    expect((await rate(rating('banana'))).status).toBe(422);
    expect(asked.ratings).toEqual([]);
  });

  it('refuses a rating carrying no type', async () => {
    const response = await rate({
      context: { url: 'https://example.com/page' },
    });

    expect(response.status).toBe(422);
    expect(asked.ratings).toEqual([]);
  });

  it('refuses a body that is not readable JSON', async () => {
    expect((await rate(undefined)).status).toBe(422);
    expect(asked.ratings).toEqual([]);
  });
});

describe('what a rating carries', () => {
  it('carries the context and the reason of the body', async () => {
    await rate({
      ratingType: 'report',
      context: { url: 'https://example.com/page', geolocation: 'FR' },
      reason: 'misleading',
    });

    expect(asked.ratings).toEqual([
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
    await rate(rating('like'));

    expect(asked.ratings).toEqual([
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
