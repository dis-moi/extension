// The whitelist `Rating::setType` enforced. A type outside it threw
// InvalidArgumentException, which PostNoticeRatingAction turned into a 422
// without ever reaching the database; the column itself is an
// unconstrained varchar, so this list is the only thing standing between a
// request body and a row.
export const RATING_TYPES = [
  'badge',
  'display',
  'unfold',
  'outbound-click',
  'like',
  'unlike',
  'dislike',
  'undislike',
  'dismiss',
  'undismiss',
  'report',
] as const;

export type RatingType = (typeof RATING_TYPES)[number];

export const isRatingType = (value: unknown): value is RatingType =>
  typeof value === 'string' &&
  (RATING_TYPES as ReadonlyArray<string>).includes(value);
