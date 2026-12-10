import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo';

// Search engines and AI assistants are welcome; only the programming interfaces are off limits.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
