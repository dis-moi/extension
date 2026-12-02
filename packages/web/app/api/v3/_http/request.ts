// Production serves the same data under api.dismoi.io and under
// notices.bulles.fr, each with its own URLs: that is what lets the installed
// extensions resolve what they have cached.
export const originOf = (request: Request): string => {
  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const scheme = request.headers.get('x-forwarded-proto') ?? 'https';

  if (host === null) {
    throw new Error('Request with no Host header: the origin cannot be told.');
  }

  return `${scheme}://${host}`;
};

export const queryOf = (request: Request): URLSearchParams =>
  new URL(request.url).searchParams;

// The `(int)` cast of PHP: a string naming no number is zero, and zero is
// not the same thing as an absent parameter.
export const phpInteger = (raw: string): number => {
  const value = Number.parseInt(raw, 10);
  return Number.isNaN(value) ? 0 : value;
};

// `(int) $request->get('limit', 1000)`: the default answers an absent
// parameter only. A present one goes through the cast, so `limit=abc` is a
// limit of zero and returns nothing — not the default page.
export const integer = (
  raw: string | null | undefined,
  fallback: number,
): number => (raw === undefined || raw === null ? fallback : phpInteger(raw));

// An unreadable body becomes null rather than an error, like json_decode of
// PHP: these endpoints receive requests from extensions some versions of
// which are several years old.
export const jsonOf = (request: Request): Promise<unknown> =>
  request.json().catch(() => null);

export const record = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

export const text = (value: unknown, fallback: string): string =>
  typeof value === 'string' ? value : fallback;
