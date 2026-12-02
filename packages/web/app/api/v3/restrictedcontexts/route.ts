// The PHP action carried two @Route annotations, hyphenated and not, and
// clients exist for both: the extension calls the hyphenated one, the mobile
// application this one.
export { GET } from '../restricted-contexts/route';

export const dynamic = 'force-dynamic';
