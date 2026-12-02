import { Effect } from 'effect';
import { run } from '@dismoi/web/lib/effect';
import { V3Writes } from '@dismoi/web/server/application/V3Writes';
import { jsonOf } from '../../_http/request';
import { failure, noContent } from '../../_http/respond';

export const dynamic = 'force-dynamic';

interface Asked {
  readonly params: Promise<{ readonly extensionId: string }>;
}

// `$contributorRepository->find($id)`, which accepts a number as well as a
// string naming one. Anything else found nobody, and the service threw.
//
// Safe rather than merely whole: a value beyond what a double holds exactly
// would reach MySQL as something other than what was asked, and an
// out-of-range identifier must come back refused, not as a failed query.
const contributorIdentifier = (value: unknown): number | null => {
  const asked =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && /^-?\d+$/.test(value.trim())
        ? Number(value.trim())
        : Number.NaN;

  return Number.isSafeInteger(asked) ? asked : null;
};

type AskedSubscriptions =
  | { readonly identifiers: ReadonlyArray<number> }
  | { readonly refused: string };

// `json_decode($request->getContent()) ?? []`: a body that decodes to
// nothing is an empty list, hence a complete unsubscribe. A body that
// decodes to something else is not — it broke the `array` parameter of the
// service, and must not pass for an empty list.
//
// A piece naming no identifier is refused rather than dropped, for the
// reason the read side has already taught us: dropping it turns a list the
// PHP refused into an empty one, and an empty one unsubscribes from
// everything.
const askedSubscriptions = (body: unknown): AskedSubscriptions => {
  if (body === null) return { identifiers: [] };
  if (!Array.isArray(body)) {
    return { refused: 'Expected a list of contributor identifiers.' };
  }

  const identifiers: number[] = [];

  for (const value of body) {
    const identifier = contributorIdentifier(value);
    if (identifier === null) {
      return { refused: `Contributor ${String(value)} does not exist` };
    }
    identifiers.push(identifier);
  }

  return { identifiers };
};

export const POST = (request: Request, { params }: Asked): Promise<Response> =>
  run(
    Effect.gen(function* () {
      const writes = yield* V3Writes;
      const { extensionId } = yield* Effect.promise(() => params);
      const asked = askedSubscriptions(
        yield* Effect.promise(() => jsonOf(request)),
      );

      if ('refused' in asked) return failure(request, 422, asked.refused);

      return yield* writes
        .refreshSubscriptions(extensionId, asked.identifiers)
        .pipe(
          Effect.as(noContent()),
          Effect.catchTag('UnknownContributor', (unknown) =>
            Effect.succeed(
              failure(request, 422, `Contributor ${unknown.id} does not exist`),
            ),
          ),
        );
    }),
  );
