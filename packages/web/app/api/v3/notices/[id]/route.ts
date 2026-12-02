import { Effect } from 'effect';
import { run } from '@dismoi/web/lib/effect';
import { V3Reads } from '@dismoi/web/server/application/V3Reads';
import { integer, originOf } from '../../_http/request';
import { failure, json } from '../../_http/respond';
import { serialiseNotice } from '../../_http/serialize';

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

      const detail = yield* reads.detailedNotice(integer(id, 0));
      if (detail === null) return failure(request, 404, 'Notice not found.');

      return json(
        serialiseNotice(origin, detail.notice, {
          with: true,
          contributor: detail.contributor,
          relayers: detail.relayers,
        }),
      );
    }),
  );
