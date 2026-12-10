import IERFTalksClient from '@/src/components/IERFTalksClient';
import { defaultContent } from '@/src/data/siteContent';
import JsonLd from '@/src/components/JsonLd';
import { breadcrumbs } from '@/lib/schema';
import { comingSoon, pageMetadata } from '@/lib/seo';

export const metadata = {
  ...pageMetadata(
    '/events/ierf-talks',
    'IERF Talks | IERF',
    "Expert insights, interviews and discussions on the changing geopolitics and economics of Eurasia.",
  ),
  // Kept out of search results while the page only says that talks are coming.
  ...(comingSoon(defaultContent.ierfTalks.heading) && { robots: { index: false, follow: true } }),
};

export default function IERFTalks() {
  return (
    <>
      <JsonLd data={breadcrumbs([['IERF Talks', '/events/ierf-talks']])} />
      <IERFTalksClient ierfTalks={defaultContent.ierfTalks} />
    </>
  );
}
