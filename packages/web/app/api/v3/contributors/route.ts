import { Effect } from 'effect';
import { run } from '@dismoi/web/lib/effect';
import { V3Reads } from '@dismoi/web/server/application/V3Reads';
import { originOf } from '../_http/request';
import { failure, json } from '../_http/respond';
import { serialiseContributor } from '../_http/serialize';

export const dynamic = 'force-dynamic';

export const GET = (request: Request): Promise<Response> =>
  run(
    Effect.gen(function* () {
      const reads = yield* V3Reads;
      const origin = originOf(request);
      const contributors = yield* reads.contributors;

      if (contributors.length === 0) {
        return failure(request, 404, 'No contributors exist');
      }

      return json(
        contributors.map((contributor) =>
          serialiseContributor(origin, contributor),
        ),
      );
    }),
  );
