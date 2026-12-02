import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from './proxy';

const asked = (method: string, path: string) =>
  proxy(new NextRequest(`https://api.dismoi.io${path}`, { method }));

describe('the preflight of V3', () => {
  it.each(['/api/v3/notices', '/api/v3/notices/12/ratings', '/api/v3/unknown'])(
    'is answered for %s, as nelmio_cors did for every path under V3',
    (path) => {
      const response = asked('OPTIONS', path);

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
});

describe('any other request to V3', () => {
  it.each(['GET', 'POST'])('lets a %s through to its route', (method) => {
    const response = asked(method, '/api/v3/notices');

    expect(response.headers.get('x-middleware-next')).toBe('1');
    expect(response.headers.get('access-control-allow-methods')).toBeNull();
  });
});
