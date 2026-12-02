import { Effect } from 'effect';
import { run } from '@dismoi/web/lib/effect';
import { V3Reads } from '@dismoi/web/server/application/V3Reads';
import { json } from '../_http/respond';
import { serialiseRestrictedContext } from '../_http/serialize';

export const dynamic = 'force-dynamic';

export const GET = (): Promise<Response> =>
  run(
    Effect.gen(function* () {
      const reads = yield* V3Reads;
      const contexts = yield* reads.restrictedContexts;

      return json(contexts.map(serialiseRestrictedContext));
    }),
  );
