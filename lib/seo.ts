export const SITE_URL = 'https://www.indiaeurasia.org';

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).toString();

/** JSON for a <script> tag: "<" is escaped so content cannot close the tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

export function shorten(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '')}…`;
}

export function pageMetadata(path: string, title: string, description: string) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: 'India Eurasia Research Forum (IERF)', images: ['/og-image.webp'], type: 'website' as const },
  };
}

export const comingSoon = (heading: string) => /coming (up )?soon/i.test(heading);
