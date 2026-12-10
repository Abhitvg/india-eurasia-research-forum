import { MetadataRoute } from 'next';
import { defaultContent } from '@/src/data/siteContent';

function parseSafeDate(dateStr?: string): Date | undefined {
  if (!dateStr) return undefined;
  const cleanStr = dateStr.replace(/(\d+)(st|nd|rd|th)/gi, '$1');
  const date = new Date(cleanStr);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.indiaeurasia.org';
  const routes = [
    '', '/about', '/research', '/brics-special-articles', '/digieurasia',
    '/events', '/events/volga-to-ganga', '/events/ierf-talks',
    '/our-people', '/write-for-us', '/contact',
  ];

  const staticRoutes: MetadataRoute.Sitemap = routes.map(route => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));

  const articleRoutes: MetadataRoute.Sitemap = defaultContent.publications.map(publication => ({
    url: `${baseUrl}/research/${encodeURIComponent(publication.id)}`,
    ...(parseSafeDate(publication.date) ? { lastModified: parseSafeDate(publication.date) } : {}),
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [...staticRoutes, ...articleRoutes];
}
