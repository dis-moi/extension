import { beforeEach, describe, expect, it, vi } from 'vitest';
import { asked, forget, post } from '../../_http/fakeRuntime';
import { POST } from './route';

vi.mock('@dismoi/web/lib/effect', () => import('../../_http/fakeRuntime'));

beforeEach(forget);

const refresh = (body?: unknown): Promise<Response> =>
  POST(post('/api/v3/subscriptions/A1', body), {
    params: Promise.resolve({ extensionId: 'A1' }),
  });

describe('the identifiers a subscription refresh carries', () => {
  it('unsubscribes from everything when the body carries no readable JSON', async () => {
    expect((await refresh()).status).toBe(204);

    expect(asked.refreshes).toEqual([{ extensionId: 'A1', contributors: [] }]);
  });

  it('subscribes to the identifiers of the list', async () => {
    expect((await refresh([13, 55])).status).toBe(204);

    expect(asked.refreshes).toEqual([
      { extensionId: 'A1', contributors: [13, 55] },
    ]);
  });

  it('reads an identifier spelled as a string, as the PHP lookup did', async () => {
    await refresh(['13']);

    expect(asked.refreshes).toEqual([
      { extensionId: 'A1', contributors: [13] },
    ]);
  });

  it('refuses a body that is not a list rather than unsubscribing', async () => {
    expect((await refresh({ a: 1 })).status).toBe(422);
    expect(asked.refreshes).toEqual([]);
  });

  it.each([[['abc']], [[1.5]], [[null]], [[[]]]])(
    'refuses the list %j, which holds something other than an identifier',
    async (body) => {
      expect((await refresh(body)).status).toBe(422);
      expect(asked.refreshes).toEqual([]);
    },
  );
});
