import SubHero from '@/src/components/SubHero';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/privacy',
  'Privacy Notice | IERF',
  'What the India Eurasia Research Forum website collects, why, and how to contact us about it.',
);

// Keep this in step with what the site actually does (forms, analytics, outside services).
const sections: [string, string[]][] = [
  ['What you send us', [
    'The contact form collects your name, email address, subject and message. The newsletter box collects your email address.',
    'We use these only to reply to you or to send you the newsletter you asked for. They are delivered to our team by email through Resend, an email delivery service. This website does not store them in a database.',
  ]],
  ['What is collected automatically', [
    'The site is hosted by Vercel, which processes your IP address and browser details to deliver pages and protect the service. We also use your IP address briefly to limit repeated form submissions.',
    'We count page visits with Vercel Web Analytics, which does not use cookies.',
  ]],
  ['Cookies', [
    'Reading this website does not set cookies of ours. A sign-in cookie is set only for our editors when they use the admin area.',
  ]],
  ['Other services', [
    'If you choose HI or RU, the page opens in Google Translate, and Google’s privacy terms apply there.',
    'Some pages load images or decorative graphics from other websites, which receive your IP address when they do. Links to other sites follow their own privacy terms.',
  ]],
  ['Your choices', [
    'To see, correct or delete what you have sent us, or to leave the newsletter, write to connect@indiaeurasia.org.',
  ]],
];

export default function Privacy() {
  return (
    <div className="bg-[#FAFAFA] min-h-screen">
      <SubHero title="Privacy Notice" breadcrumb={[{ label: 'Privacy' }]} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        {sections.map(([heading, paragraphs]) => (
          <section key={heading} className="space-y-3">
            <h2 className="text-2xl font-bold text-[#1B3B5F]">{heading}</h2>
            {paragraphs.map((text) => (
              <p key={text} className="text-gray-700 leading-relaxed">{text}</p>
            ))}
          </section>
        ))}
        <p className="text-sm text-gray-500">Last updated 10 December 2026.</p>
      </div>
    </div>
  );
}
