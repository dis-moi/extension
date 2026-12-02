import { Effect } from 'effect';
import { run } from '@dismoi/web/lib/effect';
import { V3Reads } from '@dismoi/web/server/application/V3Reads';
import { integer, originOf, queryOf } from '../_http/request';
import { json } from '../_http/respond';
import { serialiseNotice } from '../_http/serialize';

export const dynamic = 'force-dynamic';

export const GET = (request: Request): Promise<Response> =>
  run(
    Effect.gen(function* () {
      const reads = yield* V3Reads;
      const origin = originOf(request);
      const parameters = queryOf(request);

      const contributor = integer(parameters.get('contributor'), 0);
      const page = yield* reads.notices({
        // `(int) $request->get('contributor')` is 0 when the parameter is
        // absent, and the PHP treats 0 as "no filter".
        ...(contributor === 0 ? {} : { contributorId: contributor }),
        limit: integer(parameters.get('limit'), 1000),
        offset: integer(parameters.get('offset'), 0),
      });

      return json(
        page.notices.map((notice) =>
          serialiseNotice(origin, notice, { with: false }),
        ),
      );
    }),
  );
