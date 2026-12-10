import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/src/components/JsonLd';
import SubHero from '@/src/components/SubHero';
import { defaultContent } from '@/src/data/siteContent';
import { summaries } from '@/src/data/publicationList';
import { authorsOf, findMember } from '@/lib/authors';
import { cleanHtml } from '@/lib/sanitize';
import { breadcrumbs, ORGANIZATION_ID } from '@/lib/schema';
import { absoluteUrl, pageMetadata, shorten } from '@/lib/seo';

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

const authors = () => authorsOf(summaries(defaultContent.publications));
const find = async (params: Props['params']) => {
  const { slug } = await params;
  return authors().find((author) => author.slug === slug);
};

export function generateStaticParams() {
  return authors().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const author = await find(params);
  if (!author) return { title: 'Author Not Found | IERF' };
  const member = findMember(defaultContent.team, author.name);
  const description = shorten(member?.bio || `Articles by ${author.name} published by the India Eurasia Research Forum.`);
  return pageMetadata(`/authors/${author.slug}`, `${author.name} | IERF`, description);
}

export default async function AuthorPage({ params }: Props) {
  const author = await find(params);
  if (!author) notFound();

  const member = findMember(defaultContent.team, author.name);
  // Guest writers are not in the team list; use the note saved with one of their articles.
  const note = defaultContent.publications.find((p) => author.articles.some((a) => a.id === p.id) && p.authorBio)?.authorBio;
  const url = absoluteUrl(`/authors/${author.slug}`);

  return (
    <div className="bg-[#FAFAFA] min-h-screen">
      <JsonLd data={breadcrumbs([['Research', '/research'], [author.name, `/authors/${author.slug}`]])} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          url,
          mainEntity: {
            '@type': 'Person',
            '@id': `${url}#person`,
            name: author.name,
            url,
            image: member?.image ? absoluteUrl(member.image) : undefined,
            sameAs: member?.linkedin ? [member.linkedin] : undefined,
            affiliation: member ? { '@id': ORGANIZATION_ID } : undefined,
          },
        }}
      />
      <SubHero title={author.name} breadcrumb={[{ label: 'Research', href: '/research' }, { label: author.name }]} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        {member?.bio && member.bio.split('\n\n').map((text) => (
          <p key={text} className="text-gray-700 leading-relaxed">{text}</p>
        ))}
        {!member && note && <div className="text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: cleanHtml(note) }} />}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[#1B3B5F]">Articles</h2>
          <ul className="space-y-6">
            {author.articles.map((article) => (
              <li key={article.id} className="bg-white border border-gray-100 rounded-2xl p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#E87722]">{article.type} · {article.date}</p>
                <h3 className="text-xl font-bold text-[#1B3B5F] mt-2">
                  <Link href={`/research/${article.id}`} className="hover:text-[#E87722]">{article.title}</Link>
                </h3>
                <p className="text-gray-600 text-sm mt-2">{shorten(article.description, 240)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
