import { absoluteUrl } from './seo.ts';

export const ORGANIZATION_ID = absoluteUrl('/#organization');
export const WEBSITE_ID = absoluteUrl('/#website');
const NAME = 'India Eurasia Research Forum';

export const organization = (sameAs: string[]) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: NAME,
  alternateName: 'IERF',
  url: absoluteUrl('/'),
  logo: absoluteUrl('/ierf-logo.svg'),
  description: 'Research, policy dialogue and strategic analysis on India-Eurasia relations.',
  email: 'connect@indiaeurasia.org',
  address: { '@type': 'PostalAddress', addressLocality: 'New Delhi', addressCountry: 'IN' },
  sameAs,
});

export const website = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: NAME,
  url: absoluteUrl('/'),
  inLanguage: 'en',
  publisher: { '@id': ORGANIZATION_ID },
});

/** Home is added automatically. Each step is [label, path]. */
export const breadcrumbs = (trail: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: ([['Home', '/'], ...trail] as [string, string][]).map(([name, path], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: absoluteUrl(path),
  })),
});
