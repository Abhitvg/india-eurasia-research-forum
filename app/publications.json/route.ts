import { defaultContent } from '@/src/data/siteContent';
import { isoDate, newestFirst } from '@/lib/dates';
import { absoluteUrl } from '@/lib/seo';

export const dynamic = 'force-static';

/** A read-only catalogue for tools and agents that would rather not scrape pages. */
export function GET() {
  return Response.json({
    publisher: 'India Eurasia Research Forum',
    url: absoluteUrl('/research'),
    publications: newestFirst(defaultContent.publications).map((p) => ({
      title: p.title,
      url: absoluteUrl(`/research/${p.id}`),
      author: p.author.trim(),
      date: isoDate(p.date) ?? p.date,
      type: p.type,
      summary: p.description,
      pdf: p.pdf ? absoluteUrl(p.pdf) : undefined,
    })),
  });
}
