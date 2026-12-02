import { Effect } from 'effect';
import { isRatingType } from '@dismoi/domain/rating';
import { run } from '@dismoi/web/lib/effect';
import { V3Writes } from '@dismoi/web/server/application/V3Writes';
import { integer, jsonOf, record, text } from '../../../_http/request';
import { failure, noContent } from '../../../_http/respond';

export const dynamic = 'force-dynamic';

interface Asked {
  readonly params: Promise<{ readonly id: string }>;
}

export const POST = (request: Request, { params }: Asked): Promise<Response> =>
  run(
    Effect.gen(function* () {
      const writes = yield* V3Writes;
      const { id } = yield* Effect.promise(() => params);
      const body = record(yield* Effect.promise(() => jsonOf(request)));

      const context = record(body['context']);
      const ratingType = body['ratingType'];

      // Rating::setType refused anything outside its whitelist, and the
      // action turned that into a 422. A body carrying no type at all went
      // further and broke the `string` parameter of the constructor, which
      // a `catch (Exception)` does not see: a 500. Neither wrote a row, and
      // that is what matters — the column is an unconstrained varchar, so
      // without this check any string whatsoever becomes a rating.
      if (!isRatingType(ratingType)) {
        return failure(
          request,
          422,
          `Invalid value given for feedback type : ${String(ratingType)}`,
        );
      }

      return yield* writes
        .rate({
          noticeId: integer(id, 0),
          ratingType,
          url: text(context['url'], ''),
          // The PHP backend replaces absences with an empty string, and the
          // matching columns are not nullable in the database.
          geolocation: text(context['geolocation'], ''),
          reason: text(body['reason'], ''),
        })
        .pipe(
          Effect.as(noContent()),
          Effect.catchTag('NoticeNotFound', () =>
            Effect.succeed(failure(request, 404, 'Notice not found.')),
          ),
        );
    }),
  );
