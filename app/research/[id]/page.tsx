import { notFound } from 'next/navigation';
import PublicationDetailClient from '@/src/components/PublicationDetailClient';
import { defaultContent } from '@/src/data/siteContent';
import { FALLBACK_IMAGE } from '@/src/data/publicationList';
import { cleanHtml } from '@/lib/sanitize';
import { parseDate } from '@/lib/dates';
import { absoluteUrl, jsonLd, shorten } from '@/lib/seo';

export const dynamicParams = false;

type Props = { params: Promise<{ id: string }> };

const find = async (params: Props['params']) => {
  const { id } = await params;
  return defaultContent.publications.find((p) => p.id === id);
};

export function generateStaticParams() {
  return defaultContent.publications.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props) {
  const publication = await find(params);
  if (!publication) return { title: 'Publication Not Found | IERF' };

  const title = `${publication.title} | IERF Research`;
  const description = shorten(publication.description);
  return {
    title,
    description,
    alternates: { canonical: `/research/${publication.id}` },
    openGraph: {
      title: publication.title,
      description,
      url: `/research/${publication.id}`,
      images: [{ url: publication.image || FALLBACK_IMAGE, alt: publication.title }],
      type: 'article' as const,
      publishedTime: parseDate(publication.date)?.toISOString(),
      authors: [publication.author],
    },
    twitter: { card: 'summary_large_image' as const, title: publication.title, description, images: [publication.image || FALLBACK_IMAGE] },
  };
}

export default async function PublicationDetail({ params }: Props) {
  const publication = await find(params);
  if (!publication) notFound();

  const published = parseDate(publication.date)?.toISOString();
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: publication.title,
    image: [absoluteUrl(publication.image || FALLBACK_IMAGE)],
    datePublished: published,
    dateModified: published,
    author: [{ '@type': 'Person', name: publication.author, url: absoluteUrl('/our-people') }],
    publisher: {
      '@type': 'Organization',
      name: 'India Eurasia Research Forum',
      logo: { '@type': 'ImageObject', url: absoluteUrl('/ierf-logo.svg') },
    },
    description: publication.description,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(articleJsonLd) }} />
      <PublicationDetailClient
        publication={{
          ...publication,
          image: publication.image || FALLBACK_IMAGE,
          content: cleanHtml(publication.content),
          authorBio: publication.authorBio && cleanHtml(publication.authorBio),
        }}
      />
    </>
  );
}
