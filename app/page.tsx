import HomeClient from '@/src/components/HomeClient';
import { defaultContent } from '@/src/data/siteContent';
import { summaries } from '@/src/data/publicationList';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/',
  'India Eurasia Research Forum | IERF',
  'Research, policy dialogue and strategic analysis on India-Eurasia relations, regional connectivity and geopolitics.',
);

export default function Home() {
  return <HomeClient home={defaultContent.home} recent={summaries(defaultContent.publications).slice(0, 3)} />;
}
