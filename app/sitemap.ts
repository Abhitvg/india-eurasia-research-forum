import type { MetadataRoute } from 'next';
import { defaultContent } from '@/src/data/siteContent';
import { parseDate } from '@/lib/dates';
import { authorsOf } from '@/lib/authors';
import { absoluteUrl, comingSoon } from '@/lib/seo';

const pages = [
  '/', '/about', '/research', '/brics-special-articles', '/digieurasia', '/events',
  '/events/volga-to-ganga', '/our-people', '/write-for-us', '/contact', '/privacy',
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    // No lastModified for pages: a build date would claim every page changed on every deploy.
    ...pages.map((path) => ({ url: absoluteUrl(path), priority: path === '/' ? 1 : 0.8 })),
    // Listed once there is something to read.
    ...(comingSoon(defaultContent.ierfTalks.heading) ? [] : [{ url: absoluteUrl('/events/ierf-talks'), priority: 0.8 }]),
    ...authorsOf(defaultContent.publications).map(({ slug }) => ({ url: absoluteUrl(`/authors/${slug}`), priority: 0.4 })),
    ...defaultContent.publications.map((p) => ({
      url: absoluteUrl(`/research/${p.id}`),
      lastModified: parseDate(p.date) ?? undefined,
      images: p.image ? [absoluteUrl(p.image)] : undefined,
      priority: 0.6,
    })),
  ];
}
