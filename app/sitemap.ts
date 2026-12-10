import type { MetadataRoute } from 'next';
import { defaultContent } from '@/src/data/siteContent';
import { parseDate } from '@/lib/dates';
import { absoluteUrl } from '@/lib/seo';

const pages = [
  '/', '/about', '/research', '/brics-special-articles', '/digieurasia', '/events',
  '/events/volga-to-ganga', '/events/ierf-talks', '/our-people', '/write-for-us', '/contact', '/privacy',
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    // No lastModified for pages: a build date would claim every page changed on every deploy.
    ...pages.map((path) => ({ url: absoluteUrl(path), priority: path === '/' ? 1 : 0.8 })),
    ...defaultContent.publications.map((p) => ({
      url: absoluteUrl(`/research/${p.id}`),
      lastModified: parseDate(p.date) ?? undefined,
      priority: 0.6,
    })),
  ];
}
