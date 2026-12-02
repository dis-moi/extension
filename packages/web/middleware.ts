import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { PREFLIGHT_HEADERS } from './app/api/v3/_http/cors';
import { localeFromPathname, LOCALE_HEADER } from './lib/notFoundContent';

export const config = {
  matcher:
    '/((?!_next/|img/|fonts/|uploads/|media/|favicon|site.webmanifest).*)',
};

const V3 = '/api/v3/';

// nelmio_cors answered the preflight for every path under `^/api/v3/`,
// before the controllers were ever reached: it is answered here for the
// same reason, rather than once per route.
const preflight = (): Response =>
  new Response(null, {
    status: 200,
    headers: { 'content-type': 'text/plain', ...PREFLIGHT_HEADERS },
  });

// Next does not pass the route parameters to not-found.tsx, which serves
// both locales nonetheless: the locale reaches it through a header.
const withLocale = (request: NextRequest): Response => {
  const headers = new Headers(request.headers);

  headers.set(LOCALE_HEADER, localeFromPathname(request.nextUrl.pathname));

  return NextResponse.next({ request: { headers } });
};

export function middleware(request: NextRequest): Response {
  return request.method === 'OPTIONS' && request.nextUrl.pathname.startsWith(V3)
    ? preflight()
    : withLocale(request);
}
