import { json } from '../_http/respond';
import { CATEGORIES } from '../_http/serialize';

export const dynamic = 'force-dynamic';

export const GET = (): Response => json(CATEGORIES);
