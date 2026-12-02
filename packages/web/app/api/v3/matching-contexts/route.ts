import { Effect } from 'effect';
import { run } from '@dismoi/web/lib/effect';
import { V3Reads } from '@dismoi/web/server/application/V3Reads';
import { originOf, phpInteger, queryOf } from '../_http/request';
import { json } from '../_http/respond';
import { serialiseTargetingContext } from '../_http/serialize';

export const dynamic = 'force-dynamic';

// `$request->get('contributors')`, which receives two forms.
//
// `contributors[]=55&contributors[]=13` is what buildQueryString of the
// extension builds for an array, and what the mobile application stores;
// PHP parses it into an array and passes it on untouched. The other form,
// `contributors=[55,13]`, is a string the controller splits on commas.
//
// A piece naming no number is kept rather than dropped: PHP hands the raw
// string to the query, where MySQL casts `id IN ('abc')` to zero and the
// filter matches nothing. Dropping it would turn a filter that excludes
// everything into no filter at all, and answer with the whole table.
const askedContributors = (
  parameters: URLSearchParams,
): ReadonlyArray<number> | null => {
  const repeated = parameters.getAll('contributors[]');
  if (repeated.length > 0) return repeated.map(phpInteger);

  const raw = parameters.get('contributors');
  if (raw === null || raw === '') return null;

  return raw
    .replace(/^\[+/, '')
    .replace(/\]+$/, '')
    .split(',')
    .map((piece) => phpInteger(piece.trim()));
};

export const GET = (request: Request): Promise<Response> =>
  run(
    Effect.gen(function* () {
      const reads = yield* V3Reads;
      const origin = originOf(request);

      const contexts = yield* reads.targetingContexts(
        askedContributors(queryOf(request)),
      );

      return json(
        contexts.map((context) => serialiseTargetingContext(origin, context)),
      );
    }),
  );
