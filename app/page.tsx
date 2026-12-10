import HomeClient from '@/src/components/HomeClient';
import { defaultContent } from '@/src/data/siteContent';
import { summaries } from '@/src/data/publicationList';
import { jsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/',
  'India Eurasia Research Forum | IERF',
  'Research, policy dialogue and strategic analysis on India-Eurasia relations, regional connectivity and geopolitics.',
);

export default function Home() {
  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'India Eurasia Research Forum',
    url: 'https://www.indiaeurasia.org/',
    description: 'Advancing research, policy dialogue, and strategic analysis on India-Eurasia relations.',
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteJsonLd) }} />
      <HomeClient home={defaultContent.home} recent={summaries(defaultContent.publications).slice(0, 3)} />
    </>
  );
}
