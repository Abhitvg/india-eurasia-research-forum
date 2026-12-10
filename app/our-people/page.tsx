import TeamClient from '@/src/components/TeamClient';
import { defaultContent } from '@/src/data/siteContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/our-people',
  'Our People | IERF',
  "The researchers and advisors behind the analysis at the India Eurasia Research Forum.",
);

export default function OurPeople() {
  return <TeamClient team={defaultContent.team} />;
}
