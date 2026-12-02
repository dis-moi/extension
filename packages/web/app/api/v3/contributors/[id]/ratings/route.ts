import { noContent } from '../../../_http/respond';

export const dynamic = 'force-dynamic';

// A trompe-l'oeil from the start: PostContributorRatingAction reduces to
// return new JsonResponse('', 204). Kept as it is so as not to break the
// installed extension, which calls it.
export const POST = (): Response => noContent();
