import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { PREFLIGHT_HEADERS } from './app/api/v3/_http/cors';

export const config = {
  matcher: '/api/v3/:path*',
};

// nelmio_cors answered the preflight for every path under `^/api/v3/`,
// before the controllers were ever reached: it is answered here for the
// same reason, rather than once per route.
const preflight = (): Response =>
  new Response(null, {
    status: 200,
    headers: { 'content-type': 'text/plain', ...PREFLIGHT_HEADERS },
  });

export function proxy(request: NextRequest): Response {
  return request.method === 'OPTIONS' ? preflight() : NextResponse.next();
}
