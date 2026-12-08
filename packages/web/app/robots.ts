import type { MetadataRoute } from 'next';
import { siteAddress } from '../lib/siteOrigin';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/admin' },
    sitemap: siteAddress('/sitemap.xml'),
  };
}
