import { CORS_HEADERS } from './cors';
import { encodePhpJson } from './phpJson';

// No schemas, deliberately: V3 is not a contract we define but one we
// inherit, and its body must come out byte for byte. An encoder built on
// Schema would take back control of the key order and the escaping.

const HEADERS = {
  'content-type': 'application/json',
  // Thirty minutes of private cache, set by Symfony on the whole of V3.
  'cache-control': 'private, max-age=1800, must-revalidate',
  ...CORS_HEADERS,
};

export const json = (body: unknown, status = 200): Response =>
  new Response(encodePhpJson(body), { status, headers: HEADERS });

export const noContent = (): Response =>
  new Response(null, { status: 204, headers: HEADERS });

// The status code is the contract, not the body. HttpExceptionListener was
// meant to turn these into JSON, but it is a plain class with neither the
// `kernel.event_listener` tag nor EventSubscriberInterface, and
// `autoconfigure` only wires subscribers: it has never been registered, so
// production answers every V3 error with the HTML error page of Symfony.
// That page is not reproduced — call.ts of the extension reads the status
// and nothing else.
export const failure = (
  request: Request,
  status: number,
  message: string,
): Response =>
  (request.headers.get('content-type') ?? '').includes('json')
    ? json({ error: message }, status)
    : new Response(message, {
        status,
        headers: {
          'content-type': 'text/plain; charset=UTF-8',
          ...CORS_HEADERS,
        },
      });
