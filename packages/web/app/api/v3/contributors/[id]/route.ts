import { Effect } from 'effect';
import { run } from '@dismoi/web/lib/effect';
import { V3Reads } from '@dismoi/web/server/application/V3Reads';
import { integer, originOf } from '../../_http/request';
import { failure, json } from '../../_http/respond';
import { serialiseContributor } from '../../_http/serialize';

export const dynamic = 'force-dynamic';

interface Asked {
  readonly params: Promise<{ readonly id: string }>;
}

export const GET = (request: Request, { params }: Asked): Promise<Response> =>
  run(
    Effect.gen(function* () {
      const reads = yield* V3Reads;
      const origin = originOf(request);
      const { id } = yield* Effect.promise(() => params);

      const contributor = yield* reads.contributor(integer(id, 0));
      if (contributor === null) {
        return failure(request, 404, 'Contributor not found');
      }

      return json(serialiseContributor(origin, contributor));
    }),
  );
