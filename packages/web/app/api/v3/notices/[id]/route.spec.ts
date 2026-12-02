import { describe, expect, it, vi } from 'vitest';
import { get, post } from '../../_http/fakeRuntime';
import { GET } from './route';

vi.mock('@dismoi/web/lib/effect', () => import('../../_http/fakeRuntime'));

const unknown = { params: Promise.resolve({ id: '999' }) };

describe('a notice that does not exist', () => {
  it('answers 404 in plain text to a caller that sent no JSON', async () => {
    const response = await GET(get('/api/v3/notices/999'), unknown);

    expect(response.status).toBe(404);
    expect(response.headers.get('content-type')).toBe(
      'text/plain; charset=UTF-8',
    );
    expect(await response.text()).toBe('Notice not found.');
  });

  it('answers 404 in JSON to a caller that sent JSON', async () => {
    const response = await GET(post('/api/v3/notices/999', {}), unknown);

    expect(response.status).toBe(404);
    expect(await response.text()).toBe('{"error":"Notice not found."}');
  });
});
