export enum RatingType {
  LIKE = 'like',
  UNLIKE = 'unlike',
  DISLIKE = 'dislike',
  UNDISLIKE = 'undislike',
  DISMISS = 'dismiss',
  UNDISMISS = 'undismiss',
  DISPLAY = 'display',
  UNFOLD = 'unfold',
  OUTBOUND_CLICK = 'outbound-click',
  BADGED = 'badge',
  REPORT = 'report',
}

// The `rating.type` column is an unconstrained varchar: this list is the
// only thing standing between a request body and a row.
export const RATING_TYPES: ReadonlyArray<RatingType> =
  Object.values(RatingType);

export const isRatingType = (value: unknown): value is RatingType =>
  (RATING_TYPES as ReadonlyArray<unknown>).includes(value);

export interface Ratings {
  likes?: number;
  dislikes?: number;
}
