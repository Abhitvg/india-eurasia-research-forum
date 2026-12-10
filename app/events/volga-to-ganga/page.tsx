import JsonLd from '@/src/components/JsonLd';
import { breadcrumbs } from '@/lib/schema';
import VolgaToGangaClient from '@/src/components/VolgaToGangaClient';
import { defaultContent } from '@/src/data/siteContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/events/volga-to-ganga',
  'Volga to Ganga Dialogue | IERF',
  "A flagship initiative on civilisational ties, cultural exchange and connectivity between India and the Eurasian heartland.",
);

export default function VolgaToGanga() {
  return (
    <>
      <JsonLd data={breadcrumbs([['Volga to Ganga', '/events/volga-to-ganga']])} />
      <VolgaToGangaClient volgaToGanga={defaultContent.volgaToGanga} />
    </>
  );
}
