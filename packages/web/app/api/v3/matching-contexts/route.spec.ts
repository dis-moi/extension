import { beforeEach, describe, expect, it, vi } from 'vitest';
import { asked, forget, get } from '../_http/fakeRuntime';
import * as joined from '../matchingcontexts/route';
import { GET } from './route';

vi.mock('@dismoi/web/lib/effect', () => import('../_http/fakeRuntime'));

beforeEach(forget);

describe('the targeting contexts', () => {
  it('are served under the hyphenated spelling', async () => {
    expect((await GET(get('/api/v3/matching-contexts'))).status).toBe(200);
  });

  it('are served under the joined spelling', async () => {
    const response = await joined.GET(get('/api/v3/matchingcontexts'));

    expect(response.status).toBe(200);
  });
});

describe('the contributors filter of the targeting contexts', () => {
  it('reads the bracketed form the clients build', async () => {
    await GET(get('/api/v3/matching-contexts?contributors%5B%5D=55'));

    expect(asked.contributors).toEqual([[55]]);
  });

  it('reads every value of a repeated bracketed parameter', async () => {
    await GET(
      get(
        '/api/v3/matching-contexts?contributors%5B%5D=55&contributors%5B%5D=13',
      ),
    );

    expect(asked.contributors).toEqual([[55, 13]]);
  });

  it('reads the comma separated form', async () => {
    await GET(get('/api/v3/matching-contexts?contributors=%5B55,13%5D'));

    expect(asked.contributors).toEqual([[55, 13]]);
  });

  it('restricts to nothing when the value names no contributor', async () => {
    await GET(get('/api/v3/matching-contexts?contributors=abc'));

    expect(asked.contributors).toEqual([[0]]);
  });

  it('restricts nothing when the parameter carries no value', async () => {
    await GET(get('/api/v3/matching-contexts?contributors='));

    expect(asked.contributors).toEqual([null]);
  });

  it('restricts nothing when the parameter is absent', async () => {
    await GET(get('/api/v3/matching-contexts'));

    expect(asked.contributors).toEqual([null]);
  });
});
