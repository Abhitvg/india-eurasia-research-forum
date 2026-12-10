import IERFTalksClient from '@/src/components/IERFTalksClient';
import { defaultContent } from '@/src/data/siteContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/events/ierf-talks',
  'IERF Talks | IERF',
  "Expert insights, interviews and discussions on the changing geopolitics and economics of Eurasia.",
);

export default function IERFTalks() {
  return <IERFTalksClient ierfTalks={defaultContent.ierfTalks} />;
}
