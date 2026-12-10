import JsonLd from '@/src/components/JsonLd';
import TeamClient from '@/src/components/TeamClient';
import { defaultContent } from '@/src/data/siteContent';
import { teamMembers } from '@/lib/authors';
import { breadcrumbs, ORGANIZATION_ID } from '@/lib/schema';
import { absoluteUrl, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/our-people',
  'Our People | IERF',
  "The researchers and advisors behind the analysis at the India Eurasia Research Forum.",
);

export default function OurPeople() {
  const people = teamMembers(defaultContent.team).map((member) => ({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: member.name,
    image: member.image ? absoluteUrl(member.image) : undefined,
    sameAs: member.linkedin ? [member.linkedin] : undefined,
    affiliation: { '@id': ORGANIZATION_ID },
  }));
  return (
    <>
      <JsonLd data={breadcrumbs([['Our People', '/our-people']])} />
      <JsonLd data={people} />
      <TeamClient team={defaultContent.team} />
    </>
  );
}
