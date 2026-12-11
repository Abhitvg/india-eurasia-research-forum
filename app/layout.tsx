import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import Motion from '../src/components/Motion';
import '@fontsource-variable/outfit';
import '@fontsource-variable/playfair-display';
import '../src/index.css';
import AdminLayoutGuard from '../src/components/AdminLayoutGuard';
import Footer from '../src/components/Footer';
import { defaultContent } from '../src/data/siteContent';
import JsonLd from '../src/components/JsonLd';
import { organization, website } from '../lib/schema';
import { SITE_URL } from '../lib/seo';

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
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="alternate" type="application/rss+xml" title="IERF research" href="/feed.xml" />
        <JsonLd data={organization(Object.values(defaultContent.settings.socials).filter(Boolean))} />
        <JsonLd data={website()} />
        {/* Without JavaScript, show content that would otherwise wait for its entrance animation. */}
        <noscript><style>{'[style*="opacity:0"]{opacity:1!important;transform:none!important}'}</style></noscript>
      </head>
      <body className="font-sans text-slate-900 bg-[#FAFAFA] min-h-screen flex flex-col antialiased selection:bg-[#E87722] selection:text-white overflow-x-hidden">
        <Motion>
          <AdminLayoutGuard footer={<Footer footer={defaultContent.footer} settings={defaultContent.settings} />}>
            {children}
          </AdminLayoutGuard>
        </Motion>
        {/* The analytics script only exists on Vercel. */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
