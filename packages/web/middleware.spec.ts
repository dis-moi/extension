import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { middleware } from './middleware';

const preflight = (path: string) =>
  middleware(
    new NextRequest(`https://api.dismoi.io${path}`, { method: 'OPTIONS' }),
  );

describe('the preflight of V3', () => {
  it.each(['/api/v3/notices', '/api/v3/notices/12/ratings', '/api/v3/unknown'])(
    'is answered for %s, as nelmio_cors did for every path under V3',
    (path) => {
      const response = preflight(path);

      expect(response.status).toBe(200);
      expect(response.headers.get('access-control-allow-origin')).toBe('*');
      expect(response.headers.get('access-control-allow-methods')).toBe(
        'POST, GET',
      );
      expect(response.headers.get('access-control-allow-headers')).toBe(
        'Content-Type',
      );
    },
  );

  it('is left to the application outside V3', () => {
    const response = preflight('/admin');

    expect(response.headers.get('access-control-allow-origin')).toBeNull();
  });
});
