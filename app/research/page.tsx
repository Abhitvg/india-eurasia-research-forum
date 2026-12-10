import PublicationsClient from '@/src/components/PublicationsClient';
import { defaultContent } from '@/src/data/siteContent';
import { isBrics, summaries } from '@/src/data/publicationList';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/research',
  'Research & Analysis | IERF',
  'Publications, strategic briefs and geopolitical analysis on India-Eurasia relations.',
);

export default function Research() {
  const publications = summaries(defaultContent.publications).filter((p) => !isBrics(p));
  return <PublicationsClient section="research" publications={publications} />;
}
