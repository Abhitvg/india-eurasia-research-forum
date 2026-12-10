import WriteForUsClient from '@/src/components/WriteForUsClient';
import { defaultContent } from '@/src/data/siteContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/write-for-us',
  'Write For Us | IERF',
  "Contribute research, analysis and insights on India-Eurasia relations.",
);

export default function WriteForUs() {
  return <WriteForUsClient writeForUs={defaultContent.writeForUs} />;
}
