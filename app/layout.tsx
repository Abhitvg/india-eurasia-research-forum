import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import '@fontsource-variable/outfit';
import '@fontsource-variable/playfair-display';
import '../src/index.css';
import AdminLayoutGuard from '../src/components/AdminLayoutGuard';
import Footer from '../src/components/Footer';
import { defaultContent } from '../src/data/siteContent';
import { jsonLd, SITE_URL } from '../lib/seo';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1B3B5F',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'India Eurasia Research Forum (IERF) | Connecting India and Eurasia',
  description: 'India Eurasia Research Forum (IERF) is a premier academic platform promoting research, dialogue, and trans-regional connectivity between India and the Eurasian region.',
  keywords: ['India Eurasia', 'IERF', 'Geopolitics', 'Central Asia', 'Connectivity', 'Research Forum', 'Volga to Ganga', 'India Russia Relations', 'Eurasian Studies'],
  openGraph: {
    title: 'India Eurasia Research Forum (IERF)',
    description: 'Connecting India and Eurasia through research, dialogue, and collaborative engagement.',
    url: SITE_URL,
    siteName: 'India Eurasia Research Forum (IERF)',
    images: [
      {
        url: '/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'India Eurasia Research Forum logo and branding',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'India Eurasia Research Forum (IERF)',
    description: 'Connecting India and Eurasia through research, dialogue, and collaborative engagement.',
    images: ['/og-image.webp'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'India Eurasia Research Forum',
    alternateName: 'IERF',
    url: 'https://www.indiaeurasia.org',
    logo: 'https://www.indiaeurasia.org/ierf-logo.svg',
    sameAs: Object.values(defaultContent.settings.socials).filter(Boolean),
  };

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="alternate" type="application/rss+xml" title="IERF research" href="/feed.xml" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(orgJsonLd) }}
        />
      </head>
      <body className="font-sans text-slate-900 bg-[#FAFAFA] min-h-screen flex flex-col antialiased selection:bg-[#E87722] selection:text-white overflow-x-hidden">
        <AdminLayoutGuard footer={<Footer footer={defaultContent.footer} settings={defaultContent.settings} />}>
          {children}
        </AdminLayoutGuard>
        <Analytics />
      </body>
    </html>
  );
}
