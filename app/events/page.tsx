import EventsClient from '@/src/components/EventsClient';
import { defaultContent } from '@/src/data/siteContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/events',
  'Initiatives | IERF',
  "Initiatives, dialogues and expert talks hosted by the India Eurasia Research Forum.",
);

export default function Events() {
  return <EventsClient events={defaultContent.events} />;
}
