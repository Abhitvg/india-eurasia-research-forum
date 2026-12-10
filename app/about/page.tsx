import JsonLd from '@/src/components/JsonLd';
import { breadcrumbs } from '@/lib/schema';
import AboutClient from '@/src/components/AboutClient';
import { defaultContent } from '@/src/data/siteContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/about',
  'About Us | IERF',
  "IERF's mission: bridging India and Eurasia through research, strategic dialogue and collaboration across civilisational, economic and security themes.",
);

export default function About() {
  return (
    <>
      <JsonLd data={breadcrumbs([['About Us', '/about']])} />
      <AboutClient about={defaultContent.about} />
    </>
  );
}
