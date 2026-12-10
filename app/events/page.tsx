import JsonLd from '@/src/components/JsonLd';
import { breadcrumbs } from '@/lib/schema';
import EventsClient from '@/src/components/EventsClient';
import { defaultContent } from '@/src/data/siteContent';
import { isPast, newestFirst } from '@/lib/dates';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/events',
  'Initiatives | IERF',
  "Initiatives, dialogues and expert talks hosted by the India Eurasia Research Forum.",
);

// Rebuilt daily so an event moves to "Past events" without anyone publishing.
export const revalidate = 86400;

export default function Events() {
  const { subtitle, items } = defaultContent.events;
  const past = newestFirst(items.filter((event) => isPast(event.date)));
  return (
    <>
      <JsonLd data={breadcrumbs([['Initiatives', '/events']])} />
      <EventsClient subtitle={subtitle} current={items.filter((event) => !isPast(event.date))} past={past} />
    </>
  );
}
