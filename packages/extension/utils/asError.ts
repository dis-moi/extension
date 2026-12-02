const describe = (thrown: unknown): string => {
  if (typeof thrown === 'string') return thrown;

  if (typeof thrown === 'object' && thrown !== null) {
    const message = (thrown as { message?: unknown }).message;
    if (typeof message === 'string') return message;
  }

  try {
    return JSON.stringify(thrown) ?? String(thrown);
  } catch {
    return String(thrown);
  }
};

/**
 * What a `catch` clause received, as an `Error`.
 *
 * JavaScript lets anything be thrown, so TypeScript types the caught value
 * `unknown`; the error actions and the Sentry helper take an `Error`. The
 * value is kept when it already is one, and described otherwise, so that
 * whatever was thrown still reaches the report with something to read.
 */
const asError = (thrown: unknown): Error =>
  thrown instanceof Error ? thrown : new Error(describe(thrown));

export default asError;
