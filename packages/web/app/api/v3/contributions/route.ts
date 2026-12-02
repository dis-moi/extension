import { Effect } from 'effect';
import { run } from '@dismoi/web/lib/effect';
import { V3Writes } from '@dismoi/web/server/application/V3Writes';
import { integer, jsonOf, originOf, record, text } from '../_http/request';
import { failure, json } from '../_http/respond';
import { serialiseNotice } from '../_http/serialize';

export const dynamic = 'force-dynamic';

export const POST = (request: Request): Promise<Response> =>
  run(
    Effect.gen(function* () {
      const writes = yield* V3Writes;
      const origin = originOf(request);
      const body = record(yield* Effect.promise(() => jsonOf(request)));

      const author = record(body['contributor']);
      const recipient = body['toContributorId'];
      const toContributorId =
        recipient === undefined || recipient === null
          ? null
          : integer(String(recipient), 0);

      return yield* writes
        .recordContribution({
          url: text(body['url'], ''),
          contributorName: text(author['name'], ''),
          contributorEmail: text(author['email'], ''),
          message: text(body['message'], ''),
          toContributorId,
          // `question` follows the flag when it is given, and otherwise the
          // mere presence of a recipient.
          question:
            body['question'] === undefined
              ? toContributorId !== null && toContributorId !== 0
              : Boolean(body['question']),
        })
        .pipe(
          Effect.map((created) =>
            json(serialiseNotice(origin, created.notice, { with: false }), 201),
          ),
          Effect.catchTag('InvalidContribution', (invalid) =>
            Effect.succeed(failure(request, 422, invalid.reason)),
          ),
        );
    }),
  );
