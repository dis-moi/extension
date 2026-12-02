import { describe, expect, it } from 'vitest';
import asError from './asError';

describe('utils > asError', () => {
  it('hands an error back as it is', () => {
    const error = new TypeError('broken');

    expect(asError(error)).to.equal(error);
  });

  it('wraps a thrown string, keeping it as the message', () => {
    const error = asError('broken');

    expect(error).to.be.instanceOf(Error);
    expect(error.message).to.equal('broken');
  });

  it('keeps the message of an object that is not an error', () => {
    expect(asError({ message: 'broken', code: 42 }).message).to.equal('broken');
  });

  it('describes anything else rather than losing it', () => {
    expect(asError({ code: 42 }).message).to.equal('{"code":42}');
    expect(asError(undefined).message).to.equal('undefined');
    expect(asError(null).message).to.equal('null');
  });

  it('survives a value that cannot be serialised', () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;

    expect(asError(circular).message).to.equal('[object Object]');
  });
});
