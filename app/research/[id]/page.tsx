import { notFound } from 'next/navigation';
import JsonLd from '@/src/components/JsonLd';
import PublicationDetailClient from '@/src/components/PublicationDetailClient';
import { defaultContent } from '@/src/data/siteContent';
import { FALLBACK_IMAGE, summaries } from '@/src/data/publicationList';
import { authorSlug, isPerson } from '@/lib/authors';
import { cleanHtml } from '@/lib/sanitize';
import { isoDate } from '@/lib/dates';
import { breadcrumbs, ORGANIZATION_ID, WEBSITE_ID } from '@/lib/schema';
import { absoluteUrl, shorten } from '@/lib/seo';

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

  // Long headlines are cut off in search results, so keep the suffix short for them.
  const title = `${publication.title} | ${publication.title.length > 50 ? 'IERF' : 'IERF Research'}`;
  const published = isoDate(publication.date);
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
      publishedTime: published,
      authors: [publication.author.trim()],
      section: publication.type,
    },
    // Read by Google Scholar and reference managers.
    other: {
      citation_title: publication.title,
      citation_author: publication.author.trim(),
      citation_publisher: 'India Eurasia Research Forum',
      ...(published && { citation_publication_date: published.replace(/-/g, '/') }),
      ...(publication.pdf && { citation_pdf_url: absoluteUrl(publication.pdf) }),
    },
    twitter: { card: 'summary_large_image' as const, title: publication.title, description, images: [publication.image || FALLBACK_IMAGE] },
  };
}

export default async function PublicationDetail({ params }: Props) {
  const publication = await find(params);
  if (!publication) notFound();

  const published = isoDate(publication.date);
  const url = absoluteUrl(`/research/${publication.id}`);
  const author = publication.author.trim();
  const authorPath = isPerson(author) && authorSlug(author) ? `/authors/${authorSlug(author)}` : undefined;
  const content = cleanHtml(publication.content);
  const words = content.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;
  // Show the summary up front, unless the article already opens with the same words.
  const plain = (text: string) => text.replace(/<[^>]*>|&[a-z]+;/gi, ' ').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
  const summary = plain(content).slice(0, 600).includes(plain(publication.description).slice(0, 60)) ? undefined : publication.description;

  const others = summaries(defaultContent.publications).filter((p) => p.id !== publication.id);
  const related = [...others.filter((p) => p.type === publication.type), ...others.filter((p) => p.type !== publication.type)].slice(0, 3);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    mainEntityOfPage: url,
    headline: publication.title,
    description: publication.description,
    image: [absoluteUrl(publication.image || FALLBACK_IMAGE)],
    datePublished: published,
    inLanguage: 'en',
    articleSection: publication.type,
    wordCount: words || undefined,
    isAccessibleForFree: true,
    isPartOf: { '@id': WEBSITE_ID },
    author: authorPath ? { '@type': 'Person', name: author, url: absoluteUrl(authorPath) } : { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    encoding: publication.pdf
      ? { '@type': 'MediaObject', contentUrl: absoluteUrl(publication.pdf), encodingFormat: 'application/pdf' }
      : undefined,
  };

  // "Author. (date). Title. Publisher. URL" can be pasted into a reference list.
  const headline = publication.title.trim();
  const citation = `${author}. (${published?.slice(0, 4) ?? 'n.d.'}). ${headline}${/[.?!]$/.test(headline) ? '' : '.'} India Eurasia Research Forum. ${url}`;

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbs([['Research', '/research'], [publication.title, `/research/${publication.id}`]])} />
      <PublicationDetailClient
        publication={{
          ...publication,
          image: publication.image || FALLBACK_IMAGE,
          content,
          authorBio: publication.authorBio && cleanHtml(publication.authorBio),
        }}
        summary={summary}
        authorPath={authorPath}
        citation={citation}
        related={related}
      />
    </>
  );
}
