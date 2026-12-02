import { describe, expect, it } from 'vitest';
import { isRatingType, RATING_TYPES, RatingType } from './rating';

describe('rating types', () => {
  it('lists every type the extension can send', () => {
    expect([...RATING_TYPES].sort()).toEqual(Object.values(RatingType).sort());
  });

  it.each(RATING_TYPES)('recognises %s', (type) => {
    expect(isRatingType(type)).toBe(true);
  });

  it.each(['bogus', '', 'LIKE', 12, null, undefined, ['like']])(
    'refuses %j',
    (value) => {
      expect(isRatingType(value)).toBe(false);
    },
  );
});
