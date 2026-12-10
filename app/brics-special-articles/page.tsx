import JsonLd from '@/src/components/JsonLd';
import { breadcrumbs } from '@/lib/schema';
import PublicationsClient from '@/src/components/PublicationsClient';
import { defaultContent } from '@/src/data/siteContent';
import { isBrics, summaries } from '@/src/data/publicationList';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/brics-special-articles',
  'BRICS Special Articles | IERF',
  'BRICS-focused research, expert perspectives and policy analysis from the India Eurasia Research Forum.',
);

export default function BricsSpecialArticlesPage() {
  const publications = summaries(defaultContent.publications).filter((p) => isBrics(p));
  return (
    <>
      <JsonLd data={breadcrumbs([['BRICS Special Articles', '/brics-special-articles']])} />
      <PublicationsClient section="brics" publications={publications} />
    </>
  );
}
