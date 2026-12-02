import { beforeEach, describe, expect, it, vi } from 'vitest';
import { asked, forget, get } from '../_http/fakeRuntime';
import { GET } from './route';

vi.mock('@dismoi/web/lib/effect', () => import('../_http/fakeRuntime'));

beforeEach(forget);

describe('the paging of the notices', () => {
  it('defaults to the thousand of the PHP controller', async () => {
    await GET(get('/api/v3/notices'));

    expect(asked.pages).toEqual([{ limit: 1000, offset: 0 }]);
  });

  it('reads an unparseable limit as zero, as the PHP cast does', async () => {
    await GET(get('/api/v3/notices?limit=abc'));

    expect(asked.pages).toEqual([{ limit: 0, offset: 0 }]);
  });

  it('reads an unparseable offset as zero', async () => {
    await GET(get('/api/v3/notices?offset=abc&limit=5'));

    expect(asked.pages).toEqual([{ limit: 5, offset: 0 }]);
  });

  it('restricts the page to the contributor asked for', async () => {
    await GET(get('/api/v3/notices?contributor=13'));

    expect(asked.pages).toEqual([
      { contributorId: 13, limit: 1000, offset: 0 },
    ]);
  });
});

describe('the answer of the notices', () => {
  it('carries the cache and CORS headers Symfony set on V3', async () => {
    const response = await GET(get('/api/v3/notices'));

    expect(response.headers.get('content-type')).toBe('application/json');
    expect(response.headers.get('cache-control')).toBe(
      'private, max-age=1800, must-revalidate',
    );
    expect(response.headers.get('access-control-allow-origin')).toBe('*');
  });
});
