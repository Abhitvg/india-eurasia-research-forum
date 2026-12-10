import JsonLd from '@/src/components/JsonLd';
import { breadcrumbs } from '@/lib/schema';
import ContactClient from '@/src/components/ContactClient';
import { defaultContent } from '@/src/data/siteContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/contact',
  'Contact Us | IERF',
  "Get in touch with the India Eurasia Research Forum for collaboration, inquiries and media requests.",
);

export default function Contact() {
  return (
    <>
      <JsonLd data={breadcrumbs([['Contact', '/contact']])} />
      <ContactClient contact={defaultContent.contact} />
    </>
  );
}
